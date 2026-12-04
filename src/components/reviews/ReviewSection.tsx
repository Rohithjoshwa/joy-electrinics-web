"use client";

import React, { useState } from "react";
import { Star } from "lucide-react";
import { EmptyState } from "@/components/ui/EmptyState";
import { useToast } from "@/components/ui/ToastProvider";
import { reviewSchema } from "@/lib/validation/schemas";
import type { ReviewItem, ServiceItem } from "@/types/database";

interface ReviewSectionProps {
  reviews: ReviewItem[];
  averageRating: number | null;
  totalCount: number;
  services: ServiceItem[];
  dbConfigured: boolean;
}

export function ReviewSection({
  reviews,
  averageRating,
  totalCount,
  services,
  dbConfigured,
}: ReviewSectionProps) {
  const { showToast } = useToast();
  const [authorName, setAuthorName] = useState("");
  const [rating, setRating] = useState(5);
  const [serviceName, setServiceName] = useState("");
  const [comment, setComment] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedMsg, setSubmittedMsg] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmittedMsg(null);

    const parsed = reviewSchema.safeParse({
      author_name: authorName,
      rating,
      comment,
      service_name: serviceName,
      website,
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || "Please check your review.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const json = (await res.json().catch(() => ({}))) as {
        error?: string;
        message?: string;
      };

      if (!res.ok) {
        const msg = json.error || "Failed to submit review.";
        setError(msg);
        showToast({ title: "Review not saved", description: msg, type: "error" });
        return;
      }

      setSubmittedMsg(
        json.message ||
          "Thank you! Your review has been submitted for moderation."
      );
      setAuthorName("");
      setComment("");
      setServiceName("");
      setRating(5);
      showToast({
        title: "Review submitted",
        description: "It will appear publicly once approved by admin.",
        type: "success",
      });
    } catch {
      setError("Network error while submitting review.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[1.2fr_1fr]">
      {/* Approved Reviews List */}
      <div>
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-[22px] border border-[var(--border)] bg-[var(--surface)] p-5">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-[var(--muted)]">
              Verified Rating
            </p>
            <p className="mt-1 text-2xl font-semibold text-[var(--text)]">
              {totalCount > 0 && averageRating !== null
                ? `${averageRating} / 5`
                : "No ratings yet"}
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm font-medium text-[var(--text)]">
              {totalCount} approved review{totalCount === 1 ? "" : "s"}
            </p>
            <p className="text-xs text-[var(--muted)]">
              Computed strictly from moderated submissions
            </p>
          </div>
        </div>

        {reviews.length === 0 ? (
          <EmptyState
            title="No approved reviews yet"
            description="Reviews submitted by customers are moderated before appearing here. Share your honest experience using the form."
          />
        ) : (
          <div className="space-y-3">
            {reviews.map((item) => (
              <article
                key={item.id}
                className="rounded-[22px] border border-[var(--border)] bg-[var(--surface)] p-6"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1 text-amber-500">
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <Star
                        key={idx}
                        className={`h-4 w-4 ${
                          idx < item.rating ? "fill-current" : "opacity-25"
                        }`}
                        aria-hidden="true"
                      />
                    ))}
                    <span className="sr-only">{item.rating} out of 5 stars</span>
                  </div>
                  <time
                    dateTime={item.created_at}
                    className="text-xs text-[var(--muted)]"
                  >
                    {new Date(item.created_at).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </time>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-[var(--text)]">
                  &ldquo;{item.comment}&rdquo;
                </p>
                <p className="mt-4 text-xs font-semibold text-[var(--muted)]">
                  {item.author_name}
                  {item.service_name ? ` · ${item.service_name}` : ""}
                </p>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Submit Review Form */}
      <div className="h-fit rounded-[22px] border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8">
        <h2 className="text-2xl font-semibold tracking-tight text-[var(--text)]">
          Leave a Review.
        </h2>
        <p className="mt-1.5 text-sm text-[var(--muted)]">
          All reviews start as pending and are published once verified.
        </p>

        {!dbConfigured && (
          <p className="mt-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs text-[var(--text)]">
            Reviews database is not configured yet. Submitting will show an
            unconfigured notice instead of faking success.
          </p>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
          {/* Honeypot */}
          <div className="hidden" aria-hidden="true">
            <label htmlFor="review-website">Website</label>
            <input
              id="review-website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
            />
          </div>

          <div>
            <label
              htmlFor="review-name"
              className="block text-xs font-medium text-[var(--text)]"
            >
              Your Name *
            </label>
            <input
              id="review-name"
              type="text"
              required
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
              placeholder="Enter your name"
              className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--text)]"
            />
          </div>

          <div>
            <span className="block text-xs font-medium text-[var(--text)]">
              Rating *
            </span>
            <div className="mt-1.5 flex items-center gap-1.5" role="radiogroup" aria-label="Star rating">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  role="radio"
                  aria-checked={rating === star}
                  aria-label={`${star} star${star > 1 ? "s" : ""}`}
                  onClick={() => setRating(star)}
                  className="rounded-lg p-1.5 transition hover:bg-black/5 dark:hover:bg-white/10"
                >
                  <Star
                    className={`h-6 w-6 ${
                      star <= rating
                        ? "fill-amber-500 text-amber-500"
                        : "text-[var(--muted)] opacity-40"
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          <div>
            <label
              htmlFor="review-service"
              className="block text-xs font-medium text-[var(--text)]"
            >
              Service Used (optional)
            </label>
            <select
              id="review-service"
              value={serviceName}
              onChange={(e) => setServiceName(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--text)]"
            >
              <option value="">Select a service (optional)</option>
              {services.map((s) => (
                <option key={s.id} value={s.name}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="review-comment"
              className="block text-xs font-medium text-[var(--text)]"
            >
              Your Review *
            </label>
            <textarea
              id="review-comment"
              rows={4}
              required
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share your experience with our repair, installation, or audio product..."
              className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--text)]"
            />
          </div>

          {error && (
            <p role="alert" className="text-xs font-medium text-red-500">
              {error}
            </p>
          )}
          {submittedMsg && (
            <p
              role="status"
              className="rounded-xl bg-emerald-500/10 px-3.5 py-2.5 text-xs font-medium text-emerald-600 dark:text-emerald-400"
            >
              {submittedMsg}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="apple-pill-btn w-full py-3 text-sm"
          >
            {submitting ? "Submitting..." : "Submit Review"}
          </button>
        </form>
      </div>
    </div>
  );
}
