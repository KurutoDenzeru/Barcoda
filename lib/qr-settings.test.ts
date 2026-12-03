import { describe, expect, it } from "vitest";
import {
  defaultBarcodeSettings,
  defaultQRSettings,
  mergeBarcodeSettings,
  mergeQRSettings,
} from "@/components/qr-barcode-generator/types";

describe("mergeQRSettings", () => {
  it("returns defaults for invalid stored data", () => {
    expect(mergeQRSettings(null)).toBe(defaultQRSettings);
    expect(mergeQRSettings("nope")).toBe(defaultQRSettings);
  });

  it("keeps valid stored values and fills new defaults", () => {
    const merged = mergeQRSettings({
      contentType: "wifi",
      expiry: "1d",
      content: { wifiSsid: "Home" },
      width: 1024,
    });

    expect(merged.contentType).toBe("wifi");
    expect(merged.expiry).toBe("1d");
    expect(merged.content.wifiSsid).toBe("Home");
    expect(merged.content.wifiPassword).toBe("");
    expect(merged.width).toBe(1024);
    expect(merged.height).toBe(defaultQRSettings.height);
  });

  it("rejects unknown content types and expiries", () => {
    const merged = mergeQRSettings({
      contentType: "unknown",
      expiry: "2d",
    });

    expect(merged.contentType).toBe(defaultQRSettings.contentType);
    expect(merged.expiry).toBe(defaultQRSettings.expiry);
  });
});

describe("mergeBarcodeSettings", () => {
  it("keeps nested defaults when the stored value is partial", () => {
    const merged = mergeBarcodeSettings({
      format: "EAN13",
      value: "123456789012",
      textStyle: { bold: true },
    });

    expect(merged.format).toBe("EAN13");
    expect(merged.value).toBe("123456789012");
    expect(merged.textStyle.bold).toBe(true);
    expect(merged.textStyle.italic).toBe(
      defaultBarcodeSettings.textStyle.italic
    );
    expect(merged.textSize.fontSize).toBe(
      defaultBarcodeSettings.textSize.fontSize
    );
  });

  it("rejects an unknown barcode format", () => {
    const merged = mergeBarcodeSettings({ format: "NOPE" });
    expect(merged.format).toBe(defaultBarcodeSettings.format);
  });
});
