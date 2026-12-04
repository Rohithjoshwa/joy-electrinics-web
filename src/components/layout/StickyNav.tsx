"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Shield, User, X } from "lucide-react";
import { JoyLogo } from "./Logo";

interface StickyNavProps {
  businessName: string;
  userEmail?: string | null;
  isAdmin?: boolean;
}

const NAV_LINKS = [
  { href: "/services", label: "Services" },
  { href: "/products", label: "Products" },
  { href: "/about", label: "About" },
  { href: "/reviews", label: "Reviews" },
  { href: "/contact", label: "Contact" },
];

export function StickyNav({
  businessName,
  userEmail,
  isAdmin = false,
}: StickyNavProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="apple-nav-blur sticky top-0 z-40 border-b border-[var(--border)]">
      <nav
        aria-label="Primary navigation"
        className="mx-auto flex h-12 max-w-[1040px] items-center justify-between px-4 sm:px-6"
      >
        <Link
          href="/"
          className="flex items-center gap-2 text-sm font-semibold tracking-tight text-[var(--text)]"
          onClick={() => setMobileOpen(false)}
        >
          <JoyLogo className="h-5 w-5 text-[var(--text)]" />
          <span className="whitespace-nowrap">{businessName}</span>
        </Link>

        {/* Desktop Links */}
        <div className="hidden items-center gap-6 md:flex">
          {NAV_LINKS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`text-xs font-normal tracking-tight transition-colors ${
                  active
                    ? "font-medium text-[var(--text)]"
                    : "text-[var(--muted)] hover:text-[var(--text)]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-3 md:flex">
          {isAdmin && (
            <Link
              href="/admin"
              className="inline-flex items-center gap-1 text-xs font-medium text-[var(--link)] hover:underline"
            >
              <Shield className="h-3.5 w-3.5" aria-hidden="true" />
              Admin
            </Link>
          )}
          {userEmail ? (
            <Link
              href="/my-bookings"
              className="inline-flex items-center gap-1 text-xs text-[var(--muted)] hover:text-[var(--text)]"
              title={userEmail}
            >
              <User className="h-3.5 w-3.5" aria-hidden="true" />
              Account
            </Link>
          ) : (
            <Link
              href="/login"
              className="text-xs text-[var(--muted)] hover:text-[var(--text)]"
            >
              Sign in
            </Link>
          )}
          <Link
            href="/book-service"
            className="apple-pill-btn px-3.5 py-1.5 text-xs"
          >
            Book a service
          </Link>
        </div>

        {/* Mobile Actions */}
        <div className="flex items-center gap-2 md:hidden">
          <Link
            href="/book-service"
            className="apple-pill-btn px-3 py-1 text-xs"
          >
            Book a service
          </Link>
          <button
            type="button"
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--text)] hover:bg-[var(--surface)]"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </nav>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          id="mobile-nav-drawer"
          className="border-t border-[var(--border)] bg-[var(--bg)] px-6 py-4 md:hidden"
        >
          <div className="flex flex-col gap-3">
            {NAV_LINKS.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`py-1.5 text-base ${
                    active ? "font-semibold text-[var(--text)]" : "text-[var(--muted)]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <hr className="my-1 border-[var(--border)]" />
            {userEmail ? (
              <>
                <Link
                  href="/my-bookings"
                  onClick={() => setMobileOpen(false)}
                  className="py-1.5 text-base text-[var(--text)]"
                >
                  My Bookings
                </Link>
                <Link
                  href="/profile"
                  onClick={() => setMobileOpen(false)}
                  className="py-1.5 text-base text-[var(--text)]"
                >
                  Profile
                </Link>
                {isAdmin && (
                  <Link
                    href="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="py-1.5 text-base font-medium text-[var(--link)]"
                  >
                    Admin Dashboard
                  </Link>
                )}
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="py-1.5 text-base text-[var(--text)]"
                >
                  Sign in
                </Link>
                <Link
                  href="/signup"
                  onClick={() => setMobileOpen(false)}
                  className="py-1.5 text-base text-[var(--link)]"
                >
                  Create account
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
