import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GET } from "@/app/q/[token]/route";
import { createExpiryToken } from "@/lib/qr-expiry";

const secret = "test-secret";
const target = "https://example.com/page";

const get = (token: string): Promise<Response> =>
  GET(new Request(`http://localhost:3000/q/${token}`), {
    params: Promise.resolve({ token }),
  });

beforeEach(() => {
  vi.stubEnv("QR_EXPIRY_SECRET", secret);
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("GET /q/[token]", () => {
  it("redirects a valid, unexpired link", async () => {
    const token = createExpiryToken(target, Date.now() + 60_000, secret);
    const response = await get(token);

    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe(target);
  });

  it("returns 410 for an expired link", async () => {
    const token = createExpiryToken(target, Date.now() - 1, secret);
    const response = await get(token);
    const html = await response.text();

    expect(response.status).toBe(410);
    expect(html).toContain("This QR code has expired");
  });

  it("returns 404 for a tampered link", async () => {
    const token = createExpiryToken(target, Date.now() + 60_000, secret);
    const response = await get(`${token}x`);

    expect(response.status).toBe(404);
  });
});
