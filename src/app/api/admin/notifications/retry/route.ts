import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { assertSameOrigin } from "@/lib/security/csrf";
import { retrySmsNotificationLog } from "@/lib/sms";
import { requireAdminApi } from "@/lib/supabase/require-admin";

const retrySchema = z.object({ logId: z.string().uuid() });

export async function POST(request: NextRequest) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: "Invalid origin." }, { status: 403 });
  }
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const parsed = retrySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Valid logId is required." }, { status: 400 });
  }

  const result = await retrySmsNotificationLog(parsed.data.logId);
  return NextResponse.json(result, { status: result.ok ? 200 : 502 });
}
