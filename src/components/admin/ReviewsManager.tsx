"use client";

import React, { useState } from "react";
import { Check, Star, Trash2, X } from "lucide-react";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { useToast } from "@/components/ui/ToastProvider";
import type { ReviewItem, ReviewStatus } from "@/types/database";

export function ReviewsManager({
  initialReviews,
}: {
  initialReviews: ReviewItem[];
}) {
  const { showToast } = useToast();
  const [reviews, setReviews] = useState<ReviewItem[]>(initialReviews);
  const [filter, setFilter] = useState<"all" | ReviewStatus>("all");
  const [deleteTarget, setDeleteTarget] = useState<ReviewItem | null>(null);

  const filtered = reviews.filter((r) =>
    filter === "all" ? true : r.status === filter
  );

  async function updateStatus(id: string, status: ReviewStatus) {
    const res = await fetch(`/api/admin/reviews/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (!res.ok) {
      showToast({ title: "Failed to update review", type: "error" });
      return;
    }
    setReviews((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status } : r))
    );
    showToast({ title: `Review marked ${status}`, type: "success" });
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    const res = await fetch(`/api/admin/reviews/${deleteTarget.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setReviews((prev) => prev.filter((r) => r.id !== deleteTarget.id));
      showToast({ title: "Review deleted", type: "info" });
    }
    setDeleteTarget(null);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {(["all", "pending", "approved", "rejected"] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setFilter(tab)}
            className={`rounded-full px-4 py-1.5 text-xs font-medium capitalize ${
              filter === tab
                ? "bg-[var(--text)] text-[var(--bg)]"
                : "border border-[var(--border)] bg-[var(--surface)] text-[var(--muted)]"
            }`}
          >
            {tab} (
            {tab === "all"
              ? reviews.length
              : reviews.filter((r) => r.status === tab).length}
            )
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No reviews in this view"
          description="Customer reviews submitted via /reviews appear here for moderation."
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((r) => (
            <div
              key={r.id}
              className="flex flex-col justify-between gap-4 rounded-[20px] border border-[var(--border)] bg-[var(--surface)] p-5 sm:flex-row sm:items-center"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex items-center gap-0.5 text-amber-500">
                    {Array.from({ length: r.rating }).map((_, idx) => (
                      <Star key={idx} className="h-3.5 w-3.5 fill-current" />
                    ))}
                  </div>
                  <span className="text-xs font-semibold text-[var(--text)]">
                    {r.author_name}
                  </span>
                  <span className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-2 py-0.5 text-[11px] capitalize">
                    {r.status}
                  </span>
                  {r.service_name && (
                    <span className="text-xs text-[var(--muted)]">
                      · {r.service_name}
                    </span>
                  )}
                </div>
                <p className="mt-2 text-sm text-[var(--text)]">{r.comment}</p>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                {r.status !== "approved" && (
                  <button
                    type="button"
                    onClick={() => updateStatus(r.id, "approved")}
                    className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white"
                  >
                    <Check className="h-3.5 w-3.5" />
                    Approve
                  </button>
                )}
                {r.status !== "rejected" && (
                  <button
                    type="button"
                    onClick={() => updateStatus(r.id, "rejected")}
                    className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs font-medium"
                  >
                    <X className="h-3.5 w-3.5" />
                    Reject
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setDeleteTarget(r)}
                  aria-label="Delete review"
                  className="rounded-full border border-red-500/30 p-1.5 text-red-500"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Review?"
        description={`Delete review by ${deleteTarget?.author_name}?`}
        confirmLabel="Delete"
        destructive
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
