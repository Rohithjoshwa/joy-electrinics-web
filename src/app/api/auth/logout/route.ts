import { NextResponse, type NextRequest } from "next/server";
import { assertSameOrigin } from "@/lib/security/csrf";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json({ ok: true });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ ok: true });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    const adminClient = createAdminClient();
    if (adminClient) {
      await Promise.all([
        adminClient.from("login_events").insert({
          user_id: user.id,
          event_type: "logout",
          user_agent: request.headers.get("user-agent")?.slice(0, 200) || null,
        }),
        adminClient
          .from("user_sessions")
          .update({ is_active: false })
          .eq("user_id", user.id)
          .eq("is_active", true),
      ]);
    }
  }

  await supabase.auth.signOut();
  return NextResponse.json({ ok: true });
}
