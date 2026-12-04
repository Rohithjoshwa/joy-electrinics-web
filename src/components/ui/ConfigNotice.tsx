import { AlertTriangle } from "lucide-react";

export function ConfigNotice({
  title,
  description,
  compact = false,
}: {
  title: string;
  description: string;
  compact?: boolean;
}) {
  return (
    <div
      role="status"
      className={`flex items-start gap-3 rounded-[18px] border border-amber-500/30 bg-amber-500/10 text-left ${
        compact ? "px-4 py-3 text-xs" : "p-5 text-sm"
      }`}
    >
      <AlertTriangle
        className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400"
        aria-hidden="true"
      />
      <div>
        <p className="font-semibold text-[var(--text)]">{title}</p>
        <p className="mt-0.5 text-[var(--muted)]">{description}</p>
      </div>
    </div>
  );
}
