import { createHmac, timingSafeEqual } from "node:crypto";
import { QR_EXPIRY_OPTIONS, type QRExpiry } from "./qr-content";

const DEVELOPMENT_SECRET = "barcoda-development-secret";

export type ExpiryVerification =
  | { ok: true; target: string; expiresAt: number }
  | { ok: false; reason: "expired" | "invalid" };

export const isHttpUrl = (value: string): boolean => {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
};

export const getExpirySecret = (): string => {
  const secret = process.env.QR_EXPIRY_SECRET;
  if (secret) return secret;
  if (process.env.NODE_ENV === "production") {
    throw new Error("QR_EXPIRY_SECRET is required in production");
  }
  return DEVELOPMENT_SECRET;
};

export const resolveExpiry = (
  expiry: QRExpiry,
  now = Date.now()
): number | null => {
  const option = QR_EXPIRY_OPTIONS.find((item) => item.value === expiry);
  if (!option || option.milliseconds === null) return null;
  return now + option.milliseconds;
};

const sign = (payload: string, secret: string): string =>
  createHmac("sha256", secret).update(payload).digest("base64url");

export const createExpiryToken = (
  target: string,
  expiresAt: number,
  secret: string
): string => {
  const payload = Buffer.from(
    JSON.stringify({ u: target, e: expiresAt })
  ).toString("base64url");
  return `${payload}.${sign(payload, secret)}`;
};

export const verifyExpiryToken = (
  token: string,
  secret: string,
  now = Date.now()
): ExpiryVerification => {
  const separator = token.indexOf(".");
  if (separator <= 0) return { ok: false, reason: "invalid" };

  const payload = token.slice(0, separator);
  const signature = token.slice(separator + 1);
  const expected = sign(payload, secret);

  let provided: Buffer;
  let expectedBuffer: Buffer;
  try {
    provided = Buffer.from(signature, "base64url");
    expectedBuffer = Buffer.from(expected, "base64url");
  } catch {
    return { ok: false, reason: "invalid" };
  }

  if (
    provided.length !== expectedBuffer.length ||
    !timingSafeEqual(provided, expectedBuffer)
  ) {
    return { ok: false, reason: "invalid" };
  }

  let data: unknown;
  try {
    data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
  } catch {
    return { ok: false, reason: "invalid" };
  }

  if (!data || typeof data !== "object") {
    return { ok: false, reason: "invalid" };
  }

  const { u: target, e: expiresAt } = data as {
    u?: unknown;
    e?: unknown;
  };
  if (
    typeof target !== "string" ||
    !isHttpUrl(target) ||
    typeof expiresAt !== "number" ||
    !Number.isFinite(expiresAt)
  ) {
    return { ok: false, reason: "invalid" };
  }

  if (expiresAt <= now) return { ok: false, reason: "expired" };
  return { ok: true, target, expiresAt };
};
