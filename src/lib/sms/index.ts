import { getSmsConfigStatus } from "@/lib/supabase/config";
import { createAdminClient } from "@/lib/supabase/admin";
import { sendViaMsg91, type SmsSendResult } from "./msg91";
import { sendViaTwilio } from "./twilio";
import {
  formatAdminBookingSms,
  formatCustomerConfirmationSms,
  type BookingSmsPayload,
} from "./templates";

export async function dispatchBookingSmsNotifications(params: {
  bookingId: string;
  notifyNumber: string;
  payload: BookingSmsPayload;
}): Promise<{ adminSms: SmsSendResult; customerSms: SmsSendResult | null }> {
  const { provider } = getSmsConfigStatus();
  const adminMessage = formatAdminBookingSms(params.payload);

  // Send to business notification number
  const adminSms =
    provider === "twilio"
      ? await sendViaTwilio({
          recipientTenDigit: params.notifyNumber,
          messageBody: adminMessage,
        })
      : await sendViaMsg91({
          recipientTenDigit: params.notifyNumber,
          templateId: process.env.SMS_TEMPLATE_ID?.trim() || "",
          payload: params.payload,
        });

  const adminClient = createAdminClient();
  if (adminClient) {
    await adminClient.from("notification_logs").insert({
      booking_id: params.bookingId,
      recipient: params.notifyNumber,
      channel: "sms",
      provider: adminSms.provider,
      message_body: adminMessage,
      status: adminSms.status,
      provider_response: adminSms.providerResponse,
      error_message: adminSms.errorMessage,
      attempt_count: 1,
    });
  }

  // Optional customer confirmation SMS if configured / DLT template present
  let customerSms: SmsSendResult | null = null;
  const customerTemplateId = process.env.SMS_CUSTOMER_TEMPLATE_ID?.trim();
  const shouldSendCustomerSms =
    provider === "twilio"
      ? Boolean(
          process.env.TWILIO_ACCOUNT_SID?.trim() &&
            process.env.TWILIO_AUTH_TOKEN?.trim() &&
            process.env.TWILIO_FROM_NUMBER?.trim()
        )
      : Boolean(
          process.env.SMS_API_KEY?.trim() &&
            process.env.SMS_SENDER_ID?.trim() &&
            customerTemplateId
        );

  if (shouldSendCustomerSms) {
    const customerMsg = formatCustomerConfirmationSms(params.payload);
    customerSms =
      provider === "twilio"
        ? await sendViaTwilio({
            recipientTenDigit: params.payload.phone,
            messageBody: customerMsg,
          })
        : await sendViaMsg91({
            recipientTenDigit: params.payload.phone,
            templateId: customerTemplateId || "",
            payload: params.payload,
          });

    if (adminClient) {
      await adminClient.from("notification_logs").insert({
        booking_id: params.bookingId,
        recipient: params.payload.phone,
        channel: "sms_customer",
        provider: customerSms.provider,
        message_body: customerMsg,
        status: customerSms.status,
        provider_response: customerSms.providerResponse,
        error_message: customerSms.errorMessage,
        attempt_count: 1,
      });
    }
  }

  return { adminSms, customerSms };
}

export async function retrySmsNotificationLog(logId: string): Promise<{
  ok: boolean;
  status: string;
  errorMessage: string | null;
}> {
  const adminClient = createAdminClient();
  if (!adminClient) {
    return {
      ok: false,
      status: "not_configured",
      errorMessage: "Supabase service role is not configured.",
    };
  }

  const { data: logRow, error: fetchError } = await adminClient
    .from("notification_logs")
    .select("*, service_bookings(*)")
    .eq("id", logId)
    .single();

  if (fetchError || !logRow) {
    return {
      ok: false,
      status: "failed",
      errorMessage: "Notification log record not found.",
    };
  }

  const booking = logRow.service_bookings as {
    booking_number: string;
    full_name: string;
    mobile: string;
    service_name: string;
    tv_brand: string;
    address: string | null;
    problem_description: string;
    preferred_date: string | null;
    time_slot: string | null;
  } | null;

  const { provider } = getSmsConfigStatus();
  const payload: BookingSmsPayload = booking
    ? {
        bookingNumber: booking.booking_number,
        customerName: booking.full_name,
        phone: booking.mobile,
        service: booking.service_name,
        brand: booking.tv_brand,
        address: booking.address || "Shop Visit",
        issue: booking.problem_description,
        date: booking.preferred_date || "Flexible",
        slot: booking.time_slot || "Any slot",
      }
    : {
        bookingNumber: "N/A",
        customerName: "Customer",
        phone: logRow.recipient,
        service: "Service",
        brand: "N/A",
        address: "N/A",
        issue: logRow.message_body,
        date: "N/A",
        slot: "N/A",
      };

  const templateId =
    logRow.channel === "sms_customer"
      ? process.env.SMS_CUSTOMER_TEMPLATE_ID?.trim() || ""
      : process.env.SMS_TEMPLATE_ID?.trim() || "";

  const result =
    provider === "twilio"
      ? await sendViaTwilio({
          recipientTenDigit: logRow.recipient,
          messageBody: logRow.message_body,
        })
      : await sendViaMsg91({
          recipientTenDigit: logRow.recipient,
          templateId,
          payload,
        });

  await adminClient
    .from("notification_logs")
    .update({
      provider: result.provider,
      status: result.status,
      provider_response: result.providerResponse,
      error_message: result.errorMessage,
      attempt_count: (logRow.attempt_count || 1) + 1,
    })
    .eq("id", logId);

  return {
    ok: result.ok,
    status: result.status,
    errorMessage: result.errorMessage,
  };
}
