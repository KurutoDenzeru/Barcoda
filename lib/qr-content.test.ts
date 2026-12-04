import { describe, expect, it } from "vitest";
import {
  buildQRValue,
  defaultQRContent,
  MAX_EXPIRY_URL_LENGTH,
  QR_EXPIRY_OPTIONS,
} from "@/lib/qr-content";

describe("buildQRValue", () => {
  it("trims URL and text values", () => {
    expect(
      buildQRValue("url", {
        ...defaultQRContent,
        url: "  https://example.com  ",
      })
    ).toBe("https://example.com");
    expect(
      buildQRValue("text", { ...defaultQRContent, text: "  hello  " })
    ).toBe("hello");
  });

  it("escapes Wi-Fi special characters", () => {
    const value = buildQRValue("wifi", {
      ...defaultQRContent,
      wifiSsid: "Home;Net",
      wifiPassword: 'p:a,s"s\\',
      wifiEncryption: "WPA",
      wifiHidden: true,
    });

    expect(value).toBe('WIFI:T:WPA;S:Home\\;Net;P:p\\:a\\,s\\"s\\\\;H:true;;');
  });

  it("omits the password for open Wi-Fi", () => {
    const value = buildQRValue("wifi", {
      ...defaultQRContent,
      wifiSsid: "Cafe",
      wifiEncryption: "nopass",
    });

    expect(value).toBe("WIFI:T:nopass;S:Cafe;;");
  });

  it("returns an empty value when the Wi-Fi SSID is missing", () => {
    expect(buildQRValue("wifi", defaultQRContent)).toBe("");
  });

  it("builds a vCard with escaped fields", () => {
    const value = buildQRValue("vcard", {
      ...defaultQRContent,
      vcardName: "Jane, Doe; Jr.",
      vcardOrg: "Line one\nLine two",
      vcardPhone: "+15550100",
      vcardEmail: "jane@example.com",
      vcardWebsite: "https://example.com",
    });

    expect(value).toContain("BEGIN:VCARD\nVERSION:3.0");
    expect(value).toContain("FN:Jane\\, Doe\\; Jr.");
    expect(value).toContain("ORG:Line one\\nLine two");
    expect(value).toContain("TEL:+15550100");
    expect(value).toContain("EMAIL:jane@example.com");
    expect(value).toContain("URL:https://example.com");
    expect(value.endsWith("END:VCARD")).toBe(true);
  });

  it("falls back to the organization for the vCard display name", () => {
    const value = buildQRValue("vcard", {
      ...defaultQRContent,
      vcardOrg: "Acme",
    });

    expect(value).toContain("FN:Acme");
  });

  it("builds an email link with encoded subject and body", () => {
    const value = buildQRValue("email", {
      ...defaultQRContent,
      emailTo: "jane@example.com",
      emailSubject: "Hello world",
      emailBody: "Line one\nLine two",
    });

    expect(value).toBe(
      "mailto:jane@example.com?subject=Hello+world&body=Line+one%0ALine+two"
    );
  });

  it("builds SMS and phone links", () => {
    expect(
      buildQRValue("sms", {
        ...defaultQRContent,
        smsPhone: "+15550100",
        smsMessage: "Hello",
      })
    ).toBe("SMSTO:+15550100:Hello");

    expect(
      buildQRValue("phone", {
        ...defaultQRContent,
        phone: "+15550100",
      })
    ).toBe("tel:+15550100");
  });

  it("returns an empty value when required fields are missing", () => {
    expect(buildQRValue("email", defaultQRContent)).toBe("");
    expect(buildQRValue("sms", defaultQRContent)).toBe("");
    expect(buildQRValue("phone", defaultQRContent)).toBe("");
    expect(buildQRValue("vcard", defaultQRContent)).toBe("");
  });
});

describe("expiry options", () => {
  it("offers hour, day, week, month, and year lifetimes", () => {
    expect(QR_EXPIRY_OPTIONS.map((option) => option.value)).toEqual([
      "never",
      "1h",
      "1d",
      "1w",
      "1m",
      "1y",
    ]);
  });

  it("keeps temporary links within the expiry URL limit", () => {
    expect(MAX_EXPIRY_URL_LENGTH).toBe(700);
  });
});
