export type QRContentType =
  | "url"
  | "text"
  | "wifi"
  | "vcard"
  | "email"
  | "sms"
  | "phone";

export type QRExpiry = "never" | "1h" | "1d" | "1w" | "1m" | "1y";

export type WifiEncryption = "WPA" | "WEP" | "nopass";

export const MAX_EXPIRY_URL_LENGTH = 700;

export interface QRContentValues {
  url: string;
  text: string;
  wifiSsid: string;
  wifiPassword: string;
  wifiEncryption: WifiEncryption;
  wifiHidden: boolean;
  vcardName: string;
  vcardOrg: string;
  vcardPhone: string;
  vcardEmail: string;
  vcardWebsite: string;
  emailTo: string;
  emailSubject: string;
  emailBody: string;
  smsPhone: string;
  smsMessage: string;
  phone: string;
}

export const defaultQRContent: QRContentValues = {
  url: "https://example.com",
  text: "",
  wifiSsid: "",
  wifiPassword: "",
  wifiEncryption: "WPA",
  wifiHidden: false,
  vcardName: "",
  vcardOrg: "",
  vcardPhone: "",
  vcardEmail: "",
  vcardWebsite: "",
  emailTo: "",
  emailSubject: "",
  emailBody: "",
  smsPhone: "",
  smsMessage: "",
  phone: "",
};

export const QR_CONTENT_TYPES: { value: QRContentType; label: string }[] = [
  { value: "url", label: "Website / URL" },
  { value: "text", label: "Text" },
  { value: "wifi", label: "Wi-Fi network" },
  { value: "vcard", label: "Contact card" },
  { value: "email", label: "Email" },
  { value: "sms", label: "SMS" },
  { value: "phone", label: "Phone number" },
];

export interface QRExpiryOption {
  value: QRExpiry;
  label: string;
  milliseconds: number | null;
}

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

export const QR_EXPIRY_OPTIONS: QRExpiryOption[] = [
  { value: "never", label: "No expiry", milliseconds: null },
  { value: "1h", label: "1 hour", milliseconds: HOUR },
  { value: "1d", label: "1 day", milliseconds: DAY },
  { value: "1w", label: "1 week", milliseconds: 7 * DAY },
  { value: "1m", label: "1 month", milliseconds: 30 * DAY },
  { value: "1y", label: "1 year", milliseconds: 365 * DAY },
];

const escapeWifi = (value: string): string =>
  value.replace(/([\\;,":])/g, "\\$1");

const escapeVCard = (value: string): string =>
  value
    .replace(/\\/g, "\\\\")
    .replace(/\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");

const buildWifi = (content: QRContentValues): string => {
  const ssid = content.wifiSsid.trim();
  if (!ssid) return "";

  const parts = [
    `T:${content.wifiEncryption}`,
    `S:${escapeWifi(ssid)}`,
  ];
  if (content.wifiEncryption !== "nopass") {
    parts.push(`P:${escapeWifi(content.wifiPassword)}`);
  }
  if (content.wifiHidden) parts.push("H:true");

  return `WIFI:${parts.join(";")};;`;
};

const buildVCard = (content: QRContentValues): string => {
  const name = content.vcardName.trim();
  const org = content.vcardOrg.trim();
  const phone = content.vcardPhone.trim();
  const email = content.vcardEmail.trim();
  const website = content.vcardWebsite.trim();
  if (!name && !org && !phone && !email && !website) return "";

  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `FN:${escapeVCard(name || org || "Contact")}`,
  ];
  if (org) lines.push(`ORG:${escapeVCard(org)}`);
  if (phone) lines.push(`TEL:${phone}`);
  if (email) lines.push(`EMAIL:${email}`);
  if (website) lines.push(`URL:${website}`);
  lines.push("END:VCARD");

  return lines.join("\n");
};

const buildEmail = (content: QRContentValues): string => {
  const to = content.emailTo.trim();
  if (!to) return "";
  const subject = content.emailSubject.trim();
  const body = content.emailBody.trim();
  const query = new URLSearchParams();
  if (subject) query.set("subject", subject);
  if (body) query.set("body", body);
  const suffix = query.size > 0 ? `?${query.toString()}` : "";
  return `mailto:${to}${suffix}`;
};

const buildSms = (content: QRContentValues): string => {
  const phone = content.smsPhone.trim();
  if (!phone) return "";
  return `SMSTO:${phone}:${content.smsMessage.trim()}`;
};

export const buildQRValue = (
  type: QRContentType,
  content: QRContentValues
): string => {
  switch (type) {
    case "url":
      return content.url.trim();
    case "text":
      return content.text.trim();
    case "wifi":
      return buildWifi(content);
    case "vcard":
      return buildVCard(content);
    case "email":
      return buildEmail(content);
    case "sms":
      return buildSms(content);
    case "phone":
      return content.phone.trim() ? `tel:${content.phone.trim()}` : "";
    default:
      return "";
  }
};
