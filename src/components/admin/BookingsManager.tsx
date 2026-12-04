"use client";

import React, { useMemo, useState } from "react";
import { Eye, MessageCircle, Phone, Search, Trash2, X } from "lucide-react";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { useToast } from "@/components/ui/ToastProvider";
import {
  BOOKING_STATUSES,
  TIME_SLOTS,
  buildTelHref,
  buildWhatsAppHref,
} from "@/lib/data/business-defaults";
import type { BookingStatus, ServiceBooking, ServiceItem } from "@/types/database";

export function BookingsManager({
  initialBookings,
  services,
}: {
  initialBookings: ServiceBooking[];
  services: ServiceItem[];
}) {
  const { showToast } = useToast();
  const [bookings, setBookings] = useState<ServiceBooking[]>(initialBookings);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [serviceFilter, setServiceFilter] = useState("All");

  const [selected, setSelected] = useState<ServiceBooking | null>(null);
  const [signedImageUrl, setSignedImageUrl] = useState<string | null>(null);
  const [detailStatus, setDetailStatus] = useState<BookingStatus>("Pending");
  const [detailTech, setDetailTech] = useState("");
  const [detailNotes, setDetailNotes] = useState("");
  const [detailDate, setDetailDate] = useState("");
  const [detailSlot, setDetailSlot] = useState("");
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<ServiceBooking | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return bookings.filter((b) => {
      const matchQuery =
        !q ||
        b.booking_number.toLowerCase().includes(q) ||
        b.full_name.toLowerCase().includes(q) ||
        b.mobile.toLowerCase().includes(q);
      const matchStatus = statusFilter === "All" || b.status === statusFilter;
      const matchService =
        serviceFilter === "All" || b.service_name === serviceFilter;
      return matchQuery && matchStatus && matchService;
    });
  }, [bookings, query, statusFilter, serviceFilter]);

  async function openDetail(booking: ServiceBooking) {
    setSelected(booking);
    setDetailStatus(booking.status);
    setDetailTech(booking.assigned_technician || "");
    setDetailNotes(booking.internal_notes || "");
    setDetailDate(booking.preferred_date || "");
    setDetailSlot(booking.time_slot || "");
    setSignedImageUrl(null);

    if (booking.image_path) {
      const res = await fetch(`/api/admin/bookings/${booking.id}`).catch(() => null);
      if (res?.ok) {
        const json = (await res.json()) as { signedImageUrl?: string | null };
        setSignedImageUrl(json.signedImageUrl || null);
      }
    }
  }

  async function handleUpdate(overrideStatus?: BookingStatus) {
    if (!selected) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/bookings/${selected.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: overrideStatus || detailStatus,
          assigned_technician: detailTech,
          internal_notes: detailNotes,
          preferred_date: detailDate || null,
          time_slot: detailSlot || null,
        }),
      });
      const json = (await res.json().catch(() => ({}))) as {
        booking?: ServiceBooking;
        error?: string;
      };
      if (!res.ok || !json.booking) {
        showToast({
          title: "Update failed",
          description: json.error || "Could not update booking.",
          type: "error",
        });
        return;
      }
      setBookings((prev) =>
        prev.map((item) => (item.id === json.booking!.id ? json.booking! : item))
      );
      setSelected(json.booking);
      if (overrideStatus) setDetailStatus(overrideStatus);
      showToast({ title: "Booking updated", type: "success" });
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/bookings/${deleteTarget.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        showToast({ title: "Delete failed", type: "error" });
        return;
      }
      setBookings((prev) => prev.filter((b) => b.id !== deleteTarget.id));
      if (selected?.id === deleteTarget.id) setSelected(null);
      setDeleteTarget(null);
      showToast({ title: "Booking deleted", type: "info" });
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by booking ID, name, or phone..."
            aria-label="Search bookings"
            className="w-full rounded-full border border-[var(--border)] bg-[var(--surface)] py-2 pl-10 pr-4 text-sm text-[var(--text)]"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by status"
            className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-xs text-[var(--text)]"
          >
            <option value="All">All Statuses</option>
            {BOOKING_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <select
            value={serviceFilter}
            onChange={(e) => setServiceFilter(e.target.value)}
            aria-label="Filter by service"
            className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-xs text-[var(--text)]"
          >
            <option value="All">All Services</option>
            {services.map((s) => (
              <option key={s.id} value={s.name}>
                {s.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No bookings match your filters"
          description="Try clearing the search query or filters."
        />
      ) : (
        <>
          {/* Mobile Cards */}
          <div className="space-y-3 md:hidden">
            {filtered.map((b) => (
              <div
                key={b.id}
                className="rounded-[20px] border border-[var(--border)] bg-[var(--surface)] p-4 text-sm"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[var(--accent)]">
                    {b.booking_number}
                  </span>
                  <span className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-2.5 py-0.5 text-[11px] font-medium">
                    {b.status}
                  </span>
                </div>
                <p className="mt-1 font-semibold text-[var(--text)]">
                  {b.full_name} · {b.mobile}
                </p>
                <p className="text-xs text-[var(--muted)]">
                  {b.service_name} ({b.tv_brand})
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => openDetail(b)}
                    className="apple-pill-btn px-3.5 py-1.5 text-xs"
                  >
                    Manage
                  </button>
                  <a
                    href={buildTelHref(b.mobile)}
                    className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs font-medium"
                  >
                    Call
                  </a>
                  <a
                    href={buildWhatsAppHref(
                      b.mobile,
                      `Hello ${b.full_name}, regarding your JOY ELECTRONICS booking ${b.booking_number} (${b.service_name}).`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-full bg-[#128C7E] px-3 py-1.5 text-xs font-medium text-white"
                  >
                    WhatsApp
                  </a>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Table */}
          <div className="hidden overflow-x-auto rounded-[22px] border border-[var(--border)] bg-[var(--surface)] md:block">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[var(--border)] text-[var(--muted)]">
                <tr>
                  <th className="px-4 py-3 font-medium">ID</th>
                  <th className="px-4 py-3 font-medium">Customer</th>
                  <th className="px-4 py-3 font-medium">Service</th>
                  <th className="px-4 py-3 font-medium">Date</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {filtered.map((b) => (
                  <tr key={b.id} className="hover:bg-black/[0.02] dark:hover:bg-white/[0.02]">
                    <td className="px-4 py-3 font-semibold text-[var(--text)]">
                      {b.booking_number}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-[var(--text)]">{b.full_name}</p>
                      <p className="text-[11px] text-[var(--muted)]">{b.mobile}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-[var(--text)]">{b.service_name}</p>
                      <p className="text-[11px] text-[var(--muted)]">{b.tv_brand}</p>
                    </td>
                    <td className="px-4 py-3 text-[var(--muted)]">
                      {b.preferred_date || "Flexible"}
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 text-[11px] font-medium text-[var(--text)]">
                        {b.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <a
                          href={buildTelHref(b.mobile)}
                          aria-label={`Call ${b.full_name}`}
                          className="rounded-full border border-[var(--border)] p-1.5 hover:bg-[var(--bg)]"
                        >
                          <Phone className="h-3.5 w-3.5" />
                        </a>
                        <a
                          href={buildWhatsAppHref(
                            b.mobile,
                            `Hello ${b.full_name}, regarding your JOY ELECTRONICS booking ${b.booking_number}.`
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`WhatsApp ${b.full_name}`}
                          className="rounded-full bg-[#128C7E] p-1.5 text-white"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                        </a>
                        <button
                          type="button"
                          onClick={() => openDetail(b)}
                          className="inline-flex items-center gap-1 rounded-full bg-[var(--accent)] px-3 py-1 text-[11px] font-medium text-white"
                        >
                          <Eye className="h-3 w-3" />
                          Details
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(b)}
                          aria-label={`Delete ${b.booking_number}`}
                          className="rounded-full border border-red-500/30 p-1.5 text-red-500 hover:bg-red-500/10"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* Detail / Edit Drawer Modal */}
      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[24px] border border-[var(--border)] bg-[var(--surface-elevated)] p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-[var(--accent)]">
                  {selected.booking_number}
                </p>
                <h2 className="text-xl font-semibold text-[var(--text)]">
                  {selected.full_name} — {selected.service_name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close detail"
                className="rounded-full p-1.5 hover:bg-[var(--surface)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <dl className="mt-4 grid gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 text-xs sm:grid-cols-2">
              <div>
                <dt className="text-[var(--muted)]">Mobile / Alt</dt>
                <dd className="font-medium text-[var(--text)]">
                  {selected.mobile}
                  {selected.alternate_phone ? ` / ${selected.alternate_phone}` : ""}
                </dd>
              </div>
              <div>
                <dt className="text-[var(--muted)]">Mode / Area</dt>
                <dd className="font-medium text-[var(--text)]">
                  {selected.service_type === "home_service"
                    ? "Home Service"
                    : "Shop Visit"}
                  {selected.area_city ? ` · ${selected.area_city}` : ""}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-[var(--muted)]">Address</dt>
                <dd className="font-medium text-[var(--text)]">
                  {selected.address || "—"}
                </dd>
              </div>
              <div>
                <dt className="text-[var(--muted)]">TV Brand / Model</dt>
                <dd className="font-medium text-[var(--text)]">
                  {selected.tv_brand} {selected.tv_model || ""}
                </dd>
              </div>
              <div>
                <dt className="text-[var(--muted)]">Email</dt>
                <dd className="font-medium text-[var(--text)]">
                  {selected.email || "—"}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-[var(--muted)]">Problem Description</dt>
                <dd className="mt-0.5 text-[var(--text)]">
                  {selected.problem_description}
                </dd>
              </div>
            </dl>

            {signedImageUrl && (
              <div className="mt-4">
                <p className="mb-1.5 text-xs font-medium text-[var(--muted)]">
                  Uploaded Photo (Private Signed URL)
                </p>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={signedImageUrl}
                  alt="Customer device upload"
                  className="max-h-56 rounded-xl border border-[var(--border)] object-contain"
                />
              </div>
            )}

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-[var(--text)]">
                  Status
                </label>
                <select
                  value={detailStatus}
                  onChange={(e) => setDetailStatus(e.target.value as BookingStatus)}
                  className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs text-[var(--text)]"
                >
                  {BOOKING_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--text)]">
                  Assigned Technician
                </label>
                <input
                  type="text"
                  value={detailTech}
                  onChange={(e) => setDetailTech(e.target.value)}
                  placeholder="e.g. S. Andrew Ravikumar"
                  className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs text-[var(--text)]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--text)]">
                  Preferred Date
                </label>
                <input
                  type="date"
                  value={detailDate}
                  onChange={(e) => setDetailDate(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs text-[var(--text)]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--text)]">
                  Time Slot
                </label>
                <select
                  value={detailSlot}
                  onChange={(e) => setDetailSlot(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs text-[var(--text)]"
                >
                  <option value="">Any slot</option>
                  {TIME_SLOTS.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[var(--text)]">
                  Internal Notes
                </label>
                <textarea
                  rows={3}
                  value={detailNotes}
                  onChange={(e) => setDetailNotes(e.target.value)}
                  placeholder="Technician notes, spare part details..."
                  className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs text-[var(--text)]"
                />
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleUpdate("Cancelled")}
                  className="rounded-full border border-red-500/40 px-4 py-2 text-xs font-medium text-red-500 hover:bg-red-500/10"
                >
                  Cancel Booking
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(selected)}
                  className="rounded-full border border-[var(--border)] px-4 py-2 text-xs font-medium text-[var(--muted)] hover:text-red-500"
                >
                  Delete
                </button>
              </div>
              <button
                type="button"
                disabled={saving}
                onClick={() => handleUpdate()}
                className="apple-pill-btn px-5 py-2 text-xs"
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Booking?"
        description={`Permanently delete booking ${deleteTarget?.booking_number}? This action cannot be undone.`}
        confirmLabel="Delete Booking"
        destructive
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
