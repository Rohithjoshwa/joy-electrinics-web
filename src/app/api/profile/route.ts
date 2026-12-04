import { NextResponse, type NextRequest } from "next/server";
import { assertSameOrigin } from "@/lib/security/csrf";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { profileUpdateSchema } from "@/lib/validation/schemas";

export async function PATCH(request: NextRequest) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { code: "not_configured", error: "Database is not configured." },
      { status: 503 }
    );
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ error: "Auth unavailable." }, { status: 503 });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const parsed = profileUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid profile details." },
      { status: 400 }
    );
  }

  // Explicitly update only allowed non-privileged fields; role/is_disabled are protected by RLS + trigger
  const { error } = await supabase
    .from("profiles")
    .update({
      full_name: parsed.data.full_name,
      mobile: parsed.data.mobile,
      address: parsed.data.address || null,
      area_city: parsed.data.area_city || null,
    })
    .eq("id", user.id);

  if (error) {
    return NextResponse.json(
      { error: "Could not update profile." },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true, message: "Profile updated." });
}
