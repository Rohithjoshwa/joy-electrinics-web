import Link from "next/link";
import { MapPin, MessageCircle, Phone } from "lucide-react";
import { ExpertCard } from "@/components/home/ExpertCard";
import {
  buildTelHref,
  buildWhatsAppHref,
} from "@/lib/data/business-defaults";
import { getPublicSiteData } from "@/lib/data/public-queries";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "About",
  description:
    "Learn about JOY ELECTRONICS in Zamin Uthukuli, Pollachi - 642004 and our lead technician S. Andrew Ravikumar.",
};

export default async function AboutPage() {
  const { settings, expert } = await getPublicSiteData();

  return (
    <div className="mx-auto max-w-[1040px] px-4 py-14 sm:px-6 sm:py-20">
      <div className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
          About {settings.business_name}
        </p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-[var(--text)] sm:text-6xl">
          Trusted local electronics care.
        </h1>
        <p className="mt-5 text-lg leading-relaxed text-[var(--muted)]">
          {settings.description}.
        </p>
      </div>

      <section className="mt-14">
        <h2 className="mb-6 text-3xl font-semibold tracking-tight text-[var(--text)]">
          Our Tech Expert.
        </h2>
        <ExpertCard expert={expert} mapsUrl={settings.maps_url} />
      </section>

      <section className="mt-14 grid gap-3 md:grid-cols-2">
        <div className="rounded-[22px] border border-[var(--border)] bg-[var(--surface)] p-8">
          <h2 className="text-2xl font-semibold tracking-tight text-[var(--text)]">
            Store Location.
          </h2>
          <p className="mt-3 text-base text-[var(--muted)]">
            {settings.address}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href={settings.maps_url}
              target="_blank"
              rel="noopener noreferrer"
              className="apple-pill-btn px-5 py-2.5 text-sm"
            >
              <MapPin className="h-4 w-4" aria-hidden="true" />
              Open in Google Maps
            </a>
            <Link href="/contact" className="apple-link inline-flex items-center px-2 py-2 text-sm font-medium">
              Contact page ›
            </Link>
          </div>
        </div>

        <div className="rounded-[22px] border border-[var(--border)] bg-[var(--surface)] p-8">
          <h2 className="text-2xl font-semibold tracking-tight text-[var(--text)]">
            Direct Support.
          </h2>
          <p className="mt-3 text-base text-[var(--muted)]">
            Reach us by phone or WhatsApp for service enquiries, home visits, or audio and TV availability.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href={buildTelHref(settings.primary_phone)}
              className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--bg)] px-4 py-2 text-sm font-medium text-[var(--text)]"
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
              {settings.primary_phone}
            </a>
            <a
              href={buildTelHref(settings.secondary_phone)}
              className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--bg)] px-4 py-2 text-sm font-medium text-[var(--text)]"
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
              {settings.secondary_phone}
            </a>
            <a
              href={buildWhatsAppHref(
                settings.whatsapp_number,
                "Hello JOY ELECTRONICS, I would like to speak with S. Andrew Ravikumar."
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#128C7E] px-4 py-2 text-sm font-medium text-white"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              WhatsApp
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
