import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Phone } from "lucide-react";
import { EmptyState } from "@/components/ui/EmptyState";
import { ServiceIcon } from "@/components/ui/ServiceIcon";
import { buildTelHref } from "@/lib/data/business-defaults";
import { getPublicSiteData } from "@/lib/data/public-queries";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Services",
  description:
    "LED TV Repair, LCD TV Repair, Smart TV Troubleshooting, TV Display & Power Issues, TV Installation, Audio System & Speaker Repair in Pollachi.",
};

export default async function ServicesPage() {
  const { settings, services } = await getPublicSiteData();

  return (
    <div className="mx-auto max-w-[1040px] px-4 py-14 sm:px-6 sm:py-20">
      <div className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
          {settings.business_name}
        </p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-[var(--text)] sm:text-6xl">
          Services.
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-[var(--muted)]">
          TV repair (LED, LCD, Smart TV), audio system and speaker servicing,
          installation, home electronics repair and general troubleshooting.
        </p>
      </div>

      <div className="mt-12">
        {services.length === 0 ? (
          <EmptyState
            icon="wrench"
            title="No services listed yet"
            description="Please call us directly to check service availability."
            actionHref="/contact"
            actionLabel="Contact Us"
          />
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service) => (
              <article
                key={service.id}
                className="flex flex-col justify-between rounded-[22px] border border-[var(--border)] bg-[var(--surface)] p-6"
              >
                <div>
                  {service.image_url ? (
                    <div className="relative mb-4 h-36 w-full overflow-hidden rounded-2xl bg-[var(--bg)]">
                      <Image
                        src={service.image_url}
                        alt={service.name}
                        fill
                        sizes="(max-width: 768px) 100vw, 320px"
                        className="object-cover"
                      />
                    </div>
                  ) : (
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--bg)] text-[var(--accent)] shadow-xs">
                      <ServiceIcon name={service.icon_name} className="h-5 w-5" />
                    </div>
                  )}

                  <h2 className="mt-4 text-xl font-semibold tracking-tight text-[var(--text)]">
                    {service.name}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
                    {service.description}
                  </p>
                </div>

                <div className="mt-6 pt-2">
                  <Link
                    href={`/book-service?service=${encodeURIComponent(service.name)}`}
                    className="apple-pill-btn inline-flex px-4 py-2 text-xs"
                  >
                    Book Service
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      <div className="mt-14 rounded-[22px] border border-[var(--border)] bg-[var(--surface)] p-6 sm:flex sm:items-center sm:justify-between sm:p-8">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-[var(--text)]">
            Need help diagnosing an issue?
          </h2>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Speak directly with our technician before booking.
          </p>
        </div>
        <div className="mt-4 flex flex-wrap gap-3 sm:mt-0">
          <a
            href={buildTelHref(settings.primary_phone)}
            className="apple-pill-btn px-5 py-2.5 text-sm"
          >
            <Phone className="h-4 w-4" aria-hidden="true" />
            Call {settings.primary_phone}
          </a>
        </div>
      </div>
    </div>
  );
}
