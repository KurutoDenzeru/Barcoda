import { describe, expect, it } from "vitest";
import QRCode from "qrcode";
import jsQR from "jsqr";
import { buildQRValue, defaultQRContent } from "@/lib/qr-content";
import { createExpiryToken } from "@/lib/qr-expiry";

const MODULE_SCALE = 8;
const QUIET_ZONE = 4;
const LEVELS = ["L", "M", "Q", "H"] as const;

const decodeQr = (
  text: string,
  level: (typeof LEVELS)[number] = "M"
): string | null => {
  const qr = QRCode.create(text, { errorCorrectionLevel: level });
  const size = (qr.modules.size + QUIET_ZONE * 2) * MODULE_SCALE;
  const pixels = new Uint8ClampedArray(size * size * 4).fill(255);

  for (let row = 0; row < qr.modules.size; row += 1) {
    for (let column = 0; column < qr.modules.size; column += 1) {
      if (!qr.modules.data[row * qr.modules.size + column]) continue;

      for (let y = 0; y < MODULE_SCALE; y += 1) {
        for (let x = 0; x < MODULE_SCALE; x += 1) {
          const pixelRow = (row + QUIET_ZONE) * MODULE_SCALE + y;
          const pixelColumn = (column + QUIET_ZONE) * MODULE_SCALE + x;
          const index = (pixelRow * size + pixelColumn) * 4;
          pixels[index] = 0;
          pixels[index + 1] = 0;
          pixels[index + 2] = 0;
          pixels[index + 3] = 255;
        }
      }
    }
  }

  return (
    jsQR(pixels, size, size, { inversionAttempts: "dontInvert" })?.data ?? null
  );
};

const contentCases = [
  {
    name: "URL",
    value: "https://example.com/path?utm_source=qr&id=123",
  },
  {
    name: "Wi-Fi",
    value: buildQRValue("wifi", {
      ...defaultQRContent,
      wifiSsid: "Home;Net",
      wifiPassword: 'p:a,s"s\\',
      wifiEncryption: "WPA",
      wifiHidden: true,
    }),
  },
  {
    name: "vCard",
    value: buildQRValue("vcard", {
      ...defaultQRContent,
      vcardName: "Jane, Doe; Jr.",
      vcardOrg: "Line one\nLine two",
      vcardPhone: "+15550100",
      vcardEmail: "jane@example.com",
      vcardWebsite: "https://example.com",
    }),
  },
  {
    name: "email",
    value: buildQRValue("email", {
      ...defaultQRContent,
      emailTo: "jane@example.com",
      emailSubject: "Hello world",
      emailBody: "Line one\nLine two",
    }),
  },
  {
    name: "SMS",
    value: buildQRValue("sms", {
      ...defaultQRContent,
      smsPhone: "+15550100",
      smsMessage: "Hello from Barcoda",
    }),
  },
  {
    name: "Unicode text",
    value: "Hello 世界 - café - 🚀",
  },
  {
    name: "long text",
    value: "A".repeat(700),
  },
];

describe("QR survival", () => {
  it("decodes a URL at every error correction level", () => {
    const url = "https://example.com/path?utm_source=qr&id=123";
    for (const level of LEVELS) {
      expect(decodeQr(url, level)).toBe(url);
    }
  });

  it.each(contentCases)("decodes $name content", ({ value }) => {
    expect(value.length).toBeGreaterThan(0);
    expect(decodeQr(value)).toBe(value);
  });

  it("decodes an expiring link at medium and high correction", () => {
    const target = "https://example.com/some/long/path?utm_source=qr";
    const expiresAt = Date.now() + 24 * 60 * 60 * 1000;
    const token = createExpiryToken(target, expiresAt, "test-secret");
    const url = `https://barcoda.vercel.app/q/${token}`;

    expect(decodeQr(url, "M")).toBe(url);
    expect(decodeQr(url, "H")).toBe(url);
  });
});
