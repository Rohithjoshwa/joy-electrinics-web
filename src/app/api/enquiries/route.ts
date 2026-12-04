import { NextResponse, type NextRequest } from "next/server";
import { assertSameOrigin } from "@/lib/security/csrf";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseAdminConfigured } from "@/lib/supabase/config";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { enquirySchema } from "@/lib/validation/schemas";

export async function POST(request: NextRequest) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  const ip = getClientIp(request);
  const limit = await checkRateLimit(`enquiry:${ip}`, 30, 5 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json({ error: "Too many requests." }, { status: 429 });
  }

  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const parsed = enquirySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid enquiry payload." }, { status: 400 });
  }

  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json({ logged: false, code: "not_configured" }, { status: 200 });
  }

  const adminClient = createAdminClient();
  if (!adminClient) {
    return NextResponse.json({ logged: false, code: "not_configured" }, { status: 200 });
  }

  let userId: string | null = null;
  try {
    const serverSupabase = await createServerSupabaseClient();
    if (serverSupabase) {
      const {
        data: { user },
      } = await serverSupabase.auth.getUser();
      if (user) userId = user.id;
    }
  } catch {
    userId = null;
  }

  await adminClient.from("product_enquiries").insert({
    product_id: parsed.data.product_id || null,
    product_name: parsed.data.product_name,
    category: parsed.data.category || null,
    user_id: userId,
  });

  return NextResponse.json({ logged: true }, { status: 201 });
}
