import type { SmsSendResult } from "./msg91";

export async function sendViaTwilio(params: {
  recipientTenDigit: string;
  messageBody: string;
}): Promise<SmsSendResult> {
  const sid = process.env.TWILIO_ACCOUNT_SID?.trim();
  const token = process.env.TWILIO_AUTH_TOKEN?.trim();
  const from = process.env.TWILIO_FROM_NUMBER?.trim();

  if (!sid || !token || !from) {
    return {
      ok: false,
      status: "not_configured",
      provider: "twilio",
      providerResponse: null,
      errorMessage:
        "Twilio credentials missing (TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, or TWILIO_FROM_NUMBER).",
    };
  }

  const to = `+91${params.recipientTenDigit.replace(/\D/g, "").slice(-10)}`;
  const body = new URLSearchParams({
    To: to,
    From: from,
    Body: params.messageBody,
  });

  try {
    const auth = Buffer.from(`${sid}:${token}`).toString("base64");
    const res = await fetch(
      `https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(sid)}/Messages.json`,
      {
        method: "POST",
        headers: {
          Authorization: `Basic ${auth}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: body.toString(),
        cache: "no-store",
      }
    );

    const json = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    if (!res.ok || !json.sid) {
      return {
        ok: false,
        status: "failed",
        provider: "twilio",
        providerResponse: json,
        errorMessage: String(json.message || `Twilio HTTP ${res.status}`),
      };
    }

    return {
      ok: true,
      status: "sent",
      provider: "twilio",
      providerResponse: json,
      errorMessage: null,
    };
  } catch (err) {
    return {
      ok: false,
      status: "failed",
      provider: "twilio",
      providerResponse: null,
      errorMessage: err instanceof Error ? err.message : "Twilio network error",
    };
  }
}
