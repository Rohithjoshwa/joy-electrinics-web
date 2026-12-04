import crypto from "crypto";
import { NextResponse, type NextRequest } from "next/server";
import { assertSameOrigin } from "@/lib/security/csrf";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { signupSchema } from "@/lib/validation/schemas";

export async function POST(request: NextRequest) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  const ip = getClientIp(request);
  const limit = await checkRateLimit(`signup:${ip}`, 8, 15 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many signup attempts. Please try again later." },
      { status: 429 }
    );
  }

  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const parsed = signupSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid signup details." },
      { status: 400 }
    );
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      {
        code: "not_configured",
        error: "Authentication is not configured yet. Please add Supabase keys.",
      },
      { status: 503 }
    );
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ error: "Auth client unavailable." }, { status: 503 });
  }

  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
    request.nextUrl.origin;

  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      emailRedirectTo: `${siteUrl}/auth/callback?next=/my-bookings`,
      data: {
        full_name: parsed.data.full_name,
        mobile: parsed.data.mobile,
      },
    },
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  const adminClient = createAdminClient();
  if (adminClient && data.user) {
    const ipHash = crypto.createHash("sha256").update(ip).digest("hex").slice(0, 16);
    await adminClient.from("login_events").insert({
      user_id: data.user.id,
      event_type: "signup",
      ip_hash: ipHash,
      user_agent: request.headers.get("user-agent")?.slice(0, 200) || null,
    });
  }

  return NextResponse.json({
    ok: true,
    needsEmailVerification: !data.session,
    message: data.session
      ? "Account created and signed in."
      : "Account created! Please check your email inbox to verify your account before signing in.",
  });
}
