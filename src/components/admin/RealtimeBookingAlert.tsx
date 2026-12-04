"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertTriangle, BellRing } from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";
import { createClient } from "@/lib/supabase/client";

export function RealtimeBookingAlert({
  initialSmsFailures,
  smsConfigured,
}: {
  initialSmsFailures: number;
  smsConfigured: boolean;
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const [liveNewBooking, setLiveNewBooking] = useState<{
    booking_number: string;
    service_name: string;
  } | null>(null);
  const [smsFailures, setSmsFailures] = useState(initialSmsFailures);

  useEffect(() => {
    const supabase = createClient();
    if (!supabase) return;

    const channel = supabase
      .channel("admin-live-bookings")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "service_bookings" },
        (payload: { new: Record<string, unknown> }) => {
          const row = payload.new;
          const bookingNumber = String(row.booking_number || "New Booking");
          const serviceName = String(row.service_name || "Service");
          setLiveNewBooking({
            booking_number: bookingNumber,
            service_name: serviceName,
          });
          showToast({
            title: `New Booking: ${bookingNumber}`,
            description: serviceName,
            type: "info",
          });
          router.refresh();
        }
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "notification_logs" },
        (payload: { new: Record<string, unknown> }) => {
          const row = payload.new;
          if (row.status === "failed" || row.status === "not_configured") {
            setSmsFailures((prev) => prev + 1);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [router, showToast]);

  return (
    <div className="space-y-3">
      {(!smsConfigured || smsFailures > 0) && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-xs"
        >
          <div className="flex items-center gap-2.5 text-[var(--text)]">
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-500" aria-hidden="true" />
            <span>
              <strong>SMS alert status:</strong>{" "}
              {!smsConfigured
                ? "SMS provider is not configured (missing credentials)."
                : `${smsFailures} SMS notification(s) failed or unconfirmed.`}
            </span>
          </div>
          <Link
            href="/admin/notifications"
            className="rounded-full bg-[var(--text)] px-3 py-1 font-medium text-[var(--bg)]"
          >
            View Logs &amp; Retry
          </Link>
        </div>
      )}

      {liveNewBooking && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--accent)]/40 bg-[var(--accent)]/10 px-4 py-3 text-xs"
        >
          <div className="flex items-center gap-2 text-[var(--text)]">
            <BellRing className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
            <span>
              <strong>Live New Booking:</strong> {liveNewBooking.booking_number}{" "}
              ({liveNewBooking.service_name})
            </span>
          </div>
          <Link href="/admin/bookings" className="apple-link font-semibold">
            Open Bookings ›
          </Link>
        </div>
      )}
    </div>
  );
}
