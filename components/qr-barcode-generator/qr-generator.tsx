"use client";

import * as React from "react";
import QRCodeStyling from "qr-code-styling";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  type QRSettings,
  type QRDotType,
  type QRCornerSquareType,
  type QRCornerDotType,
  type QRErrorCorrectionLevel,
  ERROR_CORRECTION_LEVELS,
  defaultQRSettings,
  mergeQRSettings,
  type ExportFormat,
} from "./types";
import {
  AlertTriangle,
  ChevronDown,
  Copy,
  Download,
  Globe,
  ImageIcon,
  Mail,
  MessageSquare,
  Phone,
  RotateCcw,
  Share2,
  Timer,
  Type,
  UserRound,
  Wifi,
  type LucideIcon,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { downloadBlob } from "@/lib/utils";
import { QRContentFields } from "./qr-content-fields";
import {
  buildQRValue,
  MAX_EXPIRY_URL_LENGTH,
  QR_CONTENT_TYPES,
  QR_EXPIRY_OPTIONS,
  type QRContentType,
  type QRContentValues,
  type QRExpiry,
} from "@/lib/qr-content";
import { hasLowContrast } from "@/lib/qr-contrast";
import { usePersistedState } from "@/lib/use-persisted-state";
import { Workspace, WorkspaceSection } from "@/components/workspace";
import { ColorField } from "@/components/color-field";

const DOT_TYPES: { value: QRDotType; label: string }[] = [
  { value: "square", label: "Square" },
  { value: "dots", label: "Dots" },
  { value: "rounded", label: "Rounded" },
  { value: "classy", label: "Classy" },
  { value: "classy-rounded", label: "Classy rounded" },
  { value: "extra-rounded", label: "Extra rounded" },
];

const CORNER_SQUARE_TYPES: { value: QRCornerSquareType; label: string }[] = [
  { value: "square", label: "Square" },
  { value: "dot", label: "Dot" },
  { value: "extra-rounded", label: "Rounded" },
];

const CORNER_DOT_TYPES: { value: QRCornerDotType; label: string }[] = [
  { value: "square", label: "Square" },
  { value: "dot", label: "Dot" },
];

const CONTENT_TYPE_ICONS = {
  url: Globe,
  text: Type,
  wifi: Wifi,
  vcard: UserRound,
  email: Mail,
  sms: MessageSquare,
  phone: Phone,
} satisfies Record<QRContentType, LucideIcon>;

const PREVIEW_SIZES = [300, 600, 1024, 2048];

export const QRCodeGenerator = () => {
  const [settings, setSettings] = usePersistedState<QRSettings>(
    "barcoda_qr_settings",
    defaultQRSettings,
    mergeQRSettings
  );
  const [showAdvanced, setShowAdvanced] = React.useState(false);
  const [showLogo, setShowLogo] = React.useState(false);
  const [isDragging, setIsDragging] = React.useState(false);
  const [expiryLink, setExpiryLink] = React.useState<{
    url: string;
    expiresAt: number;
  } | null>(null);
  const [expiryState, setExpiryState] = React.useState<
    "idle" | "loading" | "error"
  >("idle");
  const [qrError, setQrError] = React.useState<string | null>(null);
  const qrRef = React.useRef<HTMLDivElement>(null);
  const qrCodeRef = React.useRef<QRCodeStyling | null>(null);
  const logoInputRef = React.useRef<HTMLInputElement>(null);

  const ContentTypeIcon = CONTENT_TYPE_ICONS[settings.contentType];
  const targetValue = buildQRValue(settings.contentType, settings.content);
  const isExpiring =
    settings.contentType === "url" && settings.expiry !== "never";
  const qrValue = isExpiring ? (expiryLink?.url ?? "") : targetValue;
  const hasContent = qrValue.trim().length > 0;
  const lowContrast = [
    settings.dotsColor,
    settings.cornerSquareColor,
    settings.cornerDotColor,
  ].some((color) => hasLowContrast(color, settings.backgroundColor));
  const canUseQr = hasContent && !qrError;

  const resetExpiryLink = () => {
    setExpiryLink(null);
    setExpiryState("idle");
  };

  const updateSettings = <K extends keyof QRSettings>(
    key: K,
    value: QRSettings[K]
  ) => {
    if (key === "expiry" || key === "contentType") resetExpiryLink();
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const updateContent = <K extends keyof QRContentValues>(
    key: K,
    value: QRContentValues[K]
  ) => {
    if (key === "url") resetExpiryLink();
    setSettings((prev) => ({
      ...prev,
      content: { ...prev.content, [key]: value },
    }));
  };

  const resetSettings = () => {
    setSettings(defaultQRSettings);
    resetExpiryLink();
    setShowAdvanced(false);
    setShowLogo(false);
    toast.success("QR settings reset");
  };

  React.useEffect(() => {
    if (!qrValue.trim()) {
      qrCodeRef.current = null;
      setQrError(null);
      return;
    }

    try {
      qrCodeRef.current = new QRCodeStyling({
        width: settings.width,
        height: settings.height,
        margin: settings.margin,
        data: qrValue,
        image: settings.imageUrl || undefined,
        dotsOptions: {
          color: settings.dotsColor,
          type: settings.dotType,
        },
        backgroundOptions: {
          color: settings.backgroundColor,
        },
        cornersSquareOptions: {
          color: settings.cornerSquareColor,
          type: settings.cornerSquareType,
        },
        cornersDotOptions: {
          color: settings.cornerDotColor,
          type: settings.cornerDotType,
        },
        imageOptions: {
          crossOrigin: "anonymous",
          margin: settings.imageMargin,
        },
        qrOptions: {
          errorCorrectionLevel: settings.errorCorrectionLevel,
        },
      });

      if (qrRef.current) {
        qrRef.current.innerHTML = "";
        qrCodeRef.current.append(qrRef.current);
      }
      setQrError(null);
    } catch {
      qrCodeRef.current = null;
      if (qrRef.current) qrRef.current.innerHTML = "";
      setQrError(
        "This content is too long for a QR code. Shorten it or use a lower error correction level."
      );
    }
  }, [qrValue, settings]);

  const handleCreateExpiryLink = async () => {
    const url = settings.content.url.trim();
    if (!url) {
      toast.error("Enter a URL first");
      return;
    }
    if (url.length > MAX_EXPIRY_URL_LENGTH) {
      toast.error(`URL must be ${MAX_EXPIRY_URL_LENGTH} characters or fewer`);
      return;
    }

    try {
      const parsed = new URL(url);
      if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
        throw new Error("Unsupported protocol");
      }
    } catch {
      toast.error("Enter a valid http(s) URL first");
      return;
    }

    setExpiryState("loading");
    setExpiryLink(null);

    try {
      const response = await fetch("/api/qr/link", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ url, expiry: settings.expiry }),
      });
      if (!response.ok) throw new Error("Request failed");

      const data = (await response.json()) as {
        url?: unknown;
        expiresAt?: unknown;
      };
      if (typeof data.url !== "string" || typeof data.expiresAt !== "number") {
        throw new Error("Invalid response");
      }

      setExpiryLink({ url: data.url, expiresAt: data.expiresAt });
      setExpiryState("idle");
      toast.success("Temporary QR link created");
    } catch {
      setExpiryState("error");
      toast.error("Could not create the temporary link");
    }
  };

  const handleCopyExpiryLink = async () => {
    if (!expiryLink) return;
    try {
      await navigator.clipboard.writeText(expiryLink.url);
      toast.success("Temporary link copied!");
    } catch {
      toast.error("Could not copy the temporary link");
    }
  };

  const handleLogoFile = (file: File) => {
    if (!file.type.startsWith("image/")) {
      toast.error("Choose an image file");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast.error("Image must be 10 MB or smaller");
      return;
    }
    const reader = new FileReader();
    reader.addEventListener("load", (event) => {
      updateSettings("imageUrl", (event.target?.result as string) ?? "");
    });
    reader.readAsDataURL(file);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (file) handleLogoFile(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleLogoFile(file);
  };

  const handleExport = async (format: ExportFormat) => {
    if (!hasContent) {
      toast.error("Add content before exporting");
      return;
    }
    if (qrError) {
      toast.error("Fix the QR content before exporting");
      return;
    }
    if (!qrCodeRef.current) return;

    try {
      if (format === "svg") {
        const svgBlob = await qrCodeRef.current.getRawData("svg");
        if (!svgBlob) return;
        downloadBlob(svgBlob as Blob, "qrcode.svg");
      } else {
        await qrCodeRef.current.download({
          name: "qrcode",
          extension: format as "png" | "jpeg" | "webp",
        });
      }
      toast.success(`QR Code downloaded as ${format.toUpperCase()}!`);
    } catch (error) {
      console.error("Export error:", error);
      toast.error("Failed to export QR code");
    }
  };

  const handleShare = async () => {
    if (!hasContent) {
      toast.error("Add content before sharing");
      return;
    }
    if (qrError) {
      toast.error("Fix the QR content before sharing");
      return;
    }
    if (!qrCodeRef.current) return;

    try {
      const blob = await qrCodeRef.current.getRawData("png");
      if (!blob) return;

      const file = new File([blob as Blob], "qrcode.png", {
        type: "image/png",
      });
      const canShareFiles =
        typeof navigator.canShare === "function" &&
        navigator.canShare({ files: [file] });

      if (navigator.share && canShareFiles) {
        await navigator.share({
          files: [file],
          title: "QR Code",
        });
        toast.success("Shared successfully!");
      } else {
        downloadBlob(blob as Blob, "qrcode.png");
        toast.info("Sharing is unavailable here. QR code downloaded instead.");
      }
    } catch (err) {
      if ((err as Error).name !== "AbortError") {
        toast.error("Sharing failed");
      }
    }
  };

  const handleCopyToClipboard = async () => {
    if (!hasContent) {
      toast.error("Add content before copying");
      return;
    }
    if (qrError) {
      toast.error("Fix the QR content before copying");
      return;
    }
    if (!qrCodeRef.current) return;

    try {
      const blob = await qrCodeRef.current.getRawData("png");
      if (!blob) return;

      await navigator.clipboard.write([
        new ClipboardItem({ "image/png": blob as Blob }),
      ]);
      toast.success("Copied to clipboard!");
    } catch {
      toast.error("Failed to copy to clipboard");
    }
  };

  const preview = (
    <>
      <div className="mx-auto w-fit max-w-full rounded-xl border border-border/70 bg-white p-3 shadow-sm">
        <div
          className="flex justify-center overflow-auto [&_canvas]:block [&_canvas]:h-auto [&_canvas]:max-w-full [&_svg]:block [&_svg]:h-auto [&_svg]:max-w-full"
          style={{ borderRadius: `${settings.borderRadius}px` }}
        >
          {hasContent ? (
            <div ref={qrRef} />
          ) : (
            <div
              className="mx-auto flex items-center justify-center px-6 text-center text-sm text-neutral-500"
              style={{
                width: Math.min(settings.width, 300),
                maxWidth: "100%",
                height: Math.min(settings.height, 300),
              }}
            >
              {isExpiring && !expiryLink
                ? "Create a temporary link to generate this QR"
                : "Add content to generate a QR code"}
            </div>
          )}
        </div>
      </div>

      {settings.contentType === "url" && (
        <div className="mt-3 rounded-xl border border-border/70 bg-background/60 p-3">
          <div className="mb-2 flex items-center gap-2">
            <Timer className="size-4 text-muted-foreground" />
            <h3 className="text-xs font-semibold">Link lifetime</h3>
          </div>

          <Select
            items={QR_EXPIRY_OPTIONS}
            value={settings.expiry}
            onValueChange={(value) => {
              if (value) updateSettings("expiry", value as QRExpiry);
            }}
          >
            <SelectTrigger
              id="qr-link-lifetime"
              aria-label="Link lifetime"
              className="w-full"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {QR_EXPIRY_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {settings.expiry !== "never" && (
            <div className="mt-2 space-y-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="w-full"
                onClick={handleCreateExpiryLink}
                disabled={
                  expiryState === "loading" || !settings.content.url.trim()
                }
              >
                {expiryState === "loading"
                  ? "Creating..."
                  : expiryLink
                    ? "Regenerate temporary link"
                    : "Create temporary link"}
              </Button>

              {expiryLink && (
                <>
                  <p className="text-xs text-muted-foreground">
                    Expires {new Date(expiryLink.expiresAt).toLocaleString()}.
                    The QR contains a Barcoda redirect link.
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="w-full"
                    onClick={handleCopyExpiryLink}
                  >
                    Copy temporary link
                  </Button>
                </>
              )}

              {expiryState === "error" && !expiryLink && (
                <p role="alert" className="text-xs text-destructive">
                  Could not create the link. Check the URL and try again.
                </p>
              )}

              {!expiryLink && expiryState !== "error" && (
                <p className="text-xs text-muted-foreground">
                  Create the link before you export this QR.
                </p>
              )}
            </div>
          )}
        </div>
      )}

      <div className="mt-3 flex flex-wrap justify-center gap-1">
        <DropdownMenu>
          <DropdownMenuTrigger
            disabled={!canUseQr}
            render={<Button size="sm" />}
          >
            <Download className="size-4" />
            Export
            <ChevronDown className="size-3.5" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="center">
            <DropdownMenuItem onClick={() => handleExport("png")}>
              PNG
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => handleExport("jpeg")}>
              JPEG
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => handleExport("webp")}>
              WebP
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => handleExport("svg")}>
              SVG
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <DropdownMenu>
          <DropdownMenuTrigger
            disabled={!canUseQr}
            render={<Button variant="outline" size="sm" />}
          >
            <Copy className="size-4" />
            Copy
            <ChevronDown className="size-3.5" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="center">
            <DropdownMenuItem onClick={() => handleCopyToClipboard()}>
              Copy as PNG
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={async () => {
                const blob = await qrCodeRef.current?.getRawData("svg");
                if (!blob) return;
                try {
                  await navigator.clipboard.write([
                    new ClipboardItem({ "image/svg+xml": blob as Blob }),
                  ]);
                  toast.success("Copied as SVG!");
                } catch {
                  downloadBlob(blob as Blob, "qrcode.svg");
                  toast.info(
                    "SVG copy is not supported here. Downloaded instead."
                  );
                }
              }}
            >
              Copy as SVG
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <Button
          variant="outline"
          size="sm"
          onClick={handleShare}
          disabled={!canUseQr}
        >
          <Share2 className="size-4" />
          Share
        </Button>
      </div>

      {qrError && (
        <p role="alert" className="mt-3 text-center text-sm text-destructive">
          {qrError}
        </p>
      )}

      {lowContrast && (
        <div
          role="alert"
          className="mt-3 flex items-start gap-2 rounded-xl border border-destructive/25 bg-destructive/5 p-3 text-xs text-destructive"
        >
          <AlertTriangle className="mt-0.5 size-4 shrink-0" />
          <p>
            Low contrast can stop scanners. Use darker dots or a lighter
            background.
          </p>
        </div>
      )}
    </>
  );

  const controls = (
    <>
      <WorkspaceSection
        title="Content"
        description="Choose what the code should open or share."
        className="lg:col-span-2"
      >
        <div className="grid gap-3 md:grid-cols-[minmax(0,11rem)_minmax(0,1fr)] md:items-start">
          <div className="space-y-2">
            <Label htmlFor="qr-content-type">Type</Label>
            <Select
              items={QR_CONTENT_TYPES}
              value={settings.contentType}
              onValueChange={(value) => {
                if (value)
                  updateSettings("contentType", value as QRContentType);
              }}
            >
              <SelectTrigger id="qr-content-type" className="w-full">
                <ContentTypeIcon className="size-4 text-muted-foreground" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {QR_CONTENT_TYPES.map((type) => {
                  const Icon = CONTENT_TYPE_ICONS[type.value];
                  return (
                    <SelectItem key={type.value} value={type.value}>
                      <Icon className="size-4 text-muted-foreground" />
                      {type.label}
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
          </div>

          <QRContentFields
            type={settings.contentType}
            values={settings.content}
            onChange={updateContent}
          />
        </div>
      </WorkspaceSection>

      <WorkspaceSection
        title="Size"
        description="Preview scales down. Export uses the full size."
        className="lg:col-span-2"
      >
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {PREVIEW_SIZES.map((size) => (
            <Button
              key={size}
              type="button"
              size="sm"
              variant={
                settings.width === size && settings.height === size
                  ? "default"
                  : "outline"
              }
              onClick={() => {
                updateSettings("width", size);
                updateSettings("height", size);
              }}
            >
              {size}px
            </Button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="space-y-2">
            <Label>
              Width{" "}
              <span className="font-mono text-muted-foreground">
                {settings.width}px
              </span>
            </Label>
            <Slider
              aria-label="QR width"
              value={[settings.width]}
              onValueChange={(values) => {
                const value = Array.isArray(values) ? values[0] : values;
                updateSettings("width", value);
              }}
              min={100}
              max={2048}
              step={10}
            />
          </div>
          <div className="space-y-2">
            <Label>
              Height{" "}
              <span className="font-mono text-muted-foreground">
                {settings.height}px
              </span>
            </Label>
            <Slider
              aria-label="QR height"
              value={[settings.height]}
              onValueChange={(values) => {
                const value = Array.isArray(values) ? values[0] : values;
                updateSettings("height", value);
              }}
              min={100}
              max={2048}
              step={10}
            />
          </div>
          <div className="space-y-2">
            <Label>
              Margin{" "}
              <span className="font-mono text-muted-foreground">
                {settings.margin}px
              </span>
            </Label>
            <Slider
              aria-label="QR margin"
              value={[settings.margin]}
              onValueChange={(values) => {
                const value = Array.isArray(values) ? values[0] : values;
                updateSettings("margin", value);
              }}
              min={0}
              max={50}
              step={1}
            />
          </div>
          <div className="space-y-2">
            <Label>
              Radius{" "}
              <span className="font-mono text-muted-foreground">
                {settings.borderRadius}px
              </span>
            </Label>
            <Slider
              aria-label="Preview corner radius"
              value={[settings.borderRadius]}
              onValueChange={(values) => {
                const value = Array.isArray(values) ? values[0] : values;
                updateSettings("borderRadius", value);
              }}
              min={0}
              max={50}
              step={1}
            />
          </div>
        </div>
      </WorkspaceSection>

      <WorkspaceSection
        title="Colors"
        description="Keep the code dark on a light background for reliable scans."
        className="lg:col-span-2"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <ColorField
            label="Background"
            value={settings.backgroundColor}
            onChange={(value) => updateSettings("backgroundColor", value)}
          />
          <ColorField
            label="Dots"
            value={settings.dotsColor}
            onChange={(value) => updateSettings("dotsColor", value)}
          />
          <ColorField
            label="Corner square"
            value={settings.cornerSquareColor}
            onChange={(value) => updateSettings("cornerSquareColor", value)}
          />
          <ColorField
            label="Corner dots"
            value={settings.cornerDotColor}
            onChange={(value) => updateSettings("cornerDotColor", value)}
          />
        </div>
      </WorkspaceSection>

      <WorkspaceSection
        title="Logo"
        description="Place your mark in the center. High error correction works best."
        action={
          <Switch
            checked={showLogo}
            onCheckedChange={(checked) => {
              setShowLogo(checked);
              if (!checked) updateSettings("imageUrl", "");
            }}
            aria-label="Add a logo to the QR code"
          />
        }
      >
        {!showLogo && (
          <p className="text-xs text-muted-foreground">
            Off. The center stays clear.
          </p>
        )}

        {showLogo && (
          <>
            <input
              ref={logoInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
            />
            <button
              type="button"
              aria-label="Upload a logo image"
              onClick={() => logoInputRef.current?.click()}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`flex w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed p-6 text-center transition-colors ${
                isDragging
                  ? "border-primary bg-primary/5"
                  : "border-border hover:border-primary/50"
              }`}
            >
              <ImageIcon className="size-7 text-muted-foreground" />
              <span className="text-sm font-medium">
                Drop an image or choose a file
              </span>
              <span className="text-xs text-muted-foreground">
                PNG, JPG, or SVG up to 10 MB
              </span>
            </button>

            <div className="space-y-2">
              <Label htmlFor="qr-logo-url">Or use an image URL</Label>
              <Input
                id="qr-logo-url"
                value={settings.imageUrl}
                onChange={(event) =>
                  updateSettings("imageUrl", event.target.value)
                }
                placeholder="https://example.com/logo.png"
              />
            </div>

            {settings.imageUrl && (
              <>
                <div className="flex items-center gap-3 rounded-xl border border-border/70 p-2">
                  {/* oxlint-disable-next-line next/no-img-element -- user-supplied logo URL */}
                  <img
                    src={settings.imageUrl}
                    alt="Logo preview"
                    className="size-10 rounded-lg object-contain"
                  />
                  <span className="min-w-0 flex-1 truncate text-xs text-muted-foreground">
                    Logo selected
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => updateSettings("imageUrl", "")}
                    className="text-destructive"
                  >
                    Remove
                  </Button>
                </div>

                <div className="space-y-2">
                  <Label>
                    Logo margin{" "}
                    <span className="font-mono text-muted-foreground">
                      {settings.imageMargin}px
                    </span>
                  </Label>
                  <Slider
                    aria-label="Logo margin"
                    value={[settings.imageMargin]}
                    onValueChange={(values) => {
                      const value = Array.isArray(values) ? values[0] : values;
                      updateSettings("imageMargin", value);
                    }}
                    min={0}
                    max={30}
                    step={1}
                  />
                </div>
              </>
            )}
          </>
        )}
      </WorkspaceSection>

      <WorkspaceSection
        title="Advanced"
        description="Fine tune dot shapes and error recovery."
        action={
          <Button
            type="button"
            variant="ghost"
            size="sm"
            aria-expanded={showAdvanced}
            onClick={() => setShowAdvanced(!showAdvanced)}
          >
            {showAdvanced ? "Hide" : "Show"}
            <ChevronDown
              className={`size-4 transition-transform ${
                showAdvanced ? "rotate-180" : ""
              }`}
            />
          </Button>
        }
      >
        {showAdvanced ? (
          <div className="animate-in slide-in-from-top-2 space-y-5">
            <div className="space-y-2">
              <Label>Dot style</Label>
              <div className="grid grid-cols-2 gap-2 xl:grid-cols-3">
                {DOT_TYPES.map((type) => (
                  <Button
                    key={type.value}
                    type="button"
                    size="sm"
                    aria-pressed={settings.dotType === type.value}
                    variant={
                      settings.dotType === type.value ? "default" : "outline"
                    }
                    onClick={() => updateSettings("dotType", type.value)}
                    className="text-xs"
                  >
                    {type.label}
                  </Button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label>Corner square</Label>
              <div className="grid grid-cols-2 gap-2 xl:grid-cols-3">
                {CORNER_SQUARE_TYPES.map((type) => (
                  <Button
                    key={type.value}
                    type="button"
                    size="sm"
                    aria-pressed={settings.cornerSquareType === type.value}
                    variant={
                      settings.cornerSquareType === type.value
                        ? "default"
                        : "outline"
                    }
                    onClick={() =>
                      updateSettings("cornerSquareType", type.value)
                    }
                  >
                    {type.label}
                  </Button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label>Corner dots</Label>
              <div className="grid grid-cols-2 gap-2">
                {CORNER_DOT_TYPES.map((type) => (
                  <Button
                    key={type.value}
                    type="button"
                    size="sm"
                    aria-pressed={settings.cornerDotType === type.value}
                    variant={
                      settings.cornerDotType === type.value
                        ? "default"
                        : "outline"
                    }
                    onClick={() => updateSettings("cornerDotType", type.value)}
                  >
                    {type.label}
                  </Button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label>Error correction</Label>
              <div className="grid grid-cols-2 gap-2">
                {ERROR_CORRECTION_LEVELS.map((level) => (
                  <Button
                    key={level.value}
                    type="button"
                    size="sm"
                    aria-pressed={settings.errorCorrectionLevel === level.value}
                    variant={
                      settings.errorCorrectionLevel === level.value
                        ? "default"
                        : "outline"
                    }
                    onClick={() =>
                      updateSettings(
                        "errorCorrectionLevel",
                        level.value as QRErrorCorrectionLevel
                      )
                    }
                    className="h-auto flex-col items-start gap-0.5 py-2"
                  >
                    <span>{level.label}</span>
                    <span className="text-[11px] font-normal opacity-70">
                      {level.percentage}
                    </span>
                  </Button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            Square dots and high recovery are good defaults for most codes.
          </p>
        )}
      </WorkspaceSection>
    </>
  );

  return (
    <Workspace
      title="QR code"
      description="Build a code for a link, Wi-Fi network, contact card, message, or call."
      action={
        <Button
          variant="outline"
          size="sm"
          onClick={resetSettings}
          className="ml-auto"
        >
          <RotateCcw className="size-4" />
          Reset
        </Button>
      }
      previewLabel="Live preview"
      preview={preview}
      controls={controls}
    />
  );
};
