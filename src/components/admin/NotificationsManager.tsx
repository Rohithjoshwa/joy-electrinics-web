"use client";

import React, { useState } from "react";
import { RefreshCw } from "lucide-react";
import { EmptyState } from "@/components/ui/EmptyState";
import { useToast } from "@/components/ui/ToastProvider";
import type { NotificationLog } from "@/types/database";

export function NotificationsManager({
  initialLogs,
}: {
  initialLogs: NotificationLog[];
}) {
  const { showToast } = useToast();
  const [logs, setLogs] = useState<NotificationLog[]>(initialLogs);
  const [retryingId, setRetryingId] = useState<string | null>(null);

  async function handleRetry(logId: string) {
    setRetryingId(logId);
    try {
      const res = await fetch("/api/admin/notifications/retry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ logId }),
      });
      const json = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        status?: string;
        errorMessage?: string | null;
      };

      setLogs((prev) =>
        prev.map((l) =>
          l.id === logId
            ? {
                ...l,
                status: (json.status as NotificationLog["status"]) || l.status,
                error_message: json.errorMessage ?? l.error_message,
                attempt_count: (l.attempt_count || 1) + 1,
              }
            : l
        )
      );

      if (res.ok && json.ok) {
        showToast({ title: "SMS sent successfully", type: "success" });
      } else {
        showToast({
          title: `SMS ${json.status || "failed"}`,
          description: json.errorMessage || "Provider did not confirm delivery.",
          type: "error",
        });
      }
    } finally {
      setRetryingId(null);
    }
  }

  if (logs.length === 0) {
    return (
      <EmptyState
        title="No SMS notification logs yet"
        description="Every booking SMS attempt (sent, failed, or not configured) is audited here."
      />
    );
  }

  return (
    <div className="space-y-3">
      {logs.map((log) => {
        const canRetry = log.status === "failed" || log.status === "not_configured";
        return (
          <div
            key={log.id}
            className="rounded-[20px] border border-[var(--border)] bg-[var(--surface)] p-5 text-xs"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold text-[var(--text)]">
                  To: +91 {log.recipient}
                </span>
                <span className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-2.5 py-0.5 uppercase">
                  {log.provider}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 font-semibold ${
                    log.status === "sent"
                      ? "bg-emerald-500/15 text-emerald-500"
                      : "bg-red-500/15 text-red-500"
                  }`}
                >
                  {log.status}
                </span>
                <span className="text-[var(--muted)]">
                  Attempts: {log.attempt_count}
                </span>
              </div>
              <span className="text-[var(--muted)]">
                {new Date(log.created_at).toLocaleString("en-IN")}
              </span>
            </div>

            <pre className="mt-3 whitespace-pre-wrap rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 font-sans text-xs text-[var(--text)]">
              {log.message_body}
            </pre>

            {log.error_message && (
              <p className="mt-2 font-medium text-red-500">
                Error: {log.error_message}
              </p>
            )}

            {canRetry && (
              <div className="mt-3">
                <button
                  type="button"
                  disabled={retryingId === log.id}
                  onClick={() => handleRetry(log.id)}
                  className="apple-pill-btn inline-flex items-center gap-1.5 px-4 py-1.5 text-xs"
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${
                      retryingId === log.id ? "animate-spin" : ""
                    }`}
                  />
                  {retryingId === log.id ? "Retrying..." : "Retry SMS"}
                </button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
