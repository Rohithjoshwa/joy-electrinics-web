import type { ExpertProfile, ProductCategory, ServiceItem, SiteSettings } from "@/types/database";

export const PRODUCT_CATEGORIES: ProductCategory[] = [
  "Televisions",
  "Smart TVs",
  "Speakers",
  "Home Theatre Systems",
  "Audio Systems",
  "Accessories",
];

export const BOOKING_STATUSES = [
  "Pending",
  "Confirmed",
  "Technician Assigned",
  "In Progress",
  "Completed",
  "Cancelled",
] as const;

export const TIME_SLOTS = [
  "Morning (9:30 AM - 12:30 PM)",
  "Afternoon (12:30 PM - 3:30 PM)",
  "Evening (3:30 PM - 7:00 PM)",
] as const;

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  id: 1,
  business_name: "JOY ELECTRONICS",
  tagline: "Your Trusted Partner for TV Sales, Repair & Audio Solutions",
  description:
    "TV sales; TV repair (LED, LCD, Smart TV); home electronics repair; audio system and speaker sales and servicing; installation; general electronics support",
  primary_phone: "9994790449",
  secondary_phone: "9488517449",
  whatsapp_number: "9994790449",
  notify_number: "9994790449",
  address: "Zamin Uthukuli, Pollachi - 642004",
  maps_url:
    "https://www.google.com/maps/search/?api=1&query=Zamin+Uthukuli%2C+Pollachi+-+642004",
  // Empty by requirement: do not invent opening hours
  opening_hours: [],
  social_links: {},
  logo_url: null,
  product_categories: PRODUCT_CATEGORIES,
};

export const DEFAULT_EXPERT_PROFILE: ExpertProfile = {
  id: 1,
  name: "S. Andrew Ravikumar",
  years_experience: "15+ years",
  role_title: "Founder and Owner of JOY ELECTRONICS",
  bio: "Visit the store in Zamin Uthukuli, Pollachi - 642004.",
  experience_items: [
    "15+ years of experience",
    "Founder and Owner of JOY ELECTRONICS",
    "Technician at Shanthi School, Pollachi",
    "Visit the store in Zamin Uthukuli, Pollachi - 642004",
  ],
  photo_url: null,
};

export const DEFAULT_SERVICES: ServiceItem[] = [
  {
    id: "default-led-tv-repair",
    slug: "led-tv-repair",
    name: "LED TV Repair",
    icon_name: "Tv",
    image_url: null,
    description:
      "Component-level LED TV diagnostics, backlight replacement, motherboard service and panel troubleshooting.",
    sort_order: 1,
    is_active: true,
  },
  {
    id: "default-lcd-tv-repair",
    slug: "lcd-tv-repair",
    name: "LCD TV Repair",
    icon_name: "Monitor",
    image_url: null,
    description:
      "Reliable LCD TV repair including inverter board, T-Con, power supply and display restoration.",
    sort_order: 2,
    is_active: true,
  },
  {
    id: "default-smart-tv-troubleshooting",
    slug: "smart-tv-troubleshooting",
    name: "Smart TV Troubleshooting",
    icon_name: "Wifi",
    image_url: null,
    description:
      "Software updates, Wi-Fi connectivity fixes, OS boot issues, HDMI/port repairs and smart app support.",
    sort_order: 3,
    is_active: true,
  },
  {
    id: "default-tv-display-problems",
    slug: "tv-display-problems",
    name: "TV Display Problems",
    icon_name: "Sliders",
    image_url: null,
    description:
      "Diagnosis and repair for no-display, dim screen, vertical lines, flickering or color distortion issues.",
    sort_order: 4,
    is_active: true,
  },
  {
    id: "default-tv-power-issues",
    slug: "tv-power-issues",
    name: "TV Power Issues",
    icon_name: "Zap",
    image_url: null,
    description:
      "Repairing standby blinking, sudden shutdowns, power board faults and voltage surge damage.",
    sort_order: 5,
    is_active: true,
  },
  {
    id: "default-tv-installation",
    slug: "tv-installation",
    name: "TV Installation",
    icon_name: "Wrench",
    image_url: null,
    description:
      "Precision wall-mounting, bracket alignment, cable routing and initial setup for TVs at home or office.",
    sort_order: 6,
    is_active: true,
  },
  {
    id: "default-audio-system-repair",
    slug: "audio-system-repair",
    name: "Audio System Repair",
    icon_name: "Music",
    image_url: null,
    description:
      "Amplifier, receiver and home theatre audio diagnostics, distortion fixes and circuit servicing.",
    sort_order: 7,
    is_active: true,
  },
  {
    id: "default-speaker-repair",
    slug: "speaker-repair",
    name: "Speaker Repair",
    icon_name: "Speaker",
    image_url: null,
    description:
      "Speaker cone, voice coil, crossover and terminal repairs for crisp, balanced sound output.",
    sort_order: 8,
    is_active: true,
  },
  {
    id: "default-home-electronics-repair",
    slug: "home-electronics-repair",
    name: "Home Electronics Repair",
    icon_name: "Cpu",
    image_url: null,
    description:
      "Dependable servicing and fault finding for everyday household electronic appliances and accessories.",
    sort_order: 9,
    is_active: true,
  },
  {
    id: "default-general-electronics-troubleshooting",
    slug: "general-electronics-troubleshooting",
    name: "General Electronics Troubleshooting",
    icon_name: "ShieldCheck",
    image_url: null,
    description:
      "Hands-on testing, fault isolation and practical technical guidance for electronic devices.",
    sort_order: 10,
    is_active: true,
  },
];

export function normalizeIndianPhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith("0")) {
    return digits.slice(1);
  }
  return digits;
}

export function buildTelHref(phone: string): string {
  const clean = normalizeIndianPhone(phone);
  return `tel:+91${clean}`;
}

export function buildWhatsAppHref(phone: string, message?: string): string {
  const clean = normalizeIndianPhone(phone);
  const base = `https://wa.me/91${clean}`;
  if (!message) return base;
  return `${base}?text=${encodeURIComponent(message)}`;
}

export function buildGoogleMapsUrl(address: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
}
