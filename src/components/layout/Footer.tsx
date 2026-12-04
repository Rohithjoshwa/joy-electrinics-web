import Link from "next/link";
import { MapPin, MessageCircle, Phone } from "lucide-react";
import { buildTelHref, buildWhatsAppHref } from "@/lib/data/business-defaults";
import type { SiteSettings } from "@/types/database";
import { JoyLogo } from "./Logo";

export function Footer({ settings }: { settings: SiteSettings }) {
  const hasHours =
    Array.isArray(settings.opening_hours) && settings.opening_hours.length > 0;

  return (
    <footer className="border-t border-[var(--border)] bg-[var(--surface)] text-xs text-[var(--muted)]">
      <div className="mx-auto max-w-[1040px] px-4 py-12 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text)]">
              <JoyLogo className="h-5 w-5" />
              <span>{settings.business_name}</span>
            </div>
            <p className="leading-relaxed">{settings.description}</p>
          </div>

          {/* Navigation */}
          <div>
            <h3 className="mb-3 font-semibold text-[var(--text)]">Explore</h3>
            <ul className="space-y-2">
              <li>
                <Link href="/services" className="hover:text-[var(--text)]">
                  Services
                </Link>
              </li>
              <li>
                <Link href="/products" className="hover:text-[var(--text)]">
                  Products
                </Link>
              </li>
              <li>
                <Link href="/book-service" className="hover:text-[var(--text)]">
                  Book a Service
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-[var(--text)]">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/reviews" className="hover:text-[var(--text)]">
                  Reviews
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[var(--text)]">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="mb-3 font-semibold text-[var(--text)]">Store & Contact</h3>
            <ul className="space-y-2.5">
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <a
                  href={settings.maps_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[var(--text)] hover:underline"
                >
                  {settings.address}
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <a
                  href={buildTelHref(settings.primary_phone)}
                  className="hover:text-[var(--text)]"
                >
                  +91 {settings.primary_phone}
                </a>
                <span>/</span>
                <a
                  href={buildTelHref(settings.secondary_phone)}
                  className="hover:text-[var(--text)]"
                >
                  {settings.secondary_phone}
                </a>
              </li>
              <li className="flex items-center gap-2">
                <MessageCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <a
                  href={buildWhatsAppHref(
                    settings.whatsapp_number,
                    "Hello JOY ELECTRONICS, I have an enquiry."
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="apple-link"
                >
                  WhatsApp Support
                </a>
              </li>
            </ul>
          </div>

          {/* Opening hours */}
          <div>
            <h3 className="mb-3 font-semibold text-[var(--text)]">Opening Hours</h3>
            {hasHours ? (
              <ul className="space-y-1.5">
                {settings.opening_hours.map((row, idx) => (
                  <li key={idx} className="flex justify-between gap-2">
                    <span>{row.day}</span>
                    <span className="text-[var(--text)]">
                      {row.closed ? "Closed" : row.hours}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="leading-relaxed">
                Store hours have not been published yet. Please call{" "}
                <a
                  href={buildTelHref(settings.primary_phone)}
                  className="apple-link"
                >
                  {settings.primary_phone}
                </a>{" "}
                before visiting.
              </p>
            )}
          </div>
        </div>

        <div className="mt-10 flex flex-col justify-between gap-3 border-t border-[var(--border)] pb-14 pt-6 sm:flex-row sm:items-center sm:pb-0 sm:pr-36">
          <p>
            © {new Date().getFullYear()} {settings.business_name}.{" "}
            {settings.address}.
          </p>
          <div className="flex items-center gap-4">
            <Link href="/my-bookings" className="hover:text-[var(--text)]">
              My Bookings
            </Link>
            <Link href="/profile" className="hover:text-[var(--text)]">
              Profile
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
