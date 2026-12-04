import { NextResponse, type NextRequest } from "next/server";
import { assertSameOrigin } from "@/lib/security/csrf";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseAdminConfigured } from "@/lib/supabase/config";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { reviewSchema } from "@/lib/validation/schemas";

export async function POST(request: NextRequest) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  const ip = getClientIp(request);
  const limit = await checkRateLimit(`review:${ip}`, 5, 30 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many review submissions. Please try again later." },
      { status: 429 }
    );
  }

  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  if (typeof body.website === "string" && body.website.trim() !== "") {
    return NextResponse.json({ error: "Invalid submission." }, { status: 400 });
  }

  const parsed = reviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Please check your review." },
      { status: 400 }
    );
  }

  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json(
      {
        code: "not_configured",
        error: "Reviews database is not configured yet.",
      },
      { status: 503 }
    );
  }

  const adminClient = createAdminClient();
  if (!adminClient) {
    return NextResponse.json({ error: "Database unavailable." }, { status: 503 });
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

  const { error } = await adminClient.from("reviews").insert({
    user_id: userId,
    author_name: parsed.data.author_name,
    rating: parsed.data.rating,
    comment: parsed.data.comment,
    service_name: parsed.data.service_name || null,
    status: "pending", // Always pending moderation
  });

  if (error) {
    return NextResponse.json(
      { error: "Failed to save your review. Please try again." },
      { status: 500 }
    );
  }

  return NextResponse.json(
    {
      ok: true,
      message:
        "Thank you! Your review has been submitted and will appear publicly after moderation.",
    },
    { status: 201 }
  );
}
