"use client";

import React, { useState } from "react";
import { useToast } from "@/components/ui/ToastProvider";
import { profileUpdateSchema } from "@/lib/validation/schemas";
import type { Profile } from "@/types/database";

export function ProfileForm({ profile }: { profile: Profile }) {
  const { showToast } = useToast();
  const [fullName, setFullName] = useState(profile.full_name);
  const [mobile, setMobile] = useState(
    profile.mobile === "9000000000" ? "" : profile.mobile
  );
  const [address, setAddress] = useState(profile.address || "");
  const [areaCity, setAreaCity] = useState(profile.area_city || "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const parsed = profileUpdateSchema.safeParse({
      full_name: fullName,
      mobile,
      address,
      area_city: areaCity,
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || "Invalid profile details.");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(json.error || "Could not update profile.");
        return;
      }
      showToast({
        title: "Profile updated",
        description: "Your saved contact details have been updated.",
        type: "success",
      });
    } catch {
      setError("Network error while saving profile.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSave}
      className="space-y-4 rounded-[22px] border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8"
      noValidate
    >
      <div className="grid gap-4 sm:grid-cols-2 [&>*]:min-w-0">
        <div>
          <label htmlFor="prof-name" className="block text-xs font-medium text-[var(--text)]">
            Full Name *
          </label>
          <input
            id="prof-name"
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--text)]"
          />
        </div>

        <div>
          <label htmlFor="prof-mobile" className="block text-xs font-medium text-[var(--text)]">
            Mobile Number *
          </label>
          <input
            id="prof-mobile"
            type="tel"
            required
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--text)]"
          />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="prof-email" className="block text-xs font-medium text-[var(--muted)]">
            Email (read-only)
          </label>
          <input
            id="prof-email"
            type="email"
            disabled
            value={profile.email}
            className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--muted)] opacity-75"
          />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="prof-address" className="block text-xs font-medium text-[var(--text)]">
            Address
          </label>
          <input
            id="prof-address"
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Door no, street, landmark"
            className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--text)]"
          />
        </div>

        <div>
          <label htmlFor="prof-area" className="block text-xs font-medium text-[var(--text)]">
            Area / City
          </label>
          <input
            id="prof-area"
            type="text"
            value={areaCity}
            onChange={(e) => setAreaCity(e.target.value)}
            placeholder="Pollachi"
            className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--text)]"
          />
        </div>
      </div>

      {error && (
        <p role="alert" className="text-xs font-medium text-red-500">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={saving}
        className="apple-pill-btn px-6 py-2.5 text-sm"
      >
        {saving ? "Saving..." : "Save Profile"}
      </button>
    </form>
  );
}
