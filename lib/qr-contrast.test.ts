import { describe, expect, it } from "vitest";
import { contrastRatio, hasLowContrast } from "@/lib/qr-contrast";

describe("contrastRatio", () => {
  it("returns the maximum ratio for black on white", () => {
    expect(contrastRatio("#000000", "#ffffff")).toBeCloseTo(21, 5);
    expect(contrastRatio("#000", "#fff")).toBeCloseTo(21, 5);
  });

  it("returns one for identical colors", () => {
    expect(contrastRatio("#777777", "#777777")).toBeCloseTo(1, 5);
  });

  it("returns null for non-hex colors", () => {
    expect(contrastRatio("black", "#ffffff")).toBeNull();
    expect(contrastRatio("#12", "#ffffff")).toBeNull();
  });
});

describe("hasLowContrast", () => {
  it("flags light gray on white", () => {
    expect(hasLowContrast("#cccccc", "#ffffff")).toBe(true);
  });

  it("accepts black on white", () => {
    expect(hasLowContrast("#000000", "#ffffff")).toBe(false);
  });

  it("does not warn when a color cannot be parsed", () => {
    expect(hasLowContrast("black", "#ffffff")).toBe(false);
  });
});
