import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { assertSameOrigin } from "@/lib/security/csrf";
import { requireAdminApi } from "@/lib/supabase/require-admin";

const userActionSchema = z.object({
  is_disabled: z.boolean(),
});

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: "Invalid origin." }, { status: 403 });
  }
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  if (id === auth.userId) {
    return NextResponse.json(
      { error: "You cannot disable your own admin account." },
      { status: 400 }
    );
  }

  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const parsed = userActionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid user update." }, { status: 400 });
  }

  const { data, error } = await auth.adminClient
    .from("profiles")
    .update({ is_disabled: parsed.data.is_disabled })
    .eq("id", id)
    .select("*")
    .single();

  if (error || !data) {
    return NextResponse.json({ error: "Failed to update user." }, { status: 500 });
  }

  if (parsed.data.is_disabled) {
    await Promise.all([
      auth.adminClient
        .from("user_sessions")
        .update({ is_active: false })
        .eq("user_id", id),
      auth.adminClient.auth.admin
        .updateUserById(id, { ban_duration: "876000h" })
        .catch(() => null),
    ]);
  } else {
    await auth.adminClient.auth.admin
      .updateUserById(id, { ban_duration: "none" })
      .catch(() => null);
  }

  return NextResponse.json({ profile: data });
}
