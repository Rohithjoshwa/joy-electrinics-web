import { NextResponse, type NextRequest } from "next/server";
import { DEFAULT_SITE_SETTINGS } from "@/lib/data/business-defaults";
import { assertSameOrigin } from "@/lib/security/csrf";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { createBookingTrackToken } from "@/lib/security/tracking-token";
import { validateImageUpload } from "@/lib/security/upload";
import { dispatchBookingSmsNotifications } from "@/lib/sms";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseAdminConfigured } from "@/lib/supabase/config";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { bookingSchema } from "@/lib/validation/schemas";

export async function POST(request: NextRequest) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  const ip = getClientIp(request);
  const limit = await checkRateLimit(`booking:${ip}`, 10, 15 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many booking attempts. Please wait a few minutes and try again." },
      { status: 429 }
    );
  }

  let rawPayload: Record<string, unknown> = {};
  let uploadedFile: File | null = null;

  const contentType = request.headers.get("content-type") || "";
  if (contentType.includes("multipart/form-data")) {
    const formData = await request.formData();
    for (const [key, value] of formData.entries()) {
      if (key === "image" && value instanceof File && value.size > 0) {
        uploadedFile = value;
      } else if (typeof value === "string") {
        rawPayload[key] = value;
      }
    }
  } else {
    rawPayload = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  }

  // Honeypot check
  if (typeof rawPayload.website === "string" && rawPayload.website.trim() !== "") {
    return NextResponse.json({ error: "Invalid submission." }, { status: 400 });
  }

  const parsed = bookingSchema.safeParse(rawPayload);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message || "Please check all required fields.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  let validatedImage: Awaited<ReturnType<typeof validateImageUpload>> | null = null;
  if (uploadedFile) {
    validatedImage = await validateImageUpload(uploadedFile);
    if (!validatedImage.ok) {
      return NextResponse.json({ error: validatedImage.error }, { status: 400 });
    }
  }

  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json(
      {
        code: "not_configured",
        error:
          "Online booking storage is not configured yet. Please call 9994790449 or message us on WhatsApp to book immediately.",
      },
      { status: 503 }
    );
  }

  const adminClient = createAdminClient();
  if (!adminClient) {
    return NextResponse.json(
      { code: "not_configured", error: "Database client unavailable." },
      { status: 503 }
    );
  }

  const data = parsed.data;

  // Idempotency check prevents duplicate bookings and duplicate SMS
  const { data: existing } = await adminClient
    .from("service_bookings")
    .select(
      "id, booking_number, service_name, tv_brand, full_name, status, preferred_date, time_slot, created_at"
    )
    .eq("idempotency_key", data.idempotency_key)
    .maybeSingle();

  if (existing) {
    let trackingToken: string | null = null;
    try {
      trackingToken = createBookingTrackToken(existing.booking_number);
    } catch {
      trackingToken = null;
    }

    return NextResponse.json({
      duplicate: true,
      booking: existing,
      ...(trackingToken ? { trackingToken } : {}),
      smsStatus: "sent",
    });
  }

  // Link to authenticated customer if signed in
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

  // Upload optional image to private booking-images bucket
  let imagePath: string | null = null;
  if (validatedImage && validatedImage.ok) {
    const objectPath = `${data.idempotency_key}.${validatedImage.data.extension}`;
    const { error: uploadError } = await adminClient.storage
      .from("booking-images")
      .upload(objectPath, validatedImage.data.buffer, {
        contentType: validatedImage.data.mimeType,
        upsert: false,
      });

    if (uploadError) {
      return NextResponse.json(
        { error: "Failed to upload device photo. Please try again." },
        { status: 500 }
      );
    }
    imagePath = objectPath;
  }

  // Validate service_id only if it's a valid UUID
  const uuidRegex =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  const serviceId =
    data.service_id && uuidRegex.test(data.service_id) ? data.service_id : null;

  const { data: inserted, error: insertError } = await adminClient
    .from("service_bookings")
    .insert({
      booking_number: "", // populated atomically by DB trigger JE-YYYY-NNN
      idempotency_key: data.idempotency_key,
      user_id: userId,
      full_name: data.full_name,
      mobile: data.mobile,
      alternate_phone: data.alternate_phone || null,
      email: data.email || null,
      service_type: data.service_type,
      address: data.address || null,
      area_city: data.area_city || null,
      service_id: serviceId,
      service_name: data.service_name,
      tv_brand: data.tv_brand,
      tv_model: data.tv_model || null,
      problem_description: data.problem_description,
      preferred_date: data.preferred_date || null,
      time_slot: data.time_slot || null,
      image_path: imagePath,
    })
    .select(
      "id, booking_number, service_name, tv_brand, full_name, status, preferred_date, time_slot, created_at"
    )
    .single();

  if (insertError || !inserted) {
    return NextResponse.json(
      { error: "Could not save your booking. Please try again or call 9994790449." },
      { status: 500 }
    );
  }

  // Determine notification number from DB site_settings -> env -> default
  const { data: settingsRow } = await adminClient
    .from("site_settings")
    .select("notify_number")
    .eq("id", 1)
    .maybeSingle();

  const notifyNumber =
    settingsRow?.notify_number ||
    process.env.SMS_NOTIFY_NUMBER?.trim() ||
    DEFAULT_SITE_SETTINGS.notify_number;

  // Dispatch SMS only after successful DB insert; booking succeeds even if SMS fails/unconfigured
  const { adminSms } = await dispatchBookingSmsNotifications({
    bookingId: inserted.id,
    notifyNumber,
    payload: {
      bookingNumber: inserted.booking_number,
      customerName: data.full_name,
      phone: data.mobile,
      service: data.service_name,
      brand: data.tv_brand,
      address:
        data.service_type === "home_service"
          ? [data.address, data.area_city].filter(Boolean).join(", ")
          : "Shop Visit (Zamin Uthukuli, Pollachi)",
      issue: data.problem_description,
      date: data.preferred_date || "Flexible",
      slot: data.time_slot || "Any available slot",
    },
  });

  let trackingToken: string | null = null;
  try {
    trackingToken = createBookingTrackToken(inserted.booking_number);
  } catch {
    trackingToken = null;
  }

  return NextResponse.json(
    {
      booking: inserted,
      ...(trackingToken ? { trackingToken } : {}),
      smsStatus: adminSms.status,
    },
    { status: 201 }
  );
}
