"use client";

import React, { useMemo, useState } from "react";
import { Eye, Search, ShieldOff, UserCheck, X } from "lucide-react";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { useToast } from "@/components/ui/ToastProvider";
import type { LoginEvent, Profile, ServiceBooking } from "@/types/database";

export function UsersManager({
  initialUsers,
  loginEvents,
  bookings,
}: {
  initialUsers: Profile[];
  loginEvents: LoginEvent[];
  bookings: ServiceBooking[];
}) {
  const { showToast } = useToast();
  const [users, setUsers] = useState<Profile[]>(initialUsers);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [selectedUser, setSelectedUser] = useState<Profile | null>(null);
  const [toggleTarget, setToggleTarget] = useState<Profile | null>(null);
  const [updating, setUpdating] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return users.filter((u) => {
      const matchQuery =
        !q ||
        u.full_name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.mobile.toLowerCase().includes(q);
      const matchFilter =
        filter === "all" ||
        (filter === "disabled" && u.is_disabled) ||
        (filter === "active" && !u.is_disabled) ||
        (filter === "admin" && u.role === "admin") ||
        (filter === "customer" && u.role === "customer");
      return matchQuery && matchFilter;
    });
  }, [users, query, filter]);

  async function confirmToggleDisable() {
    if (!toggleTarget) return;
    setUpdating(true);
    try {
      const res = await fetch(`/api/admin/users/${toggleTarget.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_disabled: !toggleTarget.is_disabled }),
      });
      const json = (await res.json().catch(() => ({}))) as {
        profile?: Profile;
        error?: string;
      };
      if (!res.ok || !json.profile) {
        showToast({
          title: "Action failed",
          description: json.error || "Could not update user.",
          type: "error",
        });
        return;
      }
      setUsers((prev) =>
        prev.map((u) => (u.id === json.profile!.id ? json.profile! : u))
      );
      showToast({
        title: json.profile.is_disabled ? "Account disabled" : "Account enabled",
        type: "info",
      });
      setToggleTarget(null);
    } finally {
      setUpdating(false);
    }
  }

  const userLogins = selectedUser
    ? loginEvents.filter((e) => e.user_id === selectedUser.id).slice(0, 15)
    : [];
  const userBookings = selectedUser
    ? bookings.filter((b) => b.user_id === selectedUser.id)
    : [];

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
            placeholder="Search by name, email, or phone..."
            aria-label="Search users"
            className="w-full rounded-full border border-[var(--border)] bg-[var(--surface)] py-2 pl-10 pr-4 text-sm text-[var(--text)]"
          />
        </div>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          aria-label="Filter users"
          className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-xs text-[var(--text)]"
        >
          <option value="all">All Users</option>
          <option value="customer">Customers</option>
          <option value="admin">Admins</option>
          <option value="active">Active</option>
          <option value="disabled">Disabled</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No users found"
          description="Registered customers will appear here once accounts are created."
        />
      ) : (
        <>
          <div className="space-y-3 md:hidden">
            {filtered.map((u) => (
              <div
                key={u.id}
                className="rounded-[20px] border border-[var(--border)] bg-[var(--surface)] p-4 text-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[var(--text)]">
                    {u.full_name}
                  </span>
                  <span className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-2 py-0.5 text-[11px]">
                    {u.role} {u.is_disabled ? "(Disabled)" : ""}
                  </span>
                </div>
                <p className="mt-1 text-[var(--muted)]">{u.email}</p>
                <p className="text-[var(--muted)]">{u.mobile}</p>
                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedUser(u)}
                    className="apple-pill-btn px-3 py-1.5 text-xs"
                  >
                    History
                  </button>
                  <button
                    type="button"
                    onClick={() => setToggleTarget(u)}
                    className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs"
                  >
                    {u.is_disabled ? "Enable" : "Disable"}
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="hidden overflow-x-auto rounded-[22px] border border-[var(--border)] bg-[var(--surface)] md:block">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[var(--border)] text-[var(--muted)]">
                <tr>
                  <th className="px-4 py-3 font-medium">User</th>
                  <th className="px-4 py-3 font-medium">Mobile</th>
                  <th className="px-4 py-3 font-medium">Role</th>
                  <th className="px-4 py-3 font-medium">Registered</th>
                  <th className="px-4 py-3 font-medium">Last Login</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {filtered.map((u) => (
                  <tr key={u.id}>
                    <td className="px-4 py-3">
                      <p className="font-medium text-[var(--text)]">{u.full_name}</p>
                      <p className="text-[11px] text-[var(--muted)]">{u.email}</p>
                    </td>
                    <td className="px-4 py-3 text-[var(--text)]">{u.mobile}</td>
                    <td className="px-4 py-3">
                      <span className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-2.5 py-0.5 text-[11px]">
                        {u.role}
                        {u.is_disabled ? " · Disabled" : ""}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-[var(--muted)]">
                      {new Date(u.created_at).toLocaleDateString("en-IN")}
                    </td>
                    <td className="px-4 py-3 text-[var(--muted)]">
                      {u.last_login_at
                        ? new Date(u.last_login_at).toLocaleString("en-IN")
                        : "Never"}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedUser(u)}
                          className="inline-flex items-center gap-1 rounded-full bg-[var(--accent)] px-3 py-1 text-[11px] font-medium text-white"
                        >
                          <Eye className="h-3 w-3" />
                          History
                        </button>
                        <button
                          type="button"
                          onClick={() => setToggleTarget(u)}
                          className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--bg)] px-3 py-1 text-[11px] font-medium text-[var(--text)]"
                        >
                          {u.is_disabled ? (
                            <>
                              <UserCheck className="h-3 w-3 text-emerald-500" />
                              Enable
                            </>
                          ) : (
                            <>
                              <ShieldOff className="h-3 w-3 text-red-500" />
                              Disable
                            </>
                          )}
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

      {/* User Login & Booking History Modal */}
      {selectedUser && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[24px] border border-[var(--border)] bg-[var(--surface-elevated)] p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-lg font-semibold text-[var(--text)]">
                  {selectedUser.full_name}
                </h3>
                <p className="text-xs text-[var(--muted)]">
                  {selectedUser.email} · {selectedUser.mobile}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                aria-label="Close"
                className="rounded-full p-1.5 hover:bg-[var(--surface)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                  Login History ({userLogins.length})
                </h4>
                <ul className="mt-2 space-y-2 text-xs">
                  {userLogins.length === 0 ? (
                    <li className="text-[var(--muted)]">No login events recorded.</li>
                  ) : (
                    userLogins.map((ev) => (
                      <li
                        key={ev.id}
                        className="flex justify-between rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2"
                      >
                        <span className="font-medium capitalize">{ev.event_type}</span>
                        <span className="text-[var(--muted)]">
                          {new Date(ev.created_at).toLocaleString("en-IN")}
                        </span>
                      </li>
                    ))
                  )}
                </ul>
              </div>

              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                  Booking History ({userBookings.length})
                </h4>
                <ul className="mt-2 space-y-2 text-xs">
                  {userBookings.length === 0 ? (
                    <li className="text-[var(--muted)]">No bookings linked.</li>
                  ) : (
                    userBookings.map((b) => (
                      <li
                        key={b.id}
                        className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2"
                      >
                        <div className="flex justify-between font-medium">
                          <span>{b.booking_number}</span>
                          <span>{b.status}</span>
                        </div>
                        <p className="mt-0.5 text-[var(--muted)]">
                          {b.service_name} ({b.tv_brand})
                        </p>
                      </li>
                    ))
                  )}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(toggleTarget)}
        title={
          toggleTarget?.is_disabled ? "Enable Account?" : "Disable Account?"
        }
        description={
          toggleTarget?.is_disabled
            ? `Allow ${toggleTarget.full_name} to sign in again.`
            : `Prevent ${toggleTarget?.full_name} from signing in and revoke active sessions.`
        }
        confirmLabel={toggleTarget?.is_disabled ? "Enable" : "Disable"}
        destructive={!toggleTarget?.is_disabled}
        loading={updating}
        onConfirm={confirmToggleDisable}
        onCancel={() => setToggleTarget(null)}
      />
    </div>
  );
}
