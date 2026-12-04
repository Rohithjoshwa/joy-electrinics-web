import type { BookingSmsPayload } from "./templates";

export interface SmsSendResult {
  ok: boolean;
  status: "sent" | "failed" | "not_configured";
  provider: "msg91" | "twilio";
  providerResponse: Record<string, unknown> | null;
  errorMessage: string | null;
}

export async function sendViaMsg91(params: {
  recipientTenDigit: string;
  templateId: string;
  payload: BookingSmsPayload;
}): Promise<SmsSendResult> {
  const apiKey = process.env.SMS_API_KEY?.trim();
  const senderId = process.env.SMS_SENDER_ID?.trim();

  if (!apiKey || !senderId || !params.templateId) {
    return {
      ok: false,
      status: "not_configured",
      provider: "msg91",
      providerResponse: null,
      errorMessage:
        "MSG91 credentials missing (SMS_API_KEY, SMS_SENDER_ID, or SMS_TEMPLATE_ID).",
    };
  }

  const mobileWithCountry = `91${params.recipientTenDigit.replace(/\D/g, "").slice(-10)}`;

  try {
    const res = await fetch("https://control.msg91.com/api/v5/flow/", {
      method: "POST",
      headers: {
        authkey: apiKey,
        "Content-Type": "application/json",
        accept: "application/json",
      },
      body: JSON.stringify({
        template_id: params.templateId,
        sender: senderId,
        short_url: "0",
        recipients: [
          {
            mobiles: mobileWithCountry,
            booking_id: params.payload.bookingNumber,
            customer: params.payload.customerName,
            phone: params.payload.phone,
            service: params.payload.service,
            brand: params.payload.brand,
            address: params.payload.address || "Shop Visit",
            problem: params.payload.issue,
            date: params.payload.date || "Flexible",
            slot: params.payload.slot || "Any slot",
          },
        ],
      }),
      cache: "no-store",
    });

    const json = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    const confirmed = res.ok && String(json.type || "").toLowerCase() === "success";

    if (!confirmed) {
      return {
        ok: false,
        status: "failed",
        provider: "msg91",
        providerResponse: json,
        errorMessage:
          String(json.message || `MSG91 responded with HTTP ${res.status}`),
      };
    }

    return {
      ok: true,
      status: "sent",
      provider: "msg91",
      providerResponse: json,
      errorMessage: null,
    };
  } catch (err) {
    return {
      ok: false,
      status: "failed",
      provider: "msg91",
      providerResponse: null,
      errorMessage: err instanceof Error ? err.message : "MSG91 network error",
    };
  }
}
