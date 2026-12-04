"use client";

import React, { useState } from "react";
import Link from "next/link";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const json = (await res.json().catch(() => ({}))) as {
        error?: string;
        message?: string;
      };
      if (!res.ok) {
        setError(json.error || "Unable to send reset email.");
        return;
      }
      setMessage(json.message || "Reset email sent.");
    } catch {
      setError("Network error while requesting password reset.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-[440px] px-4 py-16 sm:py-24">
      <h1 className="text-3xl font-semibold tracking-tight text-[var(--text)]">
        Reset password.
      </h1>
      <p className="mt-2 text-sm text-[var(--muted)]">
        Enter your account email and we will send you a password reset link.
      </p>

      <form
        onSubmit={handleSubmit}
        className="mt-8 space-y-4 rounded-[22px] border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8"
      >
        <div>
          <label htmlFor="forgot-email" className="block text-xs font-medium text-[var(--text)]">
            Email Address *
          </label>
          <input
            id="forgot-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--text)]"
          />
        </div>

        {error && (
          <p role="alert" className="text-xs font-medium text-red-500">
            {error}
          </p>
        )}
        {message && (
          <p role="status" className="rounded-xl bg-emerald-500/10 p-3 text-xs text-emerald-600 dark:text-emerald-400">
            {message}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="apple-pill-btn w-full py-3 text-sm"
        >
          {submitting ? "Sending link..." : "Send Reset Link"}
        </button>

        <p className="text-center text-xs">
          <Link href="/login" className="apple-link">
            Back to Sign in ›
          </Link>
        </p>
      </form>
    </div>
  );
}
