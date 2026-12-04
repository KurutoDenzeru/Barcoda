import { describe, expect, it } from "vitest";
import { eanChecksum, validateBarcodeValue } from "@/lib/barcode";

describe("eanChecksum", () => {
  it("matches known EAN-13, EAN-8, UPC-A, and ITF-14 values", () => {
    expect(eanChecksum("123456789012", 1)).toBe(8);
    expect(eanChecksum("1234567", 3)).toBe(0);
    expect(eanChecksum("12345678901", 3)).toBe(2);
    expect(eanChecksum("1234567890123", 3)).toBe(1);
  });
});

describe("validateBarcodeValue", () => {
  it("asks for a value when empty", () => {
    expect(validateBarcodeValue("CODE128", "")).toEqual({
      variant: "info",
      message: "Add a value to preview the barcode.",
    });
  });

  it("accepts a valid EAN-13 checksum", () => {
    const result = validateBarcodeValue("EAN13", "1234567890128");
    expect(result.variant).toBe("info");
  });

  it("rejects a bad EAN-13 checksum", () => {
    const result = validateBarcodeValue("EAN13", "1234567890123");
    expect(result.variant).toBe("error");
    expect(result.message).toContain("checksum does not match");
  });

  it("rejects letters in EAN-13", () => {
    expect(validateBarcodeValue("EAN13", "12345678901A").variant).toBe("error");
  });

  it("accepts valid EAN-8 and UPC-A checksums", () => {
    expect(validateBarcodeValue("EAN8", "12345670").variant).toBe("info");
    expect(validateBarcodeValue("UPC", "123456789012").variant).toBe("info");
  });

  it("rejects bad EAN-8 and UPC-A checksums", () => {
    expect(validateBarcodeValue("EAN8", "12345671").variant).toBe("error");
    expect(validateBarcodeValue("UPC", "123456789013").variant).toBe("error");
  });

  it("accepts valid ITF-14 and rejects a bad checksum", () => {
    expect(validateBarcodeValue("ITF14", "12345678901231").variant).toBe(
      "info"
    );
    expect(validateBarcodeValue("ITF14", "12345678901230").variant).toBe(
      "error"
    );
  });

  it("requires even digit counts for CODE128C and ITF", () => {
    expect(validateBarcodeValue("CODE128C", "1234").variant).toBe("info");
    expect(validateBarcodeValue("CODE128C", "123").variant).toBe("error");
    expect(validateBarcodeValue("ITF", "1234").variant).toBe("info");
    expect(validateBarcodeValue("ITF", "123").variant).toBe("error");
  });

  it("allows lowercase CODE39 by normalizing to uppercase", () => {
    expect(validateBarcodeValue("CODE39", "hello-39").variant).toBe("info");
    expect(validateBarcodeValue("CODE39", "bad_value").variant).toBe("error");
  });

  it("validates codabar start and stop characters", () => {
    expect(validateBarcodeValue("codabar", "A1234B").variant).toBe("info");
    expect(validateBarcodeValue("codabar", "1234").variant).toBe("error");
  });

  it("accepts numeric MSI and pharmacode values", () => {
    expect(validateBarcodeValue("MSI10", "123456").variant).toBe("info");
    expect(validateBarcodeValue("MSI10", "12A456").variant).toBe("error");
    expect(validateBarcodeValue("pharmacode", "1234").variant).toBe("info");
    expect(validateBarcodeValue("pharmacode", "12x4").variant).toBe("error");
  });
});
