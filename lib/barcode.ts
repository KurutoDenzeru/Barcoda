export type BarcodeFormat =
  | "CODE128"
  | "CODE128A"
  | "CODE128C"
  | "EAN13"
  | "EAN8"
  | "UPC"
  | "CODE39"
  | "ITF14"
  | "ITF"
  | "MSI"
  | "MSI10"
  | "MSI11"
  | "MSI1010"
  | "MSI1110"
  | "pharmacode"
  | "codabar";

export type ValidationTone = "info" | "error";

export interface BarcodeValidation {
  variant: ValidationTone;
  message: string;
}

const DIGITS_ONLY = /^\d+$/;
const CODE39_ALLOWED = /^[0-9A-Z \-.$/+%]*$/;
const CODABAR_ALLOWED = /^[A-D][0-9$:/.+-]*[A-D]?$/i;

export const eanChecksum = (digits: string, firstWeight: 1 | 3): number => {
  const sum = digits.split("").reduce((total, digit, index) => {
    const weight = index % 2 === 0 ? firstWeight : 4 - firstWeight;
    return total + Number(digit) * weight;
  }, 0);
  return (10 - (sum % 10)) % 10;
};

export const validateBarcodeValue = (
  format: BarcodeFormat,
  value: string
): BarcodeValidation => {
  const trimmed = value.trim();
  const normalized = trimmed.toUpperCase();

  if (!trimmed) {
    return { variant: "info", message: "Add a value to preview the barcode." };
  }

  switch (format) {
    case "EAN13": {
      if (!DIGITS_ONLY.test(trimmed)) {
        return {
          variant: "error",
          message: "EAN-13 accepts digits only - remove spaces or letters.",
        };
      }
      if (trimmed.length < 12) {
        return {
          variant: "error",
          message: `EAN-13 needs 12 digits, we auto-calc the checksum. Add ${12 - trimmed.length} more.`,
        };
      }
      if (trimmed.length === 12) {
        return {
          variant: "info",
          message: `12 digits set; we will append checksum ${eanChecksum(trimmed, 1)}.`,
        };
      }
      if (trimmed.length === 13) {
        if (Number(trimmed[12]) !== eanChecksum(trimmed.slice(0, 12), 1)) {
          return {
            variant: "error",
            message:
              "EAN-13 checksum does not match. Check the 13th digit or remove it.",
          };
        }
        return {
          variant: "info",
          message: "Using your supplied checksum (13 digits total).",
        };
      }
      return {
        variant: "error",
        message: "EAN-13 must be 12 base digits (13 with checksum).",
      };
    }
    case "EAN8": {
      if (!DIGITS_ONLY.test(trimmed)) {
        return { variant: "error", message: "EAN-8 accepts digits only." };
      }
      if (trimmed.length < 7) {
        return {
          variant: "error",
          message: `EAN-8 needs 7 digits, we auto-calc the checksum. Add ${7 - trimmed.length} more.`,
        };
      }
      if (trimmed.length === 7) {
        return {
          variant: "info",
          message: `7 digits ready; we will add checksum ${eanChecksum(trimmed, 3)}.`,
        };
      }
      if (trimmed.length === 8) {
        if (Number(trimmed[7]) !== eanChecksum(trimmed.slice(0, 7), 3)) {
          return {
            variant: "error",
            message:
              "EAN-8 checksum does not match. Check the 8th digit or remove it.",
          };
        }
        return {
          variant: "info",
          message: "Using your provided checksum (8 digits total).",
        };
      }
      return {
        variant: "error",
        message: "EAN-8 must be 7 base digits (8 with checksum).",
      };
    }
    case "UPC": {
      if (!DIGITS_ONLY.test(trimmed)) {
        return { variant: "error", message: "UPC accepts digits only." };
      }
      if (trimmed.length < 11) {
        return {
          variant: "error",
          message: `UPC-A needs 11 digits, we add the 12th checksum. Add ${11 - trimmed.length} more.`,
        };
      }
      if (trimmed.length === 11) {
        return {
          variant: "info",
          message: `11 digits set; we will append checksum ${eanChecksum(trimmed, 3)}.`,
        };
      }
      if (trimmed.length === 12) {
        if (Number(trimmed[11]) !== eanChecksum(trimmed.slice(0, 11), 3)) {
          return {
            variant: "error",
            message:
              "UPC-A checksum does not match. Check the 12th digit or remove it.",
          };
        }
        return {
          variant: "info",
          message: "Using your provided checksum (12 digits total).",
        };
      }
      return {
        variant: "error",
        message: "UPC-A must be 11 base digits (12 with checksum).",
      };
    }
    case "CODE128C": {
      if (!DIGITS_ONLY.test(trimmed)) {
        return { variant: "error", message: "CODE128C uses digits only." };
      }
      if (trimmed.length % 2 !== 0) {
        return {
          variant: "error",
          message: "CODE128C encodes digits in pairs - add one more digit.",
        };
      }
      return {
        variant: "info",
        message: "Even number of digits detected - good for CODE128C.",
      };
    }
    case "ITF": {
      if (!DIGITS_ONLY.test(trimmed)) {
        return { variant: "error", message: "ITF is numeric only." };
      }
      if (trimmed.length % 2 !== 0) {
        return {
          variant: "error",
          message: "ITF needs an even number of digits for pairing.",
        };
      }
      return {
        variant: "info",
        message: "Even-length numeric value ready for ITF.",
      };
    }
    case "ITF14": {
      if (!DIGITS_ONLY.test(trimmed)) {
        return { variant: "error", message: "ITF-14 accepts digits only." };
      }
      if (trimmed.length === 13) {
        return {
          variant: "info",
          message: `13 digits set; we will append checksum ${eanChecksum(trimmed, 3)}.`,
        };
      }
      if (trimmed.length === 14) {
        if (Number(trimmed[13]) !== eanChecksum(trimmed.slice(0, 13), 3)) {
          return {
            variant: "error",
            message:
              "ITF-14 checksum does not match. Check the 14th digit or remove it.",
          };
        }
        return {
          variant: "info",
          message: "Using your provided checksum (14 digits total).",
        };
      }
      return {
        variant: "error",
        message: "ITF-14 needs 13 digits (or 14 if you include the checksum).",
      };
    }
    case "CODE39": {
      if (!CODE39_ALLOWED.test(normalized)) {
        return {
          variant: "error",
          message:
            "CODE39 allows A-Z, 0-9, spaces, and - . $ / + % characters only.",
        };
      }
      return { variant: "info", message: "Looks good for CODE39 characters." };
    }
    case "MSI":
    case "MSI10":
    case "MSI11":
    case "MSI1010":
    case "MSI1110": {
      if (!DIGITS_ONLY.test(trimmed)) {
        return {
          variant: "error",
          message:
            "MSI variants are numeric only; we handle checksums automatically.",
        };
      }
      return {
        variant: "info",
        message:
          "Numeric value set; MSI checksums will be added automatically.",
      };
    }
    case "pharmacode": {
      if (!DIGITS_ONLY.test(trimmed)) {
        return {
          variant: "error",
          message: "Pharmacode accepts numeric values only.",
        };
      }
      return {
        variant: "info",
        message: "Numeric pharmacode value ready to encode.",
      };
    }
    case "codabar": {
      if (!CODABAR_ALLOWED.test(trimmed)) {
        return {
          variant: "error",
          message:
            "Codabar should start/end with A-D and use digits or - $ : / . + inside.",
        };
      }
      return {
        variant: "info",
        message: "Codabar start/stop and digits look valid.",
      };
    }
    default:
      return {
        variant: "info",
        message: "This format accepts the current value.",
      };
  }
};
