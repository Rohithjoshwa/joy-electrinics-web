"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Tv, Volume2, Wrench } from "lucide-react";

export function SignalStage() {
  const prefersReduced = useReducedMotion();

  return (
    <div className="relative overflow-hidden rounded-[28px] border border-black/10 bg-[#000000] px-6 py-12 text-[#f5f5f7] shadow-2xl dark:border-white/15 sm:px-12 sm:py-16">
      {/* Subtle radial glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(0,113,227,0.22),transparent_68%)]"
      />

      <div className="relative z-10 mx-auto max-w-3xl text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1 text-xs font-medium text-[#a1a1a6]">
          <span className="h-2 w-2 rounded-full bg-[#2997ff]" />
          LED · LCD · Smart TV · Audio Systems
        </div>

        {/* Animated TV Signal-Line */}
        <div className="my-8 flex items-center justify-center sm:my-10">
          <svg
            viewBox="0 0 800 140"
            className="h-24 w-full max-w-[740px] sm:h-32"
            role="img"
            aria-label="Animated precision television signal waveform"
          >
            <defs>
              <linearGradient id="tvSignalGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="rgba(41,151,255,0)" />
                <stop offset="20%" stopColor="#2997ff" />
                <stop offset="50%" stopColor="#64d2ff" />
                <stop offset="80%" stopColor="#2997ff" />
                <stop offset="100%" stopColor="rgba(41,151,255,0)" />
              </linearGradient>
            </defs>

            {/* Baseline guide */}
            <line
              x1="0"
              y1="70"
              x2="800"
              y2="70"
              stroke="rgba(255,255,255,0.12)"
              strokeWidth="1"
            />

            {/* Main signal waveform */}
            <motion.path
              d="M 0 70 L 170 70 L 200 70 L 220 42 L 240 98 L 265 20 L 292 118 L 320 34 L 348 104 L 372 48 L 395 88 L 418 58 L 442 78 L 465 70 L 800 70"
              fill="none"
              stroke="url(#tvSignalGrad)"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={prefersReduced ? { pathLength: 1, opacity: 1 } : { pathLength: 0.25, pathOffset: 0 }}
              animate={
                prefersReduced
                  ? { pathLength: 1, opacity: 1 }
                  : { pathLength: [0.35, 0.75, 0.35], pathOffset: [0, 0.25, 0] }
              }
              transition={
                prefersReduced
                  ? undefined
                  : { duration: 4.2, repeat: Infinity, ease: "easeInOut" }
              }
            />

            {/* Secondary crisp pulse */}
            <motion.circle
              cx="400"
              cy="70"
              r="5"
              fill="#64d2ff"
              animate={
                prefersReduced
                  ? { opacity: 0.9, scale: 1 }
                  : { opacity: [0.4, 1, 0.4], scale: [0.9, 1.35, 0.9] }
              }
              transition={
                prefersReduced
                  ? { duration: 0 }
                  : { duration: 2.4, repeat: Infinity, ease: "easeInOut" }
              }
            />
          </svg>
        </div>

        <div className="grid gap-3 text-left sm:grid-cols-3">
          <div className="rounded-[18px] border border-white/10 bg-white/[0.04] p-4">
            <Tv className="h-5 w-5 text-[#2997ff]" aria-hidden="true" />
            <p className="mt-2.5 text-sm font-semibold text-white">
              TV Sales & Repair
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[#a1a1a6]">
              LED, LCD and Smart TV diagnostics, display and power repairs.
            </p>
          </div>
          <div className="rounded-[18px] border border-white/10 bg-white/[0.04] p-4">
            <Volume2 className="h-5 w-5 text-[#2997ff]" aria-hidden="true" />
            <p className="mt-2.5 text-sm font-semibold text-white">
              Audio & Speakers
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[#a1a1a6]">
              Audio system and speaker sales, amplifier checks and servicing.
            </p>
          </div>
          <div className="rounded-[18px] border border-white/10 bg-white/[0.04] p-4">
            <Wrench className="h-5 w-5 text-[#2997ff]" aria-hidden="true" />
            <p className="mt-2.5 text-sm font-semibold text-white">
              Installation & Support
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[#a1a1a6]">
              Wall-mount installation, home service visits and general electronics support.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
