import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/qr/link/route";
import { verifyExpiryToken } from "@/lib/qr-expiry";

const secret = "test-secret";

const send = (body: unknown): Promise<Response> =>
  POST(
    new Request("http://localhost:3000/api/qr/link", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    })
  );

beforeEach(() => {
  vi.stubEnv("QR_EXPIRY_SECRET", secret);
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://barcoda.test");
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("POST /api/qr/link", () => {
  it("creates a signed expiring link", async () => {
    const response = await send({
      url: "https://example.com/page",
      expiry: "1h",
    });
    expect(response.status).toBe(200);

    const data = (await response.json()) as {
      url: string;
      expiresAt: number;
    };
    expect(data.url.startsWith("https://barcoda.test/q/")).toBe(true);
    expect(data.expiresAt).toBeGreaterThan(Date.now());

    const token = data.url.replace("https://barcoda.test/q/", "");
    const verified = verifyExpiryToken(token, secret);
    expect(verified).toMatchObject({
      ok: true,
      target: "https://example.com/page",
    });
  });

  it("rejects non-http URLs", async () => {
    const response = await send({
      url: "javascript:alert(1)",
      expiry: "1d",
    });
    expect(response.status).toBe(400);
  });

  it("rejects URLs longer than the limit", async () => {
    const response = await send({
      url: `https://example.com/${"a".repeat(700)}`,
      expiry: "1d",
    });
    expect(response.status).toBe(400);
  });

  it("rejects no-expiry and unknown expiry values", async () => {
    expect(
      (await send({ url: "https://example.com", expiry: "never" })).status
    ).toBe(400);
    expect(
      (await send({ url: "https://example.com", expiry: "2d" })).status
    ).toBe(400);
  });

  it("rejects malformed JSON", async () => {
    const response = await POST(
      new Request("http://localhost:3000/api/qr/link", {
        method: "POST",
        body: "{",
      })
    );
    expect(response.status).toBe(400);
  });

  it("returns 500 when the secret is missing in production", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("QR_EXPIRY_SECRET", "");

    const response = await send({
      url: "https://example.com",
      expiry: "1d",
    });
    expect(response.status).toBe(500);
  });
});
