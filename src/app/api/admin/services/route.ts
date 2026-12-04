import { NextResponse, type NextRequest } from "next/server";
import { assertSameOrigin } from "@/lib/security/csrf";
import { requireAdminApi } from "@/lib/supabase/require-admin";
import { serviceSchema } from "@/lib/validation/schemas";

function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export async function POST(request: NextRequest) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: "Invalid origin." }, { status: 403 });
  }
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const parsed = serviceSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid service data." },
      { status: 400 }
    );
  }

  const slug = parsed.data.slug || `${slugify(parsed.data.name)}-${Date.now().toString().slice(-4)}`;

  const { data, error } = await auth.adminClient
    .from("services")
    .insert({
      name: parsed.data.name,
      slug,
      icon_name: parsed.data.icon_name,
      description: parsed.data.description,
      sort_order: parsed.data.sort_order,
      is_active: parsed.data.is_active,
      image_url: parsed.data.image_url || null,
    })
    .select("*")
    .single();

  if (error || !data) {
    return NextResponse.json({ error: "Failed to create service." }, { status: 500 });
  }

  return NextResponse.json({ service: data }, { status: 201 });
}

export async function PATCH(request: NextRequest) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: "Invalid origin." }, { status: 403 });
  }
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const id = typeof body.id === "string" ? body.id : "";
  if (!id) {
    return NextResponse.json({ error: "Service ID is required." }, { status: 400 });
  }

  const parsed = serviceSchema.partial().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid service update." },
      { status: 400 }
    );
  }

  const { data, error } = await auth.adminClient
    .from("services")
    .update(parsed.data)
    .eq("id", id)
    .select("*")
    .single();

  if (error || !data) {
    return NextResponse.json({ error: "Failed to update service." }, { status: 500 });
  }

  return NextResponse.json({ service: data });
}

export async function DELETE(request: NextRequest) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: "Invalid origin." }, { status: 403 });
  }
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const id = request.nextUrl.searchParams.get("id") || "";
  if (!id) {
    return NextResponse.json({ error: "Service ID is required." }, { status: 400 });
  }

  const { error } = await auth.adminClient.from("services").delete().eq("id", id);
  if (error) {
    return NextResponse.json({ error: "Failed to delete service." }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
