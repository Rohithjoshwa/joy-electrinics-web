import Link from "next/link";
import { MapPin, MessageCircle, Phone, Star } from "lucide-react";
import { ExpertCard } from "@/components/home/ExpertCard";
import { SignalStage } from "@/components/home/SignalStage";
import { EmptyState } from "@/components/ui/EmptyState";
import { ServiceIcon } from "@/components/ui/ServiceIcon";
import {
  buildTelHref,
  buildWhatsAppHref,
} from "@/lib/data/business-defaults";
import {
  getApprovedReviews,
  getPublicSiteData,
} from "@/lib/data/public-queries";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [{ settings, expert, services }, reviewsData] = await Promise.all([
    getPublicSiteData(),
    getApprovedReviews(),
  ]);

  const featureTiles = [
    {
      title: "TV Repair",
      subtitle: "LED, LCD & Smart TV diagnostics, display and power board servicing.",
      href: "/book-service?service=LED%20TV%20Repair",
      linkText: "Book TV repair",
      theme: "light" as const,
    },
    {
      title: "TV Sales",
      subtitle: "Televisions and Smart TVs selected for dependable everyday viewing.",
      href: "/products?category=Televisions",
      linkText: "Explore televisions",
      theme: "dark" as const,
    },
    {
      title: "Audio Systems",
      subtitle: "Speakers, home theatre systems, amplifier servicing and setup.",
      href: "/products?category=Audio%20Systems",
      linkText: "View audio & speakers",
      theme: "dark" as const,
    },
    {
      title: "Home Service",
      subtitle: "Technician visit across Pollachi or drop-in at Zamin Uthukuli.",
      href: "/book-service?mode=home_service",
      linkText: "Schedule a visit",
      theme: "light" as const,
    },
  ];

  return (
    <div className="pb-20">
      {/* Hero Section */}
      <section className="mx-auto max-w-[1040px] px-4 pt-14 text-center sm:px-6 sm:pt-20">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
          {settings.business_name} · {settings.address}
        </p>
        <h1 className="mx-auto mt-4 max-w-4xl text-[2.4rem] font-semibold leading-[1.06] tracking-[-0.035em] text-[var(--text)] sm:text-[3.5rem] lg:text-[4.5rem]">
          Your Trusted Partner for TV Sales, Repair &amp; Audio Solutions
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-[var(--muted)] sm:text-xl">
          Expert TV servicing, quality electronics, audio systems and reliable
          support—all in one place.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-5">
          <Link href="/book-service" className="apple-pill-btn px-6 py-3 text-base">
            Book a Service
          </Link>
          <a
            href={buildTelHref(settings.primary_phone)}
            className="apple-link text-base font-medium"
          >
            Call Us Now ›
          </a>
          <Link href="/products" className="apple-link text-base font-medium">
            Explore Products ›
          </Link>
        </div>

        <div className="mt-12 sm:mt-16">
          <SignalStage />
        </div>
      </section>

      {/* 2-Column Alternating Rounded Tiles (28px radius) */}
      <section
        aria-label="Core Offerings"
        className="mx-auto mt-16 max-w-[1040px] px-4 sm:mt-24 sm:px-6"
      >
        <div className="grid gap-3 md:grid-cols-2">
          {featureTiles.map((tile) => {
            const isDark = tile.theme === "dark";
            return (
              <div
                key={tile.title}
                className={`flex min-h-[260px] flex-col justify-between rounded-[28px] p-8 sm:p-10 ${
                  isDark
                    ? "bg-[#000000] text-[#f5f5f7] border border-white/10"
                    : "bg-[var(--surface)] text-[var(--text)] border border-[var(--border)]"
                }`}
              >
                <div>
                  <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                    {tile.title}
                  </h2>
                  <p
                    className={`mt-3 max-w-md text-base leading-relaxed ${
                      isDark ? "text-[#a1a1a6]" : "text-[var(--muted)]"
                    }`}
                  >
                    {tile.subtitle}
                  </p>
                </div>
                <div className="mt-8">
                  <Link
                    href={tile.href}
                    className={`inline-flex items-center text-base font-medium hover:underline ${
                      isDark ? "text-[#2997ff]" : "text-[var(--link)]"
                    }`}
                  >
                    {tile.linkText} ›
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Services Section */}
      <section className="mx-auto mt-20 max-w-[1040px] px-4 sm:mt-28 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl font-semibold tracking-tight text-[var(--text)] sm:text-5xl">
              Services.
            </h2>
            <p className="mt-2 text-base text-[var(--muted)]">
              Dedicated diagnostics, repair and installation for televisions and audio equipment.
            </p>
          </div>
          <Link href="/services" className="apple-link text-base font-medium">
            View all services ›
          </Link>
        </div>

        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {services.slice(0, 6).map((service) => (
            <article
              key={service.id}
              className="flex flex-col justify-between rounded-[22px] border border-[var(--border)] bg-[var(--surface)] p-6 transition hover:border-[var(--accent)]/40"
            >
              <div>
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--bg)] text-[var(--accent)] shadow-xs">
                  <ServiceIcon name={service.icon_name} className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-lg font-semibold tracking-tight text-[var(--text)]">
                  {service.name}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
                  {service.description}
                </p>
              </div>
              <div className="mt-5">
                <Link
                  href={`/book-service?service=${encodeURIComponent(service.name)}`}
                  className="apple-link text-sm font-medium"
                >
                  Book service ›
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Our Tech Expert Section */}
      <section className="mx-auto mt-20 max-w-[1040px] px-4 sm:mt-28 sm:px-6">
        <h2 className="mb-8 text-3xl font-semibold tracking-tight text-[var(--text)] sm:text-5xl">
          Our Tech Expert.
        </h2>
        <ExpertCard
          expert={expert}
          mapsUrl={settings.maps_url}
          showAboutLink={true}
        />
      </section>

      {/* Customer Reviews (only real approved rows, honest empty state otherwise) */}
      <section className="mx-auto mt-20 max-w-[1040px] px-4 sm:mt-28 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl font-semibold tracking-tight text-[var(--text)] sm:text-5xl">
              Customer reviews.
            </h2>
            {reviewsData.totalCount > 0 && reviewsData.averageRating !== null ? (
              <p className="mt-2 text-base text-[var(--muted)]">
                {reviewsData.averageRating} / 5 average across{" "}
                {reviewsData.totalCount} verified review
                {reviewsData.totalCount === 1 ? "" : "s"}.
              </p>
            ) : (
              <p className="mt-2 text-base text-[var(--muted)]">
                Verified customer feedback appears here after moderation.
              </p>
            )}
          </div>
          <Link href="/reviews" className="apple-link text-base font-medium">
            Leave a review ›
          </Link>
        </div>

        <div className="mt-8">
          {reviewsData.reviews.length === 0 ? (
            <EmptyState
              title="No published reviews yet"
              description="Customer reviews are moderated before appearing publicly. Be the first to share your experience with JOY ELECTRONICS."
              actionHref="/reviews"
              actionLabel="Write a Review"
            />
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {reviewsData.reviews.slice(0, 3).map((review) => (
                <article
                  key={review.id}
                  className="rounded-[22px] border border-[var(--border)] bg-[var(--surface)] p-6"
                >
                  <div className="flex items-center gap-1 text-amber-500">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`h-4 w-4 ${
                          i < review.rating ? "fill-current" : "opacity-25"
                        }`}
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-[var(--text)]">
                    &ldquo;{review.comment}&rdquo;
                  </p>
                  <p className="mt-4 text-xs font-medium text-[var(--muted)]">
                    {review.author_name}
                    {review.service_name ? ` · ${review.service_name}` : ""}
                  </p>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Visit / Direct Contact CTA Strip */}
      <section className="mx-auto mt-20 max-w-[1040px] px-4 sm:mt-28 sm:px-6">
        <div className="rounded-[28px] border border-[var(--border)] bg-[var(--surface)] p-8 sm:p-12">
          <div className="flex flex-col justify-between gap-8 md:flex-row md:items-center">
            <div className="max-w-xl">
              <h2 className="text-3xl font-semibold tracking-tight text-[var(--text)] sm:text-4xl">
                Visit the store.
              </h2>
              <p className="mt-2 text-base text-[var(--muted)]">
                {settings.address}. Call or WhatsApp directly to check TV availability or schedule a technician visit.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <a
                href={buildTelHref(settings.primary_phone)}
                className="apple-pill-btn px-5 py-3 text-sm"
              >
                <Phone className="h-4 w-4" aria-hidden="true" />
                {settings.primary_phone}
              </a>
              <a
                href={buildTelHref(settings.secondary_phone)}
                className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--bg)] px-5 py-3 text-sm font-medium text-[var(--text)] hover:opacity-90"
              >
                <Phone className="h-4 w-4" aria-hidden="true" />
                {settings.secondary_phone}
              </a>
              <a
                href={buildWhatsAppHref(
                  settings.whatsapp_number,
                  "Hello JOY ELECTRONICS, I would like to enquire."
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#128C7E] px-5 py-3 text-sm font-medium text-white hover:bg-[#0f7a6e]"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                WhatsApp
              </a>
              <a
                href={settings.maps_url}
                target="_blank"
                rel="noopener noreferrer"
                className="apple-link inline-flex items-center gap-1.5 px-2 py-2 text-sm font-medium"
              >
                <MapPin className="h-4 w-4" aria-hidden="true" />
                Google Maps ›
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
