import { describe, expect, it } from "vitest";
import {
  createExpiryToken,
  isHttpUrl,
  resolveExpiry,
  verifyExpiryToken,
} from "@/lib/qr-expiry";

const secret = "test-secret";
const target = "https://example.com/page?utm=qr";
const now = 1_700_000_000_000;

describe("resolveExpiry", () => {
  it("resolves supported lifetimes", () => {
    expect(resolveExpiry("1h", now)).toBe(now + 60 * 60 * 1000);
    expect(resolveExpiry("1d", now)).toBe(now + 24 * 60 * 60 * 1000);
    expect(resolveExpiry("1w", now)).toBe(now + 7 * 24 * 60 * 60 * 1000);
    expect(resolveExpiry("1m", now)).toBe(now + 30 * 24 * 60 * 60 * 1000);
    expect(resolveExpiry("1y", now)).toBe(now + 365 * 24 * 60 * 60 * 1000);
  });

  it("returns null for no expiry", () => {
    expect(resolveExpiry("never", now)).toBeNull();
  });
});

describe("isHttpUrl", () => {
  it("accepts http and https URLs", () => {
    expect(isHttpUrl("https://example.com")).toBe(true);
    expect(isHttpUrl("http://example.com")).toBe(true);
  });

  it("rejects other protocols and invalid values", () => {
    expect(isHttpUrl("javascript:alert(1)")).toBe(false);
    expect(isHttpUrl("mailto:test@example.com")).toBe(false);
    expect(isHttpUrl("not a url")).toBe(false);
  });
});

describe("expiry tokens", () => {
  it("round-trips a signed token", () => {
    const expiresAt = now + 60_000;
    const token = createExpiryToken(target, expiresAt, secret);
    const result = verifyExpiryToken(token, secret, now);

    expect(result).toEqual({ ok: true, target, expiresAt });
  });

  it("rejects an expired token", () => {
    const token = createExpiryToken(target, now - 1, secret);
    const result = verifyExpiryToken(token, secret, now);

    expect(result).toEqual({ ok: false, reason: "expired" });
  });

  it("rejects a tampered token", () => {
    const token = createExpiryToken(target, now + 60_000, secret);
    const last = token.at(-1);
    const tampered = `${token.slice(0, -1)}${last === "A" ? "B" : "A"}`;

    expect(verifyExpiryToken(tampered, secret, now)).toEqual({
      ok: false,
      reason: "invalid",
    });
  });

  it("rejects a token signed with another secret", () => {
    const token = createExpiryToken(target, now + 60_000, "other-secret");

    expect(verifyExpiryToken(token, secret, now)).toEqual({
      ok: false,
      reason: "invalid",
    });
  });

  it("rejects malformed tokens", () => {
    expect(verifyExpiryToken("not-a-token", secret, now)).toEqual({
      ok: false,
      reason: "invalid",
    });
    expect(verifyExpiryToken("a.b.c", secret, now)).toEqual({
      ok: false,
      reason: "invalid",
    });
  });

  it("rejects signed non-http targets", () => {
    const token = createExpiryToken(
      "javascript:alert(1)",
      now + 60_000,
      secret
    );

    expect(verifyExpiryToken(token, secret, now)).toEqual({
      ok: false,
      reason: "invalid",
    });
  });
});
