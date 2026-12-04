import Link from "next/link";
import { redirect } from "next/navigation";
import { MessageCircle } from "lucide-react";
import { SignOutButton } from "@/components/account/SignOutButton";
import { EmptyState } from "@/components/ui/EmptyState";
import { buildWhatsAppHref } from "@/lib/data/business-defaults";
import { getPublicSiteData } from "@/lib/data/public-queries";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { ServiceBooking } from "@/types/database";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "My Bookings",
};

const STATUS_BADGE: Record<string, string> = {
  Pending: "bg-amber-500/15 text-amber-600 dark:text-amber-400",
  Confirmed: "bg-blue-500/15 text-blue-600 dark:text-blue-400",
  "Technician Assigned": "bg-indigo-500/15 text-indigo-600 dark:text-indigo-400",
  "In Progress": "bg-purple-500/15 text-purple-600 dark:text-purple-400",
  Completed: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
  Cancelled: "bg-red-500/15 text-red-600 dark:text-red-400",
};

export default async function MyBookingsPage() {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    redirect("/login?redirect=/my-bookings&reason=not_configured");
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?redirect=/my-bookings");
  }

  const [{ settings }, bookingsRes] = await Promise.all([
    getPublicSiteData(),
    supabase
      .from("service_bookings")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),
  ]);

  const bookings = (bookingsRes.data || []) as ServiceBooking[];

  return (
    <div className="mx-auto max-w-[920px] px-4 py-14 sm:px-6 sm:py-20">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-[var(--text)] sm:text-4xl">
            My bookings.
          </h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Track status updates for your service requests with {settings.business_name}.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/profile" className="apple-link text-sm font-medium">
            Profile ›
          </Link>
          <Link href="/book-service" className="apple-pill-btn px-4 py-2 text-xs">
            New Booking
          </Link>
          <SignOutButton />
        </div>
      </div>

      <div className="mt-8">
        {bookings.length === 0 ? (
          <EmptyState
            icon="wrench"
            title="No service bookings yet"
            description="Once you book a TV repair, audio servicing, or installation while signed in, it will appear here."
            actionHref="/book-service"
            actionLabel="Book a Service"
          />
        ) : (
          <div className="space-y-3">
            {bookings.map((b) => (
              <article
                key={b.id}
                className="rounded-[22px] border border-[var(--border)] bg-[var(--surface)] p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-xs font-semibold text-[var(--muted)]">
                      {b.booking_number}
                    </span>
                    <h2 className="text-lg font-semibold text-[var(--text)]">
                      {b.service_name} — {b.tv_brand}
                      {b.tv_model ? ` (${b.tv_model})` : ""}
                    </h2>
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      STATUS_BADGE[b.status] || "bg-[var(--bg)] text-[var(--text)]"
                    }`}
                  >
                    {b.status}
                  </span>
                </div>

                <p className="mt-3 text-sm text-[var(--muted)]">
                  {b.problem_description}
                </p>

                <dl className="mt-4 grid gap-3 border-t border-[var(--border)] pt-4 text-xs sm:grid-cols-4">
                  <div>
                    <dt className="text-[var(--muted)]">Visit Mode</dt>
                    <dd className="font-medium text-[var(--text)]">
                      {b.service_type === "home_service"
                        ? "Home Service"
                        : "Shop Visit"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[var(--muted)]">Preferred Date</dt>
                    <dd className="font-medium text-[var(--text)]">
                      {b.preferred_date || "Flexible"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[var(--muted)]">Time Slot</dt>
                    <dd className="font-medium text-[var(--text)]">
                      {b.time_slot || "Any slot"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[var(--muted)]">Technician</dt>
                    <dd className="font-medium text-[var(--text)]">
                      {b.assigned_technician || "Pending assignment"}
                    </dd>
                  </div>
                </dl>

                <div className="mt-4 flex flex-wrap items-center gap-4">
                  <a
                    href={buildWhatsAppHref(
                      settings.whatsapp_number,
                      `Hello JOY ELECTRONICS, checking status for Booking ID: ${b.booking_number} (${b.service_name}).`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#128C7E] hover:underline"
                  >
                    <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    Message on WhatsApp
                  </a>
                  {b.status === "Completed" && (
                    <Link href="/reviews" className="apple-link text-xs font-medium">
                      Leave a review ›
                    </Link>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
