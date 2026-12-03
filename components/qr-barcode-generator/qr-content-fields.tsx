"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import type {
  QRContentType,
  QRContentValues,
  WifiEncryption,
} from "@/lib/qr-content";

interface QRContentFieldsProps {
  type: QRContentType;
  values: QRContentValues;
  onChange: <K extends keyof QRContentValues>(
    key: K,
    value: QRContentValues[K]
  ) => void;
}

const fieldClass = "mt-1.5";

const WIFI_SECURITY_OPTIONS: {
  value: WifiEncryption;
  label: string;
}[] = [
  { value: "WPA", label: "WPA / WPA2 / WPA3" },
  { value: "WEP", label: "WEP" },
  { value: "nopass", label: "No password" },
];

export function QRContentFields({
  type,
  values,
  onChange,
}: QRContentFieldsProps) {
  switch (type) {
    case "url":
      return (
        <div>
          <Label htmlFor="qr-url">Website URL</Label>
          <Input
            id="qr-url"
            type="url"
            value={values.url}
            onChange={(event) => onChange("url", event.target.value)}
            placeholder="https://example.com"
            className={fieldClass}
          />
        </div>
      );

    case "text":
      return (
        <div>
          <Label htmlFor="qr-text">Text</Label>
          <Textarea
            id="qr-text"
            value={values.text}
            onChange={(event) => onChange("text", event.target.value)}
            placeholder="Enter any text..."
            rows={4}
            className={fieldClass}
          />
        </div>
      );

    case "wifi":
      return (
        <div className="space-y-3">
          <div>
            <Label htmlFor="qr-wifi-ssid">Network name (SSID)</Label>
            <Input
              id="qr-wifi-ssid"
              value={values.wifiSsid}
              onChange={(event) => onChange("wifiSsid", event.target.value)}
              placeholder="Home Wi-Fi"
              className={fieldClass}
            />
          </div>

          <div>
            <Label htmlFor="qr-wifi-security">Security</Label>
            <Select
              items={WIFI_SECURITY_OPTIONS}
              value={values.wifiEncryption}
              onValueChange={(value) => {
                if (value) onChange("wifiEncryption", value as WifiEncryption);
              }}
            >
              <SelectTrigger id="qr-wifi-security" className={fieldClass}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {WIFI_SECURITY_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {values.wifiEncryption !== "nopass" && (
            <div>
              <Label htmlFor="qr-wifi-password">Password</Label>
              <Input
                id="qr-wifi-password"
                value={values.wifiPassword}
                onChange={(event) =>
                  onChange("wifiPassword", event.target.value)
                }
                placeholder="Network password"
                className={fieldClass}
              />
            </div>
          )}

          <div className="flex items-center justify-between gap-3">
            <Label htmlFor="qr-wifi-hidden">Hidden network</Label>
            <Switch
              id="qr-wifi-hidden"
              checked={values.wifiHidden}
              onCheckedChange={(checked) => onChange("wifiHidden", checked)}
            />
          </div>
        </div>
      );

    case "vcard":
      return (
        <div className="space-y-3">
          <div>
            <Label htmlFor="qr-vcard-name">Full name</Label>
            <Input
              id="qr-vcard-name"
              value={values.vcardName}
              onChange={(event) => onChange("vcardName", event.target.value)}
              placeholder="Jane Doe"
              className={fieldClass}
            />
          </div>
          <div>
            <Label htmlFor="qr-vcard-org">Organization</Label>
            <Input
              id="qr-vcard-org"
              value={values.vcardOrg}
              onChange={(event) => onChange("vcardOrg", event.target.value)}
              placeholder="Acme Inc."
              className={fieldClass}
            />
          </div>
          <div>
            <Label htmlFor="qr-vcard-phone">Phone</Label>
            <Input
              id="qr-vcard-phone"
              type="tel"
              value={values.vcardPhone}
              onChange={(event) => onChange("vcardPhone", event.target.value)}
              placeholder="+1 555 0100"
              className={fieldClass}
            />
          </div>
          <div>
            <Label htmlFor="qr-vcard-email">Email</Label>
            <Input
              id="qr-vcard-email"
              type="email"
              value={values.vcardEmail}
              onChange={(event) => onChange("vcardEmail", event.target.value)}
              placeholder="jane@example.com"
              className={fieldClass}
            />
          </div>
          <div>
            <Label htmlFor="qr-vcard-website">Website</Label>
            <Input
              id="qr-vcard-website"
              type="url"
              value={values.vcardWebsite}
              onChange={(event) => onChange("vcardWebsite", event.target.value)}
              placeholder="https://example.com"
              className={fieldClass}
            />
          </div>
        </div>
      );

    case "email":
      return (
        <div className="space-y-3">
          <div>
            <Label htmlFor="qr-email-to">To</Label>
            <Input
              id="qr-email-to"
              type="email"
              value={values.emailTo}
              onChange={(event) => onChange("emailTo", event.target.value)}
              placeholder="hello@example.com"
              className={fieldClass}
            />
          </div>
          <div>
            <Label htmlFor="qr-email-subject">Subject</Label>
            <Input
              id="qr-email-subject"
              value={values.emailSubject}
              onChange={(event) => onChange("emailSubject", event.target.value)}
              placeholder="Hello"
              className={fieldClass}
            />
          </div>
          <div>
            <Label htmlFor="qr-email-body">Message</Label>
            <Textarea
              id="qr-email-body"
              value={values.emailBody}
              onChange={(event) => onChange("emailBody", event.target.value)}
              placeholder="Write a message..."
              rows={3}
              className={fieldClass}
            />
          </div>
        </div>
      );

    case "sms":
      return (
        <div className="space-y-3">
          <div>
            <Label htmlFor="qr-sms-phone">Phone</Label>
            <Input
              id="qr-sms-phone"
              type="tel"
              value={values.smsPhone}
              onChange={(event) => onChange("smsPhone", event.target.value)}
              placeholder="+1 555 0100"
              className={fieldClass}
            />
          </div>
          <div>
            <Label htmlFor="qr-sms-message">Message</Label>
            <Textarea
              id="qr-sms-message"
              value={values.smsMessage}
              onChange={(event) => onChange("smsMessage", event.target.value)}
              placeholder="Write a message..."
              rows={3}
              className={fieldClass}
            />
          </div>
        </div>
      );

    case "phone":
      return (
        <div>
          <Label htmlFor="qr-phone">Phone number</Label>
          <Input
            id="qr-phone"
            type="tel"
            value={values.phone}
            onChange={(event) => onChange("phone", event.target.value)}
            placeholder="+1 555 0100"
            className={fieldClass}
          />
        </div>
      );

    default:
      return null;
  }
}
