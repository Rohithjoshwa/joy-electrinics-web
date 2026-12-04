"use client";

import React, { useEffect, useState } from "react";
import { ArrowUp, MessageCircle, Phone } from "lucide-react";
import { buildTelHref, buildWhatsAppHref } from "@/lib/data/business-defaults";

interface FloatingActionsProps {
  primaryPhone: string;
  whatsappNumber: string;
}

export function FloatingActions({
  primaryPhone,
  whatsappNumber,
}: FloatingActionsProps) {
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setShowTop(window.scrollY > 420);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-2.5 sm:bottom-6 sm:right-6">
      {showTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label="Back to top"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface-elevated)] text-[var(--text)] shadow-md backdrop-blur-md transition hover:scale-105"
        >
          <ArrowUp className="h-4 w-4" aria-hidden="true" />
        </button>
      )}

      {/* Mobile-only floating call button */}
      <a
        href={buildTelHref(primaryPhone)}
        aria-label={`Call JOY ELECTRONICS at ${primaryPhone}`}
        className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--accent)] text-white shadow-lg transition hover:scale-105 md:hidden"
      >
        <Phone className="h-5 w-5" aria-hidden="true" />
      </a>

      {/* Floating WhatsApp button */}
      <a
        href={buildWhatsAppHref(
          whatsappNumber,
          "Hello JOY ELECTRONICS, I would like assistance with a TV or audio service."
        )}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        className="flex h-12 items-center gap-2 rounded-full bg-[#128C7E] px-4 text-sm font-medium text-white shadow-lg transition hover:scale-[1.03] hover:bg-[#0f7a6e]"
      >
        <MessageCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
        <span className="hidden sm:inline">WhatsApp</span>
      </a>
    </div>
  );
}
