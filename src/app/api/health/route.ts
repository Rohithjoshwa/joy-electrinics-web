import { NextResponse } from "next/server";
import {
  getSmsConfigStatus,
  isSupabaseAdminConfigured,
  isSupabaseConfigured,
} from "@/lib/supabase/config";

export async function GET() {
  const sms = getSmsConfigStatus();
  return NextResponse.json({
    ok: true,
    supabaseConfigured: isSupabaseConfigured(),
    supabaseAdminConfigured: isSupabaseAdminConfigured(),
    smsConfigured: sms.configured,
    smsProvider: sms.provider,
  });
}
