import { NextResponse, type NextRequest } from "next/server";
import { assertSameOrigin } from "@/lib/security/csrf";
import { requireAdminApi } from "@/lib/supabase/require-admin";
import { adminBookingUpdateSchema } from "@/lib/validation/schemas";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const { data: booking, error } = await auth.adminClient
    .from("service_bookings")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error || !booking) {
    return NextResponse.json({ error: "Booking not found." }, { status: 404 });
  }

  let signedImageUrl: string | null = null;
  if (booking.image_path) {
    const { data: signed } = await auth.adminClient.storage
      .from("booking-images")
      .createSignedUrl(booking.image_path, 3600);
    signedImageUrl = signed?.signedUrl || null;
  }

  return NextResponse.json({ booking, signedImageUrl });
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const parsed = adminBookingUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid booking update." },
      { status: 400 }
    );
  }

  const updates: Record<string, unknown> = {};
  if (parsed.data.status !== undefined) updates.status = parsed.data.status;
  if (parsed.data.assigned_technician !== undefined)
    updates.assigned_technician = parsed.data.assigned_technician || null;
  if (parsed.data.internal_notes !== undefined)
    updates.internal_notes = parsed.data.internal_notes || null;
  if (parsed.data.preferred_date !== undefined)
    updates.preferred_date = parsed.data.preferred_date || null;
  if (parsed.data.time_slot !== undefined)
    updates.time_slot = parsed.data.time_slot || null;

  const { data, error } = await auth.adminClient
    .from("service_bookings")
    .update(updates)
    .eq("id", id)
    .select("*")
    .single();

  if (error || !data) {
    return NextResponse.json({ error: "Failed to update booking." }, { status: 500 });
  }

  return NextResponse.json({ booking: data });
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const { data: existing } = await auth.adminClient
    .from("service_bookings")
    .select("image_path")
    .eq("id", id)
    .maybeSingle();

  if (existing?.image_path) {
    await auth.adminClient.storage
      .from("booking-images")
      .remove([existing.image_path]);
  }

  const { error } = await auth.adminClient
    .from("service_bookings")
    .delete()
    .eq("id", id);

  if (error) {
    return NextResponse.json({ error: "Failed to delete booking." }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
