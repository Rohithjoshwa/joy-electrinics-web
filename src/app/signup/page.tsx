"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";
import { signupSchema } from "@/lib/validation/schemas";

export default function SignupPage() {
  const { showToast } = useToast();
  const [fullName, setFullName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [supabaseConfigured, setSupabaseConfigured] = useState<boolean | null>(null);

  useEffect(() => {
    fetch("/api/health")
      .then((r) => r.json())
      .then((d: { supabaseConfigured?: boolean }) => {
        setSupabaseConfigured(Boolean(d.supabaseConfigured));
      })
      .catch(() => {});
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    const parsed = signupSchema.safeParse({
      full_name: fullName,
      mobile,
      email,
      password,
      confirm_password: confirmPassword,
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || "Please check your details.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const json = (await res.json().catch(() => ({}))) as {
        error?: string;
        message?: string;
      };

      if (!res.ok) {
        setError(json.error || "Could not create account.");
        return;
      }

      setSuccessMsg(
        json.message ||
          "Account created. Please check your email to verify your address."
      );
      showToast({
        title: "Account created",
        description: "Verify your email to complete setup.",
        type: "success",
      });
    } catch {
      setError("Network error while creating account.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-[460px] px-4 py-16 sm:py-24">
      <h1 className="text-3xl font-semibold tracking-tight text-[var(--text)] sm:text-4xl">
        Create account.
      </h1>
      <p className="mt-2 text-sm text-[var(--muted)]">
        Track service bookings and save your address for faster requests.
      </p>

      {supabaseConfigured === false && (
        <div className="mt-6 flex items-start gap-2.5 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs text-[var(--text)]">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" aria-hidden="true" />
          <p>
            <strong>Authentication is not configured yet.</strong> Add Supabase
            environment variables in <code>.env.local</code> to enable sign up.
          </p>
        </div>
      )}

      {successMsg ? (
        <div className="mt-8 rounded-[22px] border border-[var(--border)] bg-[var(--surface)] p-6 text-sm">
          <div className="flex items-center gap-2 text-emerald-500">
            <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
            <span className="font-semibold">Check your email</span>
          </div>
          <p className="mt-2 text-[var(--muted)]">{successMsg}</p>
          <Link href="/login" className="apple-pill-btn mt-5 inline-flex px-5 py-2.5 text-xs">
            Go to Sign In
          </Link>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="mt-8 space-y-4 rounded-[22px] border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8"
          noValidate
        >
          <div>
            <label htmlFor="signup-name" className="block text-xs font-medium text-[var(--text)]">
              Full Name *
            </label>
            <input
              id="signup-name"
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Your full name"
              className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--text)]"
            />
          </div>

          <div>
            <label htmlFor="signup-mobile" className="block text-xs font-medium text-[var(--text)]">
              Mobile Number *
            </label>
            <input
              id="signup-mobile"
              type="tel"
              required
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              placeholder="10-digit Indian mobile"
              className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--text)]"
            />
          </div>

          <div>
            <label htmlFor="signup-email" className="block text-xs font-medium text-[var(--text)]">
              Email Address *
            </label>
            <input
              id="signup-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--text)]"
            />
          </div>

          <div>
            <label htmlFor="signup-password" className="block text-xs font-medium text-[var(--text)]">
              Password *
            </label>
            <input
              id="signup-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 8 characters"
              className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--text)]"
            />
          </div>

          <div>
            <label htmlFor="signup-confirm" className="block text-xs font-medium text-[var(--text)]">
              Confirm Password *
            </label>
            <input
              id="signup-confirm"
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter password"
              className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--text)]"
            />
          </div>

          {error && (
            <p role="alert" className="text-xs font-medium text-red-500">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="apple-pill-btn w-full py-3 text-sm"
          >
            {submitting ? "Creating account..." : "Create Account"}
          </button>

          <p className="pt-2 text-center text-xs text-[var(--muted)]">
            Already have an account?{" "}
            <Link href="/login" className="apple-link font-medium">
              Sign in ›
            </Link>
          </p>
        </form>
      )}
    </div>
  );
}
