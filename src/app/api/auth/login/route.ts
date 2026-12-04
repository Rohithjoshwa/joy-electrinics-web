import crypto from "crypto";
import { NextResponse, type NextRequest } from "next/server";
import { assertSameOrigin } from "@/lib/security/csrf";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { loginSchema } from "@/lib/validation/schemas";

export async function POST(request: NextRequest) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  const ip = getClientIp(request);
  const limit = await checkRateLimit(`login:${ip}`, 15, 15 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many login attempts. Please wait 15 minutes." },
      { status: 429 }
    );
  }

  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid credentials." },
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

  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error || !data.user) {
    return NextResponse.json(
      { error: error?.message || "Invalid email or password." },
      { status: 401 }
    );
  }

  // Check if account is disabled
  const { data: profile } = await supabase
    .from("profiles")
    .select("role, is_disabled")
    .eq("id", data.user.id)
    .maybeSingle();

  if (profile?.is_disabled) {
    await supabase.auth.signOut();
    return NextResponse.json(
      { error: "This account has been disabled. Please contact JOY ELECTRONICS." },
      { status: 403 }
    );
  }

  // Record a single login_event & active user_session per real sign-in
  const adminClient = createAdminClient();
  if (adminClient) {
    const ipHash = crypto.createHash("sha256").update(ip).digest("hex").slice(0, 16);
    await Promise.all([
      adminClient.from("login_events").insert({
        user_id: data.user.id,
        event_type: "login",
        ip_hash: ipHash,
        user_agent: request.headers.get("user-agent")?.slice(0, 200) || null,
      }),
      adminClient
        .from("profiles")
        .update({ last_login_at: new Date().toISOString() })
        .eq("id", data.user.id),
      adminClient.from("user_sessions").insert({
        user_id: data.user.id,
        is_active: true,
      }),
    ]);
  }

  return NextResponse.json({
    ok: true,
    role: profile?.role || "customer",
  });
}
