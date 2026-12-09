import crypto from "crypto";

const DEFAULT_TTL_SECONDS = 30 * 24 * 60 * 60; // 30 days
const MIN_SECRET_LENGTH = 32;
const DEV_ONLY_SECRET = "joy-electronics-dev-only-tracking-secret-32chars";

let hasWarnedDevFallback = false;

function getSecret(): string {
  const configured = process.env.BOOKING_TRACK_SECRET?.trim() || "";
  if (configured.length >= MIN_SECRET_LENGTH) {
    return configured;
  }

  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "Not configured: BOOKING_TRACK_SECRET (min 32 characters) is required in production."
    );
  }

  if (!hasWarnedDevFallback) {
    hasWarnedDevFallback = true;
    console.warn(
      "[tracking-token] BOOKING_TRACK_SECRET is missing or shorter than 32 chars; using fixed dev-only secret."
    );
  }

  return DEV_ONLY_SECRET;
}

export function createBookingTrackToken(
  bookingNumber: string,
  ttlSeconds: number = DEFAULT_TTL_SECONDS
): string {
  const secret = getSecret();
  const exp = Math.floor(Date.now() / 1000) + ttlSeconds;
  const payload = `${bookingNumber}.${exp}`;
  const sig = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("hex")
    .slice(0, 24);
  return `${payload}.${sig}`;
}

export function verifyBookingTrackToken(token: string): string | null {
  let secret: string;
  try {
    secret = getSecret();
  } catch {
    return null;
  }

  const parts = token.split(".");
  if (parts.length !== 3) return null;

  const [bookingNumber, expStr, sig] = parts;
  if (
    !/^JE-\d{4}-\d{3,}$/.test(bookingNumber) ||
    !/^\d+$/.test(expStr) ||
    !/^[a-f0-9]{24}$/.test(sig)
  ) {
    return null;
  }

  const exp = Number(expStr);
  const now = Math.floor(Date.now() / 1000);
  if (!Number.isFinite(exp) || exp < now) {
    return null;
  }

  const expected = crypto
    .createHmac("sha256", secret)
    .update(`${bookingNumber}.${expStr}`)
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
