import type { BarcodeFormat } from "@/lib/barcode";
import {
  defaultQRContent,
  QR_CONTENT_TYPES,
  QR_EXPIRY_OPTIONS,
  type QRContentType,
  type QRContentValues,
  type QRExpiry,
} from "@/lib/qr-content";

// Barcode Types
export interface BarcodeTextStyle {
  bold: boolean;
  italic: boolean;
  underline: boolean;
  strikethrough: boolean;
}

export interface BarcodeTextAlignment {
  position: "left" | "center" | "right";
  margin: number;
}

export interface BarcodeTextSize {
  fontSize: number;
  preset: "small" | "medium" | "large";
}

export interface BarcodeSettings {
  format: BarcodeFormat;
  value: string;
  width: number;
  height: number;
  margin: number;
  backgroundColor: string;
  lineColor: string;
  showText: boolean;
  textStyle: BarcodeTextStyle;
  textAlignment: BarcodeTextAlignment;
  textSize: BarcodeTextSize;
  font: string;
}

// QR Code Types
export type QRDotType =
  | "dots"
  | "rounded"
  | "classy"
  | "classy-rounded"
  | "square"
  | "extra-rounded";

export type QRCornerSquareType = "dot" | "square" | "extra-rounded";

export type QRCornerDotType = "dot" | "square";

export type QRErrorCorrectionLevel = "L" | "M" | "Q" | "H";

export interface QRSettings {
  contentType: QRContentType;
  content: QRContentValues;
  expiry: QRExpiry;
  width: number;
  height: number;
  margin: number;
  backgroundColor: string;
  dotsColor: string;
  cornerSquareColor: string;
  cornerDotColor: string;
  dotType: QRDotType;
  cornerSquareType: QRCornerSquareType;
  cornerDotType: QRCornerDotType;
  errorCorrectionLevel: QRErrorCorrectionLevel;
  imageUrl: string;
  imageMargin: number;
  borderRadius: number;
}

// Export Types
export type ExportFormat = "png" | "jpeg" | "webp" | "svg";

// Default values
export const defaultBarcodeSettings: BarcodeSettings = {
  format: "CODE128",
  value: "Hello World",
  width: 2,
  height: 100,
  margin: 10,
  backgroundColor: "#ffffff",
  lineColor: "#000000",
  showText: true,
  textStyle: {
    bold: false,
    italic: false,
    underline: false,
    strikethrough: false,
  },
  textAlignment: {
    position: "center",
    margin: 2,
  },
  textSize: {
    fontSize: 20,
    preset: "medium",
  },
  font: "monospace",
};

export const defaultQRSettings: QRSettings = {
  contentType: "url",
  content: defaultQRContent,
  expiry: "never",
  width: 300,
  height: 300,
  margin: 10,
  backgroundColor: "#ffffff",
  dotsColor: "#000000",
  cornerSquareColor: "#000000",
  cornerDotColor: "#000000",
  dotType: "square",
  cornerSquareType: "square",
  cornerDotType: "square",
  errorCorrectionLevel: "H",
  imageUrl: "",
  imageMargin: 5,
  borderRadius: 0,
};

export const BARCODE_FORMATS: { value: BarcodeFormat; label: string }[] = [
  { value: "CODE128", label: "CODE128" },
  { value: "CODE128A", label: "CODE128A" },
  { value: "CODE128C", label: "CODE128C" },
  { value: "EAN13", label: "EAN13" },
  { value: "EAN8", label: "EAN8" },
  { value: "UPC", label: "UPC" },
  { value: "CODE39", label: "CODE39" },
  { value: "ITF14", label: "ITF14" },
  { value: "ITF", label: "ITF" },
  { value: "MSI", label: "MSI" },
  { value: "MSI10", label: "MSI10" },
  { value: "MSI11", label: "MSI11" },
  { value: "MSI1010", label: "MSI1010" },
  { value: "MSI1110", label: "MSI1110" },
  { value: "pharmacode", label: "Pharmacode" },
  { value: "codabar", label: "Codabar" },
];

export const FONT_OPTIONS = [
  "monospace",
  "Arial",
  "Helvetica",
  "Times New Roman",
  "Georgia",
  "Courier New",
  "Verdana",
  "Trebuchet MS",
  "Impact",
  "Comic Sans MS",
];

export const ERROR_CORRECTION_LEVELS: {
  value: QRErrorCorrectionLevel;
  label: string;
  percentage: string;
}[] = [
  { value: "L", label: "Low", percentage: "~7%" },
  { value: "M", label: "Medium", percentage: "~15%" },
  { value: "Q", label: "Quartile", percentage: "~25%" },
  { value: "H", label: "High (Recommended)", percentage: "~30%" },
];

const isBarcodeFormat = (value: unknown): value is BarcodeFormat =>
  BARCODE_FORMATS.some((format) => format.value === value);

const isQRContentType = (value: unknown): value is QRContentType =>
  QR_CONTENT_TYPES.some((type) => type.value === value);

const isQRExpiry = (value: unknown): value is QRExpiry =>
  QR_EXPIRY_OPTIONS.some((option) => option.value === value);

export const mergeBarcodeSettings = (stored: unknown): BarcodeSettings => {
  if (!stored || typeof stored !== "object") return defaultBarcodeSettings;
  const value = stored as Partial<BarcodeSettings>;

  return {
    ...defaultBarcodeSettings,
    ...value,
    format: isBarcodeFormat(value.format)
      ? value.format
      : defaultBarcodeSettings.format,
    textStyle: {
      ...defaultBarcodeSettings.textStyle,
      ...(typeof value.textStyle === "object" && value.textStyle !== null
        ? value.textStyle
        : {}),
    },
    textAlignment: {
      ...defaultBarcodeSettings.textAlignment,
      ...(typeof value.textAlignment === "object" &&
      value.textAlignment !== null
        ? value.textAlignment
        : {}),
    },
    textSize: {
      ...defaultBarcodeSettings.textSize,
      ...(typeof value.textSize === "object" && value.textSize !== null
        ? value.textSize
        : {}),
    },
  };
};

export const mergeQRSettings = (stored: unknown): QRSettings => {
  if (!stored || typeof stored !== "object") return defaultQRSettings;
  const value = stored as Partial<QRSettings>;

  return {
    ...defaultQRSettings,
    ...value,
    contentType: isQRContentType(value.contentType)
      ? value.contentType
      : defaultQRSettings.contentType,
    expiry: isQRExpiry(value.expiry) ? value.expiry : defaultQRSettings.expiry,
    content: {
      ...defaultQRSettings.content,
      ...(typeof value.content === "object" && value.content !== null
        ? value.content
        : {}),
    },
  };
};
