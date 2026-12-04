import Image from "next/image";
import Link from "next/link";
import { CheckCircle2, MapPin } from "lucide-react";
import type { ExpertProfile } from "@/types/database";

export function ExpertCard({
  expert,
  mapsUrl,
  showAboutLink = false,
}: {
  expert: ExpertProfile;
  mapsUrl: string;
  showAboutLink?: boolean;
}) {
  const items = Array.isArray(expert.experience_items)
    ? expert.experience_items
    : [];

  return (
    <div className="overflow-hidden rounded-[22px] border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-10">
      <div className="grid items-center gap-8 md:grid-cols-[200px_1fr]">
        <div className="flex justify-center md:justify-start">
          {expert.photo_url ? (
            <div className="relative h-44 w-44 overflow-hidden rounded-[22px] border border-[var(--border)] bg-[var(--bg)]">
              <Image
                src={expert.photo_url}
                alt={expert.name}
                fill
                sizes="176px"
                className="object-cover"
              />
            </div>
          ) : (
            <div
              aria-label={expert.name}
              className="flex h-44 w-44 flex-col items-center justify-center rounded-[22px] bg-[#000000] text-[#f5f5f7]"
            >
              <span className="text-4xl font-semibold tracking-tight">AR</span>
              <span className="mt-2 text-xs text-[#a1a1a6]">
                {expert.years_experience}
              </span>
            </div>
          )}
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
            Our Tech Expert
          </p>
          <h3 className="mt-2 text-2xl font-semibold tracking-tight text-[var(--text)] sm:text-3xl">
            {expert.name}
          </h3>
          <p className="mt-1 text-sm font-medium text-[var(--muted)]">
            {expert.role_title} · {expert.years_experience} of experience
          </p>
          {expert.bio && (
            <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
              {expert.bio}
            </p>
          )}

          {items.length > 0 && (
            <ul className="mt-5 grid gap-2.5 sm:grid-cols-2">
              {items.map((item, index) => (
                <li
                  key={index}
                  className="flex items-start gap-2 text-sm text-[var(--text)]"
                >
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-6 flex flex-wrap items-center gap-5 text-sm">
            <Link href="/book-service" className="apple-pill-btn px-5 py-2.5">
              Book with{" "}
              {expert.name
                .split(" ")
                .find((part) => part.replace(".", "").length > 1) || "Expert"}
            </Link>
            <a
              href={mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="apple-link inline-flex items-center gap-1.5 font-medium"
            >
              <MapPin className="h-4 w-4" aria-hidden="true" />
              Visit the store ›
            </a>
            {showAboutLink && (
              <Link href="/about" className="apple-link font-medium">
                Learn more ›
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
