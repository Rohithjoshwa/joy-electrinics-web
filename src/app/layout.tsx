import type { Metadata, Viewport } from "next";
import "./globals.css";
import { FloatingActions } from "@/components/layout/FloatingActions";
import { Footer } from "@/components/layout/Footer";
import { ServiceWorkerRegister } from "@/components/layout/ServiceWorkerRegister";
import { StickyNav } from "@/components/layout/StickyNav";
import { ToastProvider } from "@/components/ui/ToastProvider";
import { getPublicSiteData } from "@/lib/data/public-queries";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
  "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "JOY ELECTRONICS | TV Repair, Electronics Sales & Audio Systems",
    template: "%s | JOY ELECTRONICS",
  },
  description:
    "JOY ELECTRONICS provides TV repair, television sales, audio systems, speaker servicing and electronics support. Contact our technician to book a service.",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: "/icons/icon.svg",
    apple: "/icons/icon.svg",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: siteUrl,
    siteName: "JOY ELECTRONICS",
    title: "JOY ELECTRONICS | TV Repair, Electronics Sales & Audio Systems",
    description:
      "JOY ELECTRONICS provides TV repair, television sales, audio systems, speaker servicing and electronics support. Contact our technician to book a service.",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
  ],
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { settings } = await getPublicSiteData();

  let userEmail: string | null = null;
  let isAdmin = false;

  const supabase = await createServerSupabaseClient();
  if (supabase) {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        userEmail = user.email ?? null;
        const { data: profile } = await supabase
          .from("profiles")
          .select("role, is_disabled")
          .eq("id", user.id)
          .maybeSingle();
        isAdmin = Boolean(profile && !profile.is_disabled && profile.role === "admin");
      }
    } catch {
      // Ignore auth lookup failures on initial setup
    }
  }

  // Real LocalBusiness JSON-LD (hours & aggregateRating omitted until real data exists)
  const localBusinessJsonLd = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: settings.business_name,
    description: settings.description,
    url: siteUrl,
    telephone: [`+91${settings.primary_phone}`, `+91${settings.secondary_phone}`],
    address: {
      "@type": "PostalAddress",
      streetAddress: "Zamin Uthukuli",
      addressLocality: "Pollachi",
      postalCode: "642004",
      addressRegion: "Tamil Nadu",
      addressCountry: "IN",
    },
    hasMap: settings.maps_url,
  };

  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-2 focus:z-50 focus:rounded-full focus:bg-[var(--accent)] focus:px-4 focus:py-2 focus:text-sm focus:text-white"
        >
          Skip to main content
        </a>

        <ToastProvider>
          <StickyNav
            businessName={settings.business_name}
            userEmail={userEmail}
            isAdmin={isAdmin}
          />
          <main id="main-content" className="flex-1">
            {children}
          </main>
          <Footer settings={settings} />
          <FloatingActions
            primaryPhone={settings.primary_phone}
            whatsappNumber={settings.whatsapp_number}
          />
          <ServiceWorkerRegister />
        </ToastProvider>

        <script
          type="application/ld+json"
          // Escaped '<' prevents script-tag injection
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(localBusinessJsonLd).replace(/</g, "\\u003c"),
          }}
        />
      </body>
    </html>
  );
}
