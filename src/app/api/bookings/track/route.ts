import { NextResponse, type NextRequest } from "next/server";
import { verifyBookingTrackToken } from "@/lib/security/tracking-token";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseAdminConfigured } from "@/lib/supabase/config";

export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get("token")?.trim() || "";
  const bookingNumber = verifyBookingTrackToken(token);

  if (!bookingNumber) {
    return NextResponse.json(
      { error: "Invalid or expired tracking link." },
      { status: 400 }
    );
  }

  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json(
      { code: "not_configured", error: "Database is not configured yet." },
      { status: 503 }
    );
  }

  const adminClient = createAdminClient();
  if (!adminClient) {
    return NextResponse.json({ error: "Service unavailable." }, { status: 503 });
  }

  // Return only safe non-PII status fields
  const { data, error } = await adminClient
    .from("service_bookings")
    .select(
      "booking_number, service_name, tv_brand, status, preferred_date, time_slot, assigned_technician, created_at"
    )
    .eq("booking_number", bookingNumber)
    .maybeSingle();

  if (error || !data) {
    return NextResponse.json({ error: "Booking not found." }, { status: 404 });
  }

  return NextResponse.json({ booking: data });
}
