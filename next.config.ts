import path from "path";
import type { NextConfig } from "next";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
let supabaseHost = "";
try {
  if (supabaseUrl) {
    supabaseHost = new URL(supabaseUrl).host;
  }
} catch {
  // Ignore invalid URL at build time
}

const supabaseImgSources = ["https://*.supabase.co"];
const supabaseConnectSources = ["https://*.supabase.co", "wss://*.supabase.co"];
if (supabaseHost && !supabaseHost.endsWith(".supabase.co")) {
  supabaseImgSources.push(`https://${supabaseHost}`);
  supabaseConnectSources.push(`https://${supabaseHost}`, `wss://${supabaseHost}`);
}

const cspDirectives = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://vercel.live",
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: ${supabaseImgSources.join(" ")}`,
  "font-src 'self' data:",
  `connect-src 'self' ${supabaseConnectSources.join(" ")} https://vitals.vercel-insights.com`,
  "worker-src 'self'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");

const nextConfig: NextConfig = {
  outputFileTracingRoot: path.resolve(__dirname),
  poweredByHeader: false,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**.supabase.co",
        pathname: "/storage/v1/object/**",
      },
    ],
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "Content-Security-Policy", value: cspDirectives },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
