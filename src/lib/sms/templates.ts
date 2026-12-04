export interface BookingSmsPayload {
  bookingNumber: string;
  customerName: string;
  phone: string;
  service: string;
  brand: string;
  address: string;
  issue: string;
  date: string;
  slot: string;
}

export function formatAdminBookingSms(p: BookingSmsPayload): string {
  return [
    "NEW SERVICE BOOKING - JOY ELECTRONICS",
    `Booking ID: ${p.bookingNumber}`,
    `Customer: ${p.customerName}`,
    `Phone: ${p.phone}`,
    `Service: ${p.service}`,
    `TV Brand: ${p.brand}`,
    `Address: ${p.address || "Shop Visit (Zamin Uthukuli, Pollachi)"}`,
    `Problem: ${p.issue}`,
    `Preferred Date: ${p.date || "Flexible"}`,
    `Time: ${p.slot || "Any available slot"}`,
    "Please contact the customer.",
  ].join("\n");
}

export function formatCustomerConfirmationSms(p: BookingSmsPayload): string {
  return `JOY ELECTRONICS: Your service booking ${p.bookingNumber} for ${p.service} (${p.brand}) is received. Our technician will contact you shortly. Call 9994790449 for urgent help.`;
}
