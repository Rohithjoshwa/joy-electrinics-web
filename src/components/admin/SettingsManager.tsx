"use client";

import React, { useState } from "react";
import { Plus, Trash2, Upload } from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";
import type { ExpertProfile, OpeningHourEntry, SiteSettings } from "@/types/database";

export function SettingsManager({
  initialSite,
  initialExpert,
}: {
  initialSite: SiteSettings;
  initialExpert: ExpertProfile;
}) {
  const { showToast } = useToast();

  // Business Settings
  const [businessName, setBusinessName] = useState(initialSite.business_name);
  const [tagline, setTagline] = useState(initialSite.tagline);
  const [description, setDescription] = useState(initialSite.description);
  const [primaryPhone, setPrimaryPhone] = useState(initialSite.primary_phone);
  const [secondaryPhone, setSecondaryPhone] = useState(initialSite.secondary_phone);
  const [whatsappNumber, setWhatsappNumber] = useState(initialSite.whatsapp_number);
  const [notifyNumber, setNotifyNumber] = useState(initialSite.notify_number);
  const [address, setAddress] = useState(initialSite.address);
  const [mapsUrl, setMapsUrl] = useState(initialSite.maps_url);
  const [logoUrl, setLogoUrl] = useState(initialSite.logo_url || "");
  const [openingHours, setOpeningHours] = useState<OpeningHourEntry[]>(
    Array.isArray(initialSite.opening_hours) ? initialSite.opening_hours : []
  );
  const [facebook, setFacebook] = useState(initialSite.social_links?.facebook || "");
  const [instagram, setInstagram] = useState(
    initialSite.social_links?.instagram || ""
  );
  const [youtube, setYoutube] = useState(initialSite.social_links?.youtube || "");

  // Expert Profile
  const [expertName, setExpertName] = useState(initialExpert.name);
  const [yearsExp, setYearsExp] = useState(initialExpert.years_experience);
  const [roleTitle, setRoleTitle] = useState(initialExpert.role_title);
  const [bio, setBio] = useState(initialExpert.bio);
  const [expItems, setExpItems] = useState<string[]>(
    Array.isArray(initialExpert.experience_items)
      ? initialExpert.experience_items
      : []
  );
  const [photoUrl, setPhotoUrl] = useState(initialExpert.photo_url || "");
  const [saving, setSaving] = useState(false);

  async function uploadAsset(file: File, folder: string, onDone: (url: string) => void) {
    const fd = new FormData();
    fd.append("image", file);
    fd.append("folder", folder);
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const json = (await res.json().catch(() => ({}))) as {
      url?: string;
      error?: string;
    };
    if (!res.ok || !json.url) {
      showToast({
        title: "Upload failed",
        description: json.error || "Could not upload image.",
        type: "error",
      });
      return;
    }
    onDone(json.url);
    showToast({ title: "Image uploaded", type: "success" });
  }

  async function handleSaveAll(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          site: {
            business_name: businessName,
            tagline,
            description,
            primary_phone: primaryPhone,
            secondary_phone: secondaryPhone,
            whatsapp_number: whatsappNumber,
            notify_number: notifyNumber,
            address,
            maps_url: mapsUrl,
            opening_hours: openingHours.filter((h) => h.day.trim()),
            social_links: { facebook, instagram, youtube },
            logo_url: logoUrl || null,
          },
          expert: {
            name: expertName,
            years_experience: yearsExp,
            role_title: roleTitle,
            bio,
            experience_items: expItems.filter((i) => i.trim()),
            photo_url: photoUrl || null,
          },
        }),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        showToast({
          title: "Save failed",
          description: json.error || "Check field formats.",
          type: "error",
        });
        return;
      }
      showToast({
        title: "Settings saved",
        description: "Public pages now reflect your updated details.",
        type: "success",
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSaveAll} className="space-y-8">
      {/* Business Settings */}
      <section className="space-y-4 rounded-[22px] border border-[var(--border)] bg-[var(--surface)] p-6">
        <h3 className="text-lg font-semibold text-[var(--text)]">
          Business &amp; Contact Settings
        </h3>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium">Business Name</label>
            <input
              type="text"
              required
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium">Tagline</label>
            <input
              type="text"
              required
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium">Primary Phone</label>
            <input
              type="tel"
              required
              value={primaryPhone}
              onChange={(e) => setPrimaryPhone(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium">Secondary Phone</label>
            <input
              type="tel"
              required
              value={secondaryPhone}
              onChange={(e) => setSecondaryPhone(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium">WhatsApp Number</label>
            <input
              type="tel"
              required
              value={whatsappNumber}
              onChange={(e) => setWhatsappNumber(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium">
              Booking SMS Notification Number
            </label>
            <input
              type="tel"
              required
              value={notifyNumber}
              onChange={(e) => setNotifyNumber(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium">Store Address</label>
            <input
              type="text"
              required
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium">Google Maps URL</label>
            <input
              type="url"
              value={mapsUrl}
              onChange={(e) => setMapsUrl(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium">Description</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium">Facebook URL</label>
            <input
              type="url"
              value={facebook}
              onChange={(e) => setFacebook(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium">Instagram URL</label>
            <input
              type="url"
              value={instagram}
              onChange={(e) => setInstagram(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium">YouTube URL</label>
            <input
              type="url"
              value={youtube}
              onChange={(e) => setYoutube(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium">Custom Logo Upload</label>
            <label className="mt-1 flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs text-[var(--muted)]">
              <Upload className="h-3.5 w-3.5" />
              <span className="truncate">{logoUrl ? "Replace logo" : "Upload logo"}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) uploadAsset(file, "logo", setLogoUrl);
                }}
                className="sr-only"
              />
            </label>
          </div>
        </div>

        {/* Opening Hours Editor */}
        <div className="border-t border-[var(--border)] pt-4">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
              Opening Hours
            </h4>
            <button
              type="button"
              onClick={() =>
                setOpeningHours((prev) => [
                  ...prev,
                  { day: "Mon - Sat", hours: "9:30 AM - 8:30 PM", closed: false },
                ])
              }
              className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--bg)] px-3 py-1 text-xs"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Row
            </button>
          </div>

          {openingHours.length === 0 ? (
            <p className="mt-2 text-xs text-[var(--muted)]">
              No hours published yet. Public pages show an empty-state call notice.
            </p>
          ) : (
            <div className="mt-3 space-y-2">
              {openingHours.map((row, idx) => (
                <div key={idx} className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    placeholder="Day (e.g. Monday)"
                    value={row.day}
                    onChange={(e) =>
                      setOpeningHours((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, day: e.target.value } : item
                        )
                      )
                    }
                    className="w-36 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Hours (e.g. 9:30 AM - 8:30 PM)"
                    value={row.hours}
                    disabled={row.closed}
                    onChange={(e) =>
                      setOpeningHours((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, hours: e.target.value } : item
                        )
                      )
                    }
                    className="flex-1 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs disabled:opacity-50"
                  />
                  <label className="flex items-center gap-1 text-xs">
                    <input
                      type="checkbox"
                      checked={Boolean(row.closed)}
                      onChange={(e) =>
                        setOpeningHours((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, closed: e.target.checked } : item
                          )
                        )
                      }
                    />
                    Closed
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setOpeningHours((prev) => prev.filter((_, i) => i !== idx))
                    }
                    aria-label="Remove hour row"
                    className="rounded-full p-1.5 text-red-500"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Our Tech Expert Profile */}
      <section className="space-y-4 rounded-[22px] border border-[var(--border)] bg-[var(--surface)] p-6">
        <h3 className="text-lg font-semibold text-[var(--text)]">
          Our Tech Expert Profile
        </h3>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium">Expert Name</label>
            <input
              type="text"
              required
              value={expertName}
              onChange={(e) => setExpertName(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium">Years of Experience</label>
            <input
              type="text"
              required
              value={yearsExp}
              onChange={(e) => setYearsExp(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium">Role / Title</label>
            <input
              type="text"
              required
              value={roleTitle}
              onChange={(e) => setRoleTitle(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium">Expert Photo Upload</label>
            <label className="mt-1 flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs text-[var(--muted)]">
              <Upload className="h-3.5 w-3.5" />
              <span className="truncate">
                {photoUrl ? "Replace expert photo" : "Upload expert photo"}
              </span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) uploadAsset(file, "expert", setPhotoUrl);
                }}
                className="sr-only"
              />
            </label>
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium">Bio</label>
            <textarea
              rows={2}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
              Experience List
            </label>
            <button
              type="button"
              onClick={() => setExpItems((prev) => [...prev, ""])}
              className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--bg)] px-3 py-1 text-xs"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Item
            </button>
          </div>
          <div className="mt-2 space-y-2">
            {expItems.map((item, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="text"
                  value={item}
                  onChange={(e) =>
                    setExpItems((prev) =>
                      prev.map((v, i) => (i === idx ? e.target.value : v))
                    )
                  }
                  className="flex-1 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs"
                />
                <button
                  type="button"
                  onClick={() =>
                    setExpItems((prev) => prev.filter((_, i) => i !== idx))
                  }
                  aria-label="Remove experience item"
                  className="rounded-full p-1.5 text-red-500"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="apple-pill-btn px-7 py-3 text-sm"
        >
          {saving ? "Saving Settings..." : "Save All Settings"}
        </button>
      </div>
    </form>
  );
}
