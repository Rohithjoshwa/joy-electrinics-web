import Link from "next/link";
import { AlertCircle, Inbox, Wrench } from "lucide-react";

export function EmptyState({
  icon = "inbox",
  title,
  description,
  actionHref,
  actionLabel,
}: {
  icon?: "inbox" | "alert" | "wrench";
  title: string;
  description: string;
  actionHref?: string;
  actionLabel?: string;
}) {
  const IconComponent =
    icon === "alert" ? AlertCircle : icon === "wrench" ? Wrench : Inbox;

  return (
    <div className="flex flex-col items-center justify-center rounded-[22px] border border-[var(--border)] bg-[var(--surface)] px-6 py-14 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-black/5 text-[var(--muted)] dark:bg-white/10">
        <IconComponent className="h-6 w-6" aria-hidden="true" />
      </div>
      <h3 className="mt-4 text-lg font-semibold tracking-tight text-[var(--text)]">
        {title}
      </h3>
      <p className="mt-1.5 max-w-md text-sm leading-relaxed text-[var(--muted)]">
        {description}
      </p>
      {actionHref && actionLabel && (
        <Link
          href={actionHref}
          className="apple-pill-btn mt-5 px-5 py-2.5 text-sm"
        >
          {actionLabel}
        </Link>
      )}
    </div>
  );
}
