"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";

export function SignOutButton({ className = "" }: { className?: string }) {
  const router = useRouter();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);

  async function handleSignOut() {
    setLoading(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      showToast({ title: "Signed out", type: "info" });
      router.push("/");
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      disabled={loading}
      onClick={handleSignOut}
      className={`inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--bg)] px-4 py-2 text-xs font-medium text-[var(--text)] hover:opacity-80 disabled:opacity-50 ${className}`}
    >
      <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
      {loading ? "Signing out..." : "Sign Out"}
    </button>
  );
}
