export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  return Boolean(url && anonKey && url.startsWith("http"));
}

export function isSupabaseAdminConfigured(): boolean {
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  return isSupabaseConfigured() && Boolean(serviceKey);
}

export function getSmsConfigStatus(): {
  configured: boolean;
  provider: "msg91" | "twilio";
  missing: string[];
} {
  const providerRaw = (process.env.SMS_PROVIDER || "msg91").toLowerCase();
  const provider = providerRaw === "twilio" ? "twilio" : "msg91";
  const missing: string[] = [];

  if (provider === "msg91") {
    if (!process.env.SMS_API_KEY?.trim()) missing.push("SMS_API_KEY");
    if (!process.env.SMS_SENDER_ID?.trim()) missing.push("SMS_SENDER_ID");
    if (!process.env.SMS_TEMPLATE_ID?.trim()) missing.push("SMS_TEMPLATE_ID");
  } else {
    if (!process.env.TWILIO_ACCOUNT_SID?.trim()) missing.push("TWILIO_ACCOUNT_SID");
    if (!process.env.TWILIO_AUTH_TOKEN?.trim()) missing.push("TWILIO_AUTH_TOKEN");
    if (!process.env.TWILIO_FROM_NUMBER?.trim()) missing.push("TWILIO_FROM_NUMBER");
  }

  return {
    configured: missing.length === 0,
    provider,
    missing,
  };
}
