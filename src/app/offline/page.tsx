import Link from "next/link";
import { Phone, WifiOff } from "lucide-react";
import {
  DEFAULT_SITE_SETTINGS,
  buildTelHref,
} from "@/lib/data/business-defaults";

export const metadata = {
  title: "Offline",
};

export default function OfflinePage() {
  return (
    <div className="mx-auto flex min-h-[65vh] max-w-[600px] flex-col items-center justify-center px-6 py-20 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[var(--surface)] text-[var(--muted)]">
        <WifiOff className="h-7 w-7" aria-hidden="true" />
      </div>
      <h1 className="mt-6 text-3xl font-semibold tracking-tight text-[var(--text)]">
        You appear to be offline.
      </h1>
      <p className="mt-3 text-base text-[var(--muted)]">
        Please check your internet connection and try again. You can still call
        JOY ELECTRONICS directly for urgent TV or audio service support.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
        <a
          href={buildTelHref(DEFAULT_SITE_SETTINGS.primary_phone)}
          className="apple-pill-btn px-6 py-3 text-sm"
        >
          <Phone className="h-4 w-4" aria-hidden="true" />
          Call {DEFAULT_SITE_SETTINGS.primary_phone}
        </a>
        <Link href="/" className="apple-link text-sm font-medium">
          Retry Home ›
        </Link>
      </div>
    </div>
  );
}
