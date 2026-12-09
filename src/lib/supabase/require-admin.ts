import { redirect } from "next/navigation";
import { NextResponse } from "next/server";
import { createAdminClient } from "./admin";
import { isSupabaseAdminConfigured, isSupabaseConfigured } from "./config";
import { createServerSupabaseClient } from "./server";
import type { Profile } from "@/types/database";

export async function requireAdminPage(): Promise<{
  user: { id: string; email?: string };
  profile: Profile;
}> {
  if (!isSupabaseConfigured()) {
    redirect("/login?redirect=/admin&reason=not_configured");
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    redirect("/login?redirect=/admin&reason=not_configured");
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?redirect=/admin");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile || profile.is_disabled || profile.role !== "admin") {
    redirect("/?error=unauthorized");
  }

  return {
    user: { id: user.id, email: user.email },
    profile: profile as Profile,
  };
}

export async function requireAdminApi(): Promise<
  | {
      ok: true;
      userId: string;
      adminClient: NonNullable<ReturnType<typeof createAdminClient>>;
    }
  | { ok: false; response: NextResponse }
> {
  // 1. Reject unauthenticated requests with 401 BEFORE any "not configured" check
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return {
      ok: false,
      response: NextResponse.json({ error: "Unauthorized." }, { status: 401 }),
    };
  }

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return {
      ok: false,
      response: NextResponse.json({ error: "Unauthorized." }, { status: 401 }),
    };
  }

  // 2. Reject non-admin / disabled accounts with 403 BEFORE checking service-role config
  const adminClient = createAdminClient();
  const profileReader = adminClient ?? supabase;
  const { data: profile } = await profileReader
    .from("profiles")
    .select("role, is_disabled")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile || profile.is_disabled || profile.role !== "admin") {
    return {
      ok: false,
      response: NextResponse.json({ error: "Forbidden." }, { status: 403 }),
    };
  }

  // 3. Only after verifying an active admin, check service-role configuration
  if (!isSupabaseAdminConfigured() || !adminClient) {
    return {
      ok: false,
      response: NextResponse.json(
        { code: "not_configured", error: "Supabase admin is not configured." },
        { status: 503 }
      ),
    };
  }

  return { ok: true, userId: user.id, adminClient };
}
