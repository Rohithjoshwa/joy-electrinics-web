"use client";

import React, { useState } from "react";
import { CheckCheck, MailOpen, MessageCircle, Phone, Trash2 } from "lucide-react";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { useToast } from "@/components/ui/ToastProvider";
import { buildTelHref, buildWhatsAppHref } from "@/lib/data/business-defaults";
import type { ContactMessage } from "@/types/database";

export function MessagesManager({
  initialMessages,
}: {
  initialMessages: ContactMessage[];
}) {
  const { showToast } = useToast();
  const [messages, setMessages] = useState<ContactMessage[]>(initialMessages);
  const [deleteTarget, setDeleteTarget] = useState<ContactMessage | null>(null);

  async function toggleRead(msg: ContactMessage) {
    const res = await fetch(`/api/admin/messages/${msg.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_read: !msg.is_read }),
    });
    if (res.ok) {
      setMessages((prev) =>
        prev.map((m) => (m.id === msg.id ? { ...m, is_read: !m.is_read } : m))
      );
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    const res = await fetch(`/api/admin/messages/${deleteTarget.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setMessages((prev) => prev.filter((m) => m.id !== deleteTarget.id));
      showToast({ title: "Message deleted", type: "info" });
    }
    setDeleteTarget(null);
  }

  if (messages.length === 0) {
    return (
      <EmptyState
        title="No contact messages yet"
        description="Messages sent from /contact will appear here."
      />
    );
  }

  return (
    <div className="space-y-3">
      {messages.map((m) => (
        <div
          key={m.id}
          className={`rounded-[20px] border p-5 ${
            m.is_read
              ? "border-[var(--border)] bg-[var(--surface)]"
              : "border-[var(--accent)]/40 bg-[var(--surface)]"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-sm font-semibold text-[var(--text)]">
                {m.name}
              </span>
              <span className="ml-2 text-xs text-[var(--muted)]">
                {m.phone}
                {m.email ? ` · ${m.email}` : ""}
              </span>
              {!m.is_read && (
                <span className="ml-2 rounded-full bg-[var(--accent)] px-2 py-0.5 text-[10px] font-semibold text-white">
                  Unread
                </span>
              )}
            </div>
            <span className="text-xs text-[var(--muted)]">
              {new Date(m.created_at).toLocaleString("en-IN")}
            </span>
          </div>

          <p className="mt-3 text-sm text-[var(--text)]">{m.message}</p>

          <div className="mt-4 flex flex-wrap gap-2">
            <a
              href={buildTelHref(m.phone)}
              className="apple-pill-btn px-3.5 py-1.5 text-xs"
            >
              <Phone className="h-3.5 w-3.5" />
              Call
            </a>
            <a
              href={buildWhatsAppHref(
                m.phone,
                `Hello ${m.name}, thank you for contacting JOY ELECTRONICS.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#128C7E] px-3.5 py-1.5 text-xs font-medium text-white"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              WhatsApp Reply
            </a>
            <button
              type="button"
              onClick={() => toggleRead(m)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--bg)] px-3.5 py-1.5 text-xs font-medium"
            >
              {m.is_read ? (
                <>
                  <MailOpen className="h-3.5 w-3.5" />
                  Mark Unread
                </>
              ) : (
                <>
                  <CheckCheck className="h-3.5 w-3.5" />
                  Mark Read
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => setDeleteTarget(m)}
              className="inline-flex items-center gap-1 rounded-full border border-red-500/30 px-3 py-1.5 text-xs text-red-500"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete
            </button>
          </div>
        </div>
      ))}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Message?"
        description={`Delete message from ${deleteTarget?.name}?`}
        confirmLabel="Delete"
        destructive
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
