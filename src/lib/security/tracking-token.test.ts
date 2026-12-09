import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import {
  createBookingTrackToken,
  verifyBookingTrackToken,
} from "./tracking-token.ts";

const ORIGINAL_SECRET = process.env.BOOKING_TRACK_SECRET;
const ORIGINAL_NODE_ENV = process.env.NODE_ENV;

function setNodeEnv(value: string | undefined) {
  (process.env as Record<string, string | undefined>).NODE_ENV = value;
}

afterEach(() => {
  if (ORIGINAL_SECRET === undefined) {
    delete process.env.BOOKING_TRACK_SECRET;
  } else {
    process.env.BOOKING_TRACK_SECRET = ORIGINAL_SECRET;
  }
  setNodeEnv(ORIGINAL_NODE_ENV);
});

describe("tracking-token", () => {
  it("verifies a freshly generated token when BOOKING_TRACK_SECRET is configured", () => {
    setNodeEnv("production");
    process.env.BOOKING_TRACK_SECRET = "a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4";

    const token = createBookingTrackToken("JE-2026-001");
    assert.equal(verifyBookingTrackToken(token), "JE-2026-001");
  });

  it("rejects a tampered signature", () => {
    setNodeEnv("production");
    process.env.BOOKING_TRACK_SECRET = "a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4";

    const token = createBookingTrackToken("JE-2026-001");
    const [bookingNumber, exp, sig] = token.split(".");
    const tamperedSig = `${sig[0] === "0" ? "1" : "0"}${sig.slice(1)}`;
    assert.equal(
      verifyBookingTrackToken(`${bookingNumber}.${exp}.${tamperedSig}`),
      null
    );
  });

  it("rejects a tampered booking ID", () => {
    setNodeEnv("production");
    process.env.BOOKING_TRACK_SECRET = "a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4";

    const token = createBookingTrackToken("JE-2026-001");
    const [, exp, sig] = token.split(".");
    assert.equal(verifyBookingTrackToken(`JE-2026-002.${exp}.${sig}`), null);
  });

  it("rejects an expired token", () => {
    setNodeEnv("production");
    process.env.BOOKING_TRACK_SECRET = "a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4";

    const expiredToken = createBookingTrackToken("JE-2026-001", -10);
    assert.equal(verifyBookingTrackToken(expiredToken), null);
  });

  it("fails with an explicit Not configured error in production when secret is missing or short", () => {
    setNodeEnv("production");
    delete process.env.BOOKING_TRACK_SECRET;

    assert.throws(
      () => createBookingTrackToken("JE-2026-001"),
      /Not configured/i
    );
    assert.equal(verifyBookingTrackToken("JE-2026-001.1999999999.000000000000000000000000"), null);

    process.env.BOOKING_TRACK_SECRET = "too-short";
    assert.throws(
      () => createBookingTrackToken("JE-2026-001"),
      /Not configured/i
    );
  });

  it("uses fixed dev-only fallback in development when secret is missing", () => {
    setNodeEnv("development");
    delete process.env.BOOKING_TRACK_SECRET;

    const token = createBookingTrackToken("JE-2026-042");
    assert.equal(verifyBookingTrackToken(token), "JE-2026-042");
  });
});
