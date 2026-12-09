"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  MessageCircle,
  Phone,
  Upload,
} from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";
import {
  TIME_SLOTS,
  buildTelHref,
  buildWhatsAppHref,
} from "@/lib/data/business-defaults";
import { bookingSchema } from "@/lib/validation/schemas";
import type { ServiceItem } from "@/types/database";

interface BookingFormProps {
  services: ServiceItem[];
  whatsappNumber: string;
  primaryPhone: string;
  dbConfigured: boolean;
  initialService?: string;
  initialMode?: "home_service" | "shop_visit";
  prefillProfile?: {
    full_name?: string;
    mobile?: string;
    email?: string;
    address?: string;
    area_city?: string;
  };
  isAuthenticated?: boolean;
}

interface BookingResult {
  booking: {
    booking_number: string;
    service_name: string;
    tv_brand: string;
    full_name: string;
    status: string;
    preferred_date: string | null;
    time_slot: string | null;
  };
  trackingToken?: string | null;
  smsStatus: "sent" | "failed" | "not_configured" | "pending";
}

function createUuid(): string {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function BookingForm({
  services,
  whatsappNumber,
  primaryPhone,
  dbConfigured,
  initialService,
  initialMode = "home_service",
  prefillProfile,
  isAuthenticated = false,
}: BookingFormProps) {
  const { showToast } = useToast();
  const [idempotencyKey, setIdempotencyKey] = useState<string>(() => createUuid());

  const matchedInitialService =
    services.find(
      (s) => s.name.toLowerCase() === (initialService || "").toLowerCase()
    ) || services[0];

  const [fullName, setFullName] = useState(prefillProfile?.full_name || "");
  const [mobile, setMobile] = useState(prefillProfile?.mobile || "");
  const [alternatePhone, setAlternatePhone] = useState("");
  const [email, setEmail] = useState(prefillProfile?.email || "");
  const [serviceType, setServiceType] = useState<"home_service" | "shop_visit">(
    initialMode
  );
  const [address, setAddress] = useState(prefillProfile?.address || "");
  const [areaCity, setAreaCity] = useState(
    prefillProfile?.area_city || "Pollachi"
  );
  const [serviceName, setServiceName] = useState(
    matchedInitialService?.name || ""
  );
  const [tvBrand, setTvBrand] = useState("");
  const [tvModel, setTvModel] = useState("");
  const [problemDescription, setProblemDescription] = useState("");
  const [preferredDate, setPreferredDate] = useState("");
  const [timeSlot, setTimeSlot] = useState<string>(TIME_SLOTS[0]);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [website, setWebsite] = useState(""); // honeypot

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [confirmation, setConfirmation] = useState<BookingResult | null>(null);

  useEffect(() => {
    setIdempotencyKey(createUuid());
  }, []);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] || null;
    if (!file) {
      setImageFile(null);
      return;
    }
    const allowed = ["image/jpeg", "image/png", "image/webp"];
    if (!allowed.includes(file.type)) {
      setError("Please upload a JPG, PNG, or WEBP image.");
      e.target.value = "";
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Image file size must be 5 MB or smaller.");
      e.target.value = "";
      return;
    }
    setError(null);
    setImageFile(file);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (submitting) return;
    setError(null);
    setFieldErrors({});

    const selectedService = services.find((s) => s.name === serviceName);

    const payload = {
      full_name: fullName,
      mobile,
      alternate_phone: alternatePhone,
      email,
      service_type: serviceType,
      address,
      area_city: areaCity,
      service_id: selectedService?.id || "",
      service_name: serviceName,
      tv_brand: tvBrand,
      tv_model: tvModel,
      problem_description: problemDescription,
      preferred_date: preferredDate,
      time_slot: timeSlot,
      idempotency_key: idempotencyKey,
      website,
    };

    const parsed = bookingSchema.safeParse(payload);
    if (!parsed.success) {
      setFieldErrors(parsed.error.flatten().fieldErrors);
      setError(
        parsed.error.issues[0]?.message || "Please review the highlighted fields."
      );
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      Object.entries(parsed.data).forEach(([k, v]) => {
        if (v !== undefined && v !== null) {
          formData.append(k, String(v));
        }
      });
      if (imageFile) {
        formData.append("image", imageFile);
      }

      const res = await fetch("/api/bookings", {
        method: "POST",
        body: formData,
      });

      const json = (await res.json().catch(() => ({}))) as BookingResult & {
        error?: string;
        fieldErrors?: Record<string, string[]>;
      };

      if (!res.ok) {
        if (json.fieldErrors) setFieldErrors(json.fieldErrors);
        const msg = json.error || "Could not submit your booking.";
        setError(msg);
        showToast({ title: "Booking not saved", description: msg, type: "error" });
        return;
      }

      setConfirmation(json);
      showToast({
        title: `Booking confirmed: ${json.booking.booking_number}`,
        description: "Our technician team has received your service request.",
        type: "success",
      });
    } catch {
      setError("Network error while creating booking. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (confirmation) {
    const whatsappMessage = `Hello, I have booked a TV service. Booking ID: ${confirmation.booking.booking_number} Service: ${confirmation.booking.service_name} My name: ${confirmation.booking.full_name}`;
    const trackHref = confirmation.trackingToken
      ? `/book-service?track=${encodeURIComponent(confirmation.trackingToken)}`
      : null;

    return (
      <div className="rounded-[28px] border border-[var(--border)] bg-[var(--surface)] p-8 sm:p-10">
        <div className="flex items-center gap-3 text-emerald-500">
          <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider">
              Service Request Saved
            </p>
            <h2 className="text-2xl font-semibold text-[var(--text)] sm:text-3xl">
              Booking ID: {confirmation.booking.booking_number}
            </h2>
          </div>
        </div>

        <dl className="mt-6 grid gap-3 rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-5 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs text-[var(--muted)]">Customer</dt>
            <dd className="font-medium text-[var(--text)]">
              {confirmation.booking.full_name}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[var(--muted)]">Service</dt>
            <dd className="font-medium text-[var(--text)]">
              {confirmation.booking.service_name}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[var(--muted)]">Brand</dt>
            <dd className="font-medium text-[var(--text)]">
              {confirmation.booking.tv_brand}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[var(--muted)]">Status</dt>
            <dd className="font-medium text-[var(--accent)]">
              {confirmation.booking.status}
            </dd>
          </div>
        </dl>

        {confirmation.smsStatus !== "sent" && (
          <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs text-[var(--text)]">
            <AlertTriangle
              className="mt-0.5 h-4 w-4 shrink-0 text-amber-500"
              aria-hidden="true"
            />
            <p>
              Your booking is saved, but automatic SMS alert status is{" "}
              <strong>{confirmation.smsStatus.replace("_", " ")}</strong>. Please
              tap the WhatsApp button below or call {primaryPhone} for instant
              confirmation.
            </p>
          </div>
        )}

        <div className="mt-7 flex flex-wrap items-center gap-3">
          <a
            href={buildWhatsAppHref(whatsappNumber, whatsappMessage)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-[#128C7E] px-5 py-3 text-sm font-medium text-white hover:bg-[#0f7a6e]"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            Send Details on WhatsApp
          </a>
          {trackHref && (
            <Link href={trackHref} className="apple-pill-btn px-5 py-3 text-sm">
              Track This Booking
            </Link>
          )}
          {isAuthenticated && (
            <Link href="/my-bookings" className="apple-link px-2 text-sm font-medium">
              Go to My Bookings ›
            </Link>
          )}
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-[28px] border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-10"
      noValidate
    >
      {!dbConfigured && (
        <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2.5">
            <AlertTriangle
              className="mt-0.5 h-4 w-4 shrink-0 text-amber-500"
              aria-hidden="true"
            />
            <p className="text-[var(--text)]">
              <strong>Supabase database is not configured yet.</strong> Form
              validation works live, and submitting will display an honest
              unconfigured notice. For immediate service, call or WhatsApp directly.
            </p>
          </div>
          <a
            href={buildTelHref(primaryPhone)}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[var(--accent)] px-3.5 py-1.5 font-medium text-white"
          >
            <Phone className="h-3.5 w-3.5" aria-hidden="true" />
            Call {primaryPhone}
          </a>
        </div>
      )}

      {/* Honeypot */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="booking-website">Website</label>
        <input
          id="booking-website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      {/* Service Visit Mode Toggle */}
      <div className="mb-6">
        <span className="block text-xs font-medium text-[var(--text)]">
          Service Type *
        </span>
        <div className="mt-2 grid grid-cols-2 gap-3">
          {[
            { value: "home_service" as const, label: "Home Service Visit" },
            { value: "shop_visit" as const, label: "Visit Store (Zamin Uthukuli)" },
          ].map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setServiceType(opt.value)}
              className={`rounded-2xl border px-4 py-3 text-left text-sm font-medium transition ${
                serviceType === opt.value
                  ? "border-[var(--accent)] bg-[var(--accent)]/10 text-[var(--text)]"
                  : "border-[var(--border)] bg-[var(--bg)] text-[var(--muted)]"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 [&>*]:min-w-0">
        <div>
          <label
            htmlFor="full_name"
            className="block text-xs font-medium text-[var(--text)]"
          >
            Full Name *
          </label>
          <input
            id="full_name"
            name="full_name"
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Your full name"
            className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--text)]"
          />
          {fieldErrors.full_name?.[0] && (
            <p className="mt-1 text-xs text-red-500">{fieldErrors.full_name[0]}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="mobile"
            className="block text-xs font-medium text-[var(--text)]"
          >
            Mobile Number *
          </label>
          <input
            id="mobile"
            name="mobile"
            type="tel"
            required
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
            placeholder="10-digit Indian mobile (6-9)"
            className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--text)]"
          />
          {fieldErrors.mobile?.[0] && (
            <p className="mt-1 text-xs text-red-500">{fieldErrors.mobile[0]}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="alternate_phone"
            className="block text-xs font-medium text-[var(--text)]"
          >
            Alternate Phone
          </label>
          <input
            id="alternate_phone"
            name="alternate_phone"
            type="tel"
            value={alternatePhone}
            onChange={(e) => setAlternatePhone(e.target.value)}
            placeholder="Optional 10-digit number"
            className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--text)]"
          />
          {fieldErrors.alternate_phone?.[0] && (
            <p className="mt-1 text-xs text-red-500">
              {fieldErrors.alternate_phone[0]}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="email"
            className="block text-xs font-medium text-[var(--text)]"
          >
            Email (optional)
          </label>
          <input
            id="email"
            name="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--text)]"
          />
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="address"
            className="block text-xs font-medium text-[var(--text)]"
          >
            Address {serviceType === "home_service" ? "*" : "(optional for shop visit)"}
          </label>
          <input
            id="address"
            name="address"
            type="text"
            required={serviceType === "home_service"}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Door no, street, landmark"
            className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--text)]"
          />
          {fieldErrors.address?.[0] && (
            <p className="mt-1 text-xs text-red-500">{fieldErrors.address[0]}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="area_city"
            className="block text-xs font-medium text-[var(--text)]"
          >
            Area / City
          </label>
          <input
            id="area_city"
            name="area_city"
            type="text"
            value={areaCity}
            onChange={(e) => setAreaCity(e.target.value)}
            placeholder="e.g. Zamin Uthukuli, Pollachi"
            className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--text)]"
          />
        </div>

        <div>
          <label
            htmlFor="service_name"
            className="block text-xs font-medium text-[var(--text)]"
          >
            Service Required *
          </label>
          <select
            id="service_name"
            name="service_name"
            required
            value={serviceName}
            onChange={(e) => setServiceName(e.target.value)}
            className="mt-1.5 w-full max-w-full truncate rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--text)]"
          >
            {services.map((s) => (
              <option key={s.id} value={s.name}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="tv_brand"
            className="block text-xs font-medium text-[var(--text)]"
          >
            TV / Device Brand *
          </label>
          <input
            id="tv_brand"
            name="tv_brand"
            type="text"
            required
            value={tvBrand}
            onChange={(e) => setTvBrand(e.target.value)}
            placeholder="e.g. Samsung, LG, Sony, Mi"
            className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--text)]"
          />
          {fieldErrors.tv_brand?.[0] && (
            <p className="mt-1 text-xs text-red-500">{fieldErrors.tv_brand[0]}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="tv_model"
            className="block text-xs font-medium text-[var(--text)]"
          >
            Model Number / Screen Size (optional)
          </label>
          <input
            id="tv_model"
            name="tv_model"
            type="text"
            value={tvModel}
            onChange={(e) => setTvModel(e.target.value)}
            placeholder="e.g. 43-inch 4K Smart TV"
            className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--text)]"
          />
        </div>

        <div>
          <label
            htmlFor="preferred_date"
            className="block text-xs font-medium text-[var(--text)]"
          >
            Preferred Date
          </label>
          <input
            id="preferred_date"
            name="preferred_date"
            type="date"
            value={preferredDate}
            onChange={(e) => setPreferredDate(e.target.value)}
            min={new Date().toISOString().split("T")[0]}
            className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--text)]"
          />
        </div>

        <div>
          <label
            htmlFor="time_slot"
            className="block text-xs font-medium text-[var(--text)]"
          >
            Preferred Time Slot
          </label>
          <select
            id="time_slot"
            name="time_slot"
            value={timeSlot}
            onChange={(e) => setTimeSlot(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--text)]"
          >
            {TIME_SLOTS.map((slot) => (
              <option key={slot} value={slot}>
                {slot}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="problem_description"
            className="block text-xs font-medium text-[var(--text)]"
          >
            Problem Description *
          </label>
          <textarea
            id="problem_description"
            name="problem_description"
            rows={4}
            required
            value={problemDescription}
            onChange={(e) => setProblemDescription(e.target.value)}
            placeholder="Describe the symptom (e.g. no picture, sound works, power light blinking, HDMI issue)..."
            className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--text)]"
          />
          {fieldErrors.problem_description?.[0] && (
            <p className="mt-1 text-xs text-red-500">
              {fieldErrors.problem_description[0]}
            </p>
          )}
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="booking_image"
            className="block text-xs font-medium text-[var(--text)]"
          >
            Device Photo (optional — JPG, PNG, WEBP, max 5 MB)
          </label>
          <label
            htmlFor="booking_image"
            className="mt-1.5 flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-dashed border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-sm text-[var(--muted)] hover:border-[var(--accent)]"
          >
            <span className="flex items-center gap-2 truncate">
              <Upload className="h-4 w-4 shrink-0" aria-hidden="true" />
              {imageFile ? imageFile.name : "Choose an image of the TV label or issue"}
            </span>
            {imageFile && (
              <span className="text-xs text-[var(--text)]">
                {(imageFile.size / (1024 * 1024)).toFixed(2)} MB
              </span>
            )}
          </label>
          <input
            id="booking_image"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            className="sr-only"
          />
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-4 text-sm font-medium text-red-500">
          {error}
        </p>
      )}

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <p className="text-xs text-[var(--muted)]">
          Booking alerts are sent to JOY ELECTRONICS ({primaryPhone}).
        </p>
        <button
          type="submit"
          disabled={submitting}
          className="apple-pill-btn px-7 py-3 text-sm"
        >
          {submitting ? "Submitting Booking..." : "Confirm Service Booking"}
        </button>
      </div>
    </form>
  );
}
