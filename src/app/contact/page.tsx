import { Clock, MapPin, MessageCircle, Phone } from "lucide-react";
import { ContactForm } from "@/components/contact/ContactForm";
import {
  buildTelHref,
  buildWhatsAppHref,
} from "@/lib/data/business-defaults";
import { getPublicSiteData } from "@/lib/data/public-queries";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Contact",
  description:
    "Contact JOY ELECTRONICS at Zamin Uthukuli, Pollachi - 642004. Call or WhatsApp 9994790449 or 9488517449.",
};

export default async function ContactPage() {
  const { settings, dbConfigured } = await getPublicSiteData();
  const hasHours =
    Array.isArray(settings.opening_hours) && settings.opening_hours.length > 0;

  return (
    <div className="mx-auto max-w-[1040px] px-4 py-14 sm:px-6 sm:py-20">
      <div className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
          {settings.business_name}
        </p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-[var(--text)] sm:text-6xl">
          Contact.
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-[var(--muted)]">
          Call, message on WhatsApp, or visit our store in {settings.address}.
        </p>
      </div>

      <div className="mt-12 grid gap-6 lg:grid-cols-[1fr_1.1fr]">
        {/* Store Details */}
        <div className="space-y-4">
          <div className="rounded-[22px] border border-[var(--border)] bg-[var(--surface)] p-6">
            <h2 className="text-lg font-semibold text-[var(--text)]">
              Call or WhatsApp
            </h2>
            <div className="mt-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-3.5">
                <div>
                  <p className="text-xs text-[var(--muted)]">Primary Number</p>
                  <p className="text-base font-semibold text-[var(--text)]">
                    +91 {settings.primary_phone}
                  </p>
                </div>
                <div className="flex gap-2">
                  <a
                    href={buildTelHref(settings.primary_phone)}
                    className="apple-pill-btn px-3.5 py-2 text-xs"
                  >
                    <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                    Call
                  </a>
                  <a
                    href={buildWhatsAppHref(
                      settings.primary_phone,
                      "Hello JOY ELECTRONICS, I would like to enquire."
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#128C7E] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#0f7a6e]"
                  >
                    <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    WhatsApp
                  </a>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-3.5">
                <div>
                  <p className="text-xs text-[var(--muted)]">Secondary Number</p>
                  <p className="text-base font-semibold text-[var(--text)]">
                    +91 {settings.secondary_phone}
                  </p>
                </div>
                <div className="flex gap-2">
                  <a
                    href={buildTelHref(settings.secondary_phone)}
                    className="apple-pill-btn px-3.5 py-2 text-xs"
                  >
                    <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                    Call
                  </a>
                  <a
                    href={buildWhatsAppHref(
                      settings.secondary_phone,
                      "Hello JOY ELECTRONICS, I would like to enquire."
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#128C7E] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#0f7a6e]"
                  >
                    <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    WhatsApp
                  </a>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-[22px] border border-[var(--border)] bg-[var(--surface)] p-6">
            <h2 className="flex items-center gap-2 text-lg font-semibold text-[var(--text)]">
              <MapPin className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
              Store Address
            </h2>
            <p className="mt-2 text-sm text-[var(--muted)]">{settings.address}</p>
            <a
              href={settings.maps_url}
              target="_blank"
              rel="noopener noreferrer"
              className="apple-link mt-4 inline-block text-sm font-medium"
            >
              Open in Google Maps ›
            </a>
          </div>

          <div className="rounded-[22px] border border-[var(--border)] bg-[var(--surface)] p-6">
            <h2 className="flex items-center gap-2 text-lg font-semibold text-[var(--text)]">
              <Clock className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
              Opening Hours
            </h2>
            {hasHours ? (
              <ul className="mt-3 space-y-2 text-sm">
                {settings.opening_hours.map((entry, idx) => (
                  <li key={idx} className="flex justify-between gap-4">
                    <span className="text-[var(--muted)]">{entry.day}</span>
                    <span className="font-medium text-[var(--text)]">
                      {entry.closed ? "Closed" : entry.hours}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-[var(--muted)]">
                Opening hours have not been set in Admin yet. Please call{" "}
                <a
                  href={buildTelHref(settings.primary_phone)}
                  className="apple-link font-medium"
                >
                  {settings.primary_phone}
                </a>{" "}
                before visiting.
              </p>
            )}
          </div>
        </div>

        {/* Contact Form */}
        <div className="rounded-[22px] border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8">
          <h2 className="text-2xl font-semibold tracking-tight text-[var(--text)]">
            Send a Message.
          </h2>
          <p className="mt-1.5 mb-6 text-sm text-[var(--muted)]">
            Messages are saved directly to our store dashboard.
          </p>
          <ContactForm dbConfigured={dbConfigured} />
        </div>
      </div>
    </div>
  );
}
