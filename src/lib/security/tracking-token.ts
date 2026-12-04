import crypto from "crypto";

function getSecret(): string {
  return (
    process.env.BOOKING_TRACK_SECRET?.trim() ||
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    "joy-electronics-dev-track-fallback-change-in-prod"
  );
}

export function createBookingTrackToken(bookingNumber: string): string {
  const sig = crypto
    .createHmac("sha256", getSecret())
    .update(bookingNumber)
    .digest("hex")
    .slice(0, 24);
  return `${bookingNumber}.${sig}`;
}

export function verifyBookingTrackToken(token: string): string | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [bookingNumber, sig] = parts;
  if (!/^JE-\d{4}-\d{3,}$/.test(bookingNumber) || !/^[a-f0-9]{24}$/.test(sig)) {
    return null;
  }

  const expected = crypto
    .createHmac("sha256", getSecret())
    .update(bookingNumber)
    .digest("hex")
    .slice(0, 24);

  try {
    const a = Buffer.from(sig, "utf8");
    const b = Buffer.from(expected, "utf8");
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return null;
    }
    return bookingNumber;
  } catch {
    return null;
  }
}
