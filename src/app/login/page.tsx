"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertTriangle } from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";
import { loginSchema } from "@/lib/validation/schemas";

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showToast } = useToast();

  const redirectTo = searchParams.get("redirect") || "/my-bookings";
  const reason = searchParams.get("reason");
  const authErrorParam = searchParams.get("error");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(
    authErrorParam === "auth_callback_failed"
      ? "Email verification or reset link expired. Please try again."
      : null
  );
  const [supabaseConfigured, setSupabaseConfigured] = useState<boolean | null>(
    reason === "not_configured" ? false : null
  );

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

    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || "Invalid email or password.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const json = (await res.json().catch(() => ({}))) as {
        error?: string;
        role?: string;
      };

      if (!res.ok) {
        setError(json.error || "Sign in failed.");
        return;
      }

      showToast({ title: "Signed in", type: "success" });
      const safeTarget =
        redirectTo.startsWith("/") && !redirectTo.startsWith("//")
          ? redirectTo
          : json.role === "admin"
            ? "/admin"
            : "/my-bookings";
      router.push(safeTarget);
      router.refresh();
    } catch {
      setError("Network error while signing in.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-[440px] px-4 py-16 sm:py-24">
      <h1 className="text-3xl font-semibold tracking-tight text-[var(--text)] sm:text-4xl">
        Sign in.
      </h1>
      <p className="mt-2 text-sm text-[var(--muted)]">
        Manage your JOY ELECTRONICS service bookings and profile.
      </p>

      {supabaseConfigured === false && (
        <div className="mt-6 flex items-start gap-2.5 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs text-[var(--text)]">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" aria-hidden="true" />
          <p>
            <strong>Authentication is not configured yet.</strong> Add Supabase
            environment variables in <code>.env.local</code> to enable customer
            and admin accounts.
          </p>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="mt-8 space-y-4 rounded-[22px] border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8"
        noValidate
      >
        <div>
          <label htmlFor="login-email" className="block text-xs font-medium text-[var(--text)]">
            Email Address *
          </label>
          <input
            id="login-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--text)]"
          />
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label htmlFor="login-password" className="block text-xs font-medium text-[var(--text)]">
              Password *
            </label>
            <Link href="/forgot-password" className="apple-link text-xs">
              Forgot password?
            </Link>
          </div>
          <input
            id="login-password"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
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
          {submitting ? "Signing in..." : "Sign In"}
        </button>

        <p className="pt-2 text-center text-xs text-[var(--muted)]">
          New to JOY ELECTRONICS?{" "}
          <Link href="/signup" className="apple-link font-medium">
            Create an account ›
          </Link>
        </p>
      </form>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-[440px] px-4 py-20 text-sm text-[var(--muted)]">Loading sign in...</div>}>
      <LoginFormContent />
    </Suspense>
  );
}
