import Link from "next/link";
import { BookingForm } from "@/components/booking/BookingForm";
import { getPublicSiteData } from "@/lib/data/public-queries";
import { verifyBookingTrackToken } from "@/lib/security/tracking-token";
import { createAdminClient } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Book a Service",
  description:
    "Book LED TV repair, LCD TV repair, Smart TV troubleshooting, audio system servicing, or TV installation with JOY ELECTRONICS, Pollachi.",
};

export default async function BookServicePage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string; mode?: string; track?: string }>;
}) {
  const params = await searchParams;
  const { settings, services, dbConfigured } = await getPublicSiteData();

  // Securely inspect signed tracking token if provided
  let trackedBooking: {
    booking_number: string;
    service_name: string;
    tv_brand: string;
    status: string;
    preferred_date: string | null;
    time_slot: string | null;
    assigned_technician: string | null;
  } | null = null;
  let trackInvalid = false;

  if (params.track) {
    const verifiedNumber = verifyBookingTrackToken(params.track);
    if (!verifiedNumber) {
      trackInvalid = true;
    } else {
      const adminClient = createAdminClient();
      if (adminClient) {
        const { data } = await adminClient
          .from("service_bookings")
          .select(
            "booking_number, service_name, tv_brand, status, preferred_date, time_slot, assigned_technician"
          )
          .eq("booking_number", verifiedNumber)
          .maybeSingle();
        trackedBooking = data;
      }
    }
  }

  // Prefill from logged-in customer profile if available
  let prefillProfile:
    | {
        full_name?: string;
        mobile?: string;
        email?: string;
        address?: string;
        area_city?: string;
      }
    | undefined;
  let isAuthenticated = false;

  const supabase = await createServerSupabaseClient();
  if (supabase) {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        isAuthenticated = true;
        const { data: profile } = await supabase
          .from("profiles")
          .select("full_name, mobile, email, address, area_city")
          .eq("id", user.id)
          .maybeSingle();
        if (profile) {
          prefillProfile = {
            full_name: profile.full_name,
            mobile: profile.mobile === "9000000000" ? "" : profile.mobile,
            email: profile.email,
            address: profile.address || "",
            area_city: profile.area_city || "Pollachi",
          };
        }
      }
    } catch {
      // Ignore unauthenticated profile lookup
    }
  }

  const initialMode =
    params.mode === "shop_visit" ? "shop_visit" : "home_service";

  return (
    <div className="mx-auto max-w-[820px] px-4 py-14 sm:px-6 sm:py-20">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
          {settings.business_name}
        </p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-[var(--text)] sm:text-5xl">
          Book a service.
        </h1>
        <p className="mt-4 text-base leading-relaxed text-[var(--muted)]">
          Request a home visit or book a store drop-off in {settings.address}.
          Guest bookings are welcome—no account required.
        </p>
      </div>

      {trackInvalid && (
        <div className="mt-6 rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-500">
          This tracking link is invalid or malformed.
        </div>
      )}

      {trackedBooking && (
        <div className="mt-8 rounded-[22px] border border-[var(--border)] bg-[var(--surface)] p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xl font-semibold text-[var(--text)]">
              Booking {trackedBooking.booking_number}
            </h2>
            <span className="rounded-full bg-[var(--accent)]/15 px-3 py-1 text-xs font-semibold text-[var(--accent)]">
              {trackedBooking.status}
            </span>
          </div>
          <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-3">
            <div>
              <dt className="text-xs text-[var(--muted)]">Service</dt>
              <dd className="font-medium text-[var(--text)]">
                {trackedBooking.service_name}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[var(--muted)]">Brand</dt>
              <dd className="font-medium text-[var(--text)]">
                {trackedBooking.tv_brand}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[var(--muted)]">Assigned Technician</dt>
              <dd className="font-medium text-[var(--text)]">
                {trackedBooking.assigned_technician || "Pending assignment"}
              </dd>
            </div>
          </dl>
          <div className="mt-4">
            <Link href="/book-service" className="apple-link text-xs font-medium">
              Book another service ›
            </Link>
          </div>
        </div>
      )}

      <div className="mt-10">
        <BookingForm
          services={services}
          whatsappNumber={settings.whatsapp_number}
          primaryPhone={settings.primary_phone}
          dbConfigured={dbConfigured}
          initialService={params.service}
          initialMode={initialMode}
          prefillProfile={prefillProfile}
          isAuthenticated={isAuthenticated}
        />
      </div>
    </div>
  );
}
