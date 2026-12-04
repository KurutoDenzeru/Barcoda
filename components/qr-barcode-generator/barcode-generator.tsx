"use client";

import * as React from "react";
import JsBarcode from "jsbarcode";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  type BarcodeSettings,
  BARCODE_FORMATS,
  FONT_OPTIONS,
  defaultBarcodeSettings,
  mergeBarcodeSettings,
  type ExportFormat,
} from "./types";
import { type BarcodeFormat, validateBarcodeValue } from "@/lib/barcode";
import { usePersistedState } from "@/lib/use-persisted-state";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  ChevronDown,
  Copy,
  Download,
  Info,
  Italic,
  RotateCcw,
  Share2,
  Strikethrough,
  Underline,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import { downloadBlob } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Workspace, WorkspaceSection } from "@/components/workspace";
import { ColorField } from "@/components/color-field";

const FORMAT_TIPS: Record<BarcodeFormat, string> = {
  CODE128:
    "Flexible: letters, numbers, and symbols all work (e.g., HELLO-128).",
  CODE128A:
    "Uppercase letters, numbers, and control characters work well (e.g., ABC123).",
  CODE128C:
    "Digits only in even counts; great for numeric IDs (e.g., 12345678).",
  EAN13: "Use 12 digits; we append the checksum for you (13th digit optional).",
  EAN8: "Use 7 digits; checksum is auto-calculated (8th digit optional).",
  UPC: "Use 11 digits; we add the checksum to make 12 (12th optional if you have it).",
  CODE39: "Uppercase A-Z, 0-9, spaces, and - . $ / + % are allowed.",
  ITF14:
    "Use 13 digits; checksum produces 14 digits total (e.g., 1234567890123).",
  ITF: "Numeric only with an even number of digits (e.g., 123456).",
  MSI: "Numeric only; checksums are handled automatically (e.g., 123456).",
  MSI10: "Numeric only; single checksum is added for you (e.g., 123456).",
  MSI11: "Numeric only; single checksum is added for you (e.g., 123456).",
  MSI1010: "Numeric only; double checksum is added automatically.",
  MSI1110: "Numeric only; double checksum is added automatically.",
  pharmacode: "Numeric only for pharma codes (e.g., 1234).",
  codabar:
    "Start/end with A-D; digits and - $ : / . + are allowed in the middle.",
};

const getDefaultValueForFormat = (format: BarcodeFormat): string => {
  switch (format) {
    case "CODE128":
    case "CODE128A":
      return "HELLO-128";
    case "CODE128C":
      return "12345678";
    case "EAN13":
      return "123456789012";
    case "EAN8":
      return "1234567";
    case "UPC":
      return "12345678901";
    case "CODE39":
      return "CODE39";
    case "ITF14":
      return "01234567890123";
    case "ITF":
      return "12345678";
    case "MSI":
    case "MSI10":
    case "MSI11":
    case "MSI1010":
    case "MSI1110":
      return "123456";
    case "pharmacode":
      return "1234";
    case "codabar":
      return "A1234B";
    default:
      return "123456";
  }
};

export const BarcodeGenerator = () => {
  const [settings, setSettings] = usePersistedState<BarcodeSettings>(
    "barcoda_barcode_settings",
    defaultBarcodeSettings,
    mergeBarcodeSettings
  );
  const svgRef = React.useRef<SVGSVGElement>(null);
  const [generationError, setGenerationError] = React.useState<string | null>(
    null
  );
  const validation = React.useMemo(
    () => validateBarcodeValue(settings.format, settings.value),
    [settings.format, settings.value]
  );
  const formatTip = React.useMemo(
    () => FORMAT_TIPS[settings.format],
    [settings.format]
  );
  const hasValue =
    Boolean(settings.value) &&
    validation.variant !== "error" &&
    !generationError;

  const updateSettings = <K extends keyof BarcodeSettings>(
    key: K,
    value: BarcodeSettings[K]
  ) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const resetSettings = () => {
    setSettings(defaultBarcodeSettings);
    setGenerationError(null);
    toast.success("Barcode settings reset");
  };

  const generateBarcode = React.useCallback(() => {
    if (!svgRef.current) return;
    if (!settings.value || validation.variant === "error") {
      svgRef.current.innerHTML = "";
      setGenerationError(null);
      return;
    }

    try {
      setGenerationError(null);
      const fontStyle = [
        settings.textStyle.bold ? "bold" : "",
        settings.textStyle.italic ? "italic" : "",
      ]
        .filter(Boolean)
        .join(" ");

      JsBarcode(svgRef.current, settings.value, {
        format: settings.format,
        width: settings.width,
        height: settings.height,
        margin: settings.margin,
        background: settings.backgroundColor,
        lineColor: settings.lineColor,
        displayValue: settings.showText,
        font: settings.font,
        fontSize: settings.textSize.fontSize,
        fontOptions: fontStyle || "",
        textAlign: settings.textAlignment.position,
        textMargin: settings.textAlignment.margin,
      });

      const texts = svgRef.current.querySelectorAll("text");
      texts.forEach((text) => {
        text.style.display = settings.showText ? "" : "none";
        if (settings.font) text.style.fontFamily = settings.font;
        text.style.fontSize = `${settings.textSize.fontSize}px`;
        text.style.fontWeight = settings.textStyle.bold ? "bold" : "normal";
        text.style.fontStyle = settings.textStyle.italic ? "italic" : "normal";

        const decorations = [];
        if (settings.textStyle.underline) decorations.push("underline");
        if (settings.textStyle.strikethrough) decorations.push("line-through");
        text.style.textDecoration = decorations.length
          ? decorations.join(" ")
          : "none";

        const position = settings.textAlignment.position;
        if (position === "left") text.setAttribute("text-anchor", "start");
        else if (position === "center")
          text.setAttribute("text-anchor", "middle");
        else text.setAttribute("text-anchor", "end");
      });
    } catch {
      svgRef.current.innerHTML = "";
      setGenerationError(
        `This value cannot be encoded as ${settings.format}. Check the value and its checksum.`
      );
    }
  }, [settings, validation.variant]);

  React.useEffect(() => {
    generateBarcode();
  }, [generateBarcode]);

  const handlePresetChange = (preset: "small" | "medium" | "large") => {
    const sizes = { small: 14, medium: 20, large: 28 };
    updateSettings("textSize", {
      ...settings.textSize,
      preset,
      fontSize: sizes[preset],
    });
  };

  const handleFormatChange = (value: string | null) => {
    if (!value) return;
    const defaultVal = getDefaultValueForFormat(value as BarcodeFormat);
    updateSettings("format", value as BarcodeFormat);
    updateSettings("value", defaultVal);
  };

  const renderBarcodeImage = React.useCallback(
    (mimeType: string, quality = 0.95): Promise<Blob | null> => {
      if (!svgRef.current) return Promise.resolve(null);

      const svgData = new XMLSerializer().serializeToString(svgRef.current);
      const svgBlob = new Blob([svgData], {
        type: "image/svg+xml;charset=utf-8",
      });
      const url = URL.createObjectURL(svgBlob);

      // Promise.withResolvers needs Safari 17.4; this app supports Safari 16.4.
      return new Promise((resolve) => {
        const img = new Image();
        img.addEventListener("load", () => {
          const canvas = document.createElement("canvas");
          canvas.width = img.width * 2;
          canvas.height = img.height * 2;
          const ctx = canvas.getContext("2d");
          if (!ctx) {
            URL.revokeObjectURL(url);
            resolve(null);
            return;
          }
          ctx.scale(2, 2);
          ctx.drawImage(img, 0, 0);
          canvas.toBlob(
            (blob) => {
              URL.revokeObjectURL(url);
              resolve(blob);
            },
            mimeType,
            quality
          );
        });
        img.addEventListener("error", () => {
          URL.revokeObjectURL(url);
          resolve(null);
        });
        img.src = url;
      });
    },
    []
  );

  const handleExport = async (format: ExportFormat) => {
    if (!hasValue) {
      toast.error("Fix the barcode value before exporting");
      return;
    }
    if (!svgRef.current) return;

    if (format === "svg") {
      const svgData = new XMLSerializer().serializeToString(svgRef.current);
      const svgBlob = new Blob([svgData], {
        type: "image/svg+xml;charset=utf-8",
      });
      downloadBlob(svgBlob, "barcode.svg");
      toast.success("Barcode downloaded as SVG!");
      return;
    }

    const mimeTypes: Record<string, string> = {
      png: "image/png",
      jpeg: "image/jpeg",
      webp: "image/webp",
    };

    const blob = await renderBarcodeImage(mimeTypes[format]);
    if (!blob) {
      toast.error("Failed to export barcode");
      return;
    }
    downloadBlob(blob, `barcode.${format}`);
    toast.success(`Barcode downloaded as ${format.toUpperCase()}!`);
  };

  const handleCopySvg = async () => {
    if (!hasValue || !svgRef.current) return;

    const svgData = new XMLSerializer().serializeToString(svgRef.current);
    const svgBlob = new Blob([svgData], {
      type: "image/svg+xml;charset=utf-8",
    });

    try {
      await navigator.clipboard.write([
        new ClipboardItem({ "image/svg+xml": svgBlob }),
      ]);
      toast.success("Copied as SVG!");
    } catch {
      downloadBlob(svgBlob, "barcode.svg");
      toast.info("SVG copy is not supported here. Downloaded instead.");
    }
  };

  const handleShare = async () => {
    if (!hasValue) {
      toast.error("Fix the barcode value before sharing");
      return;
    }

    const blob = await renderBarcodeImage("image/png");
    if (!blob) {
      toast.error("Failed to prepare the barcode");
      return;
    }

    const file = new File([blob], "barcode.png", { type: "image/png" });
    const canShareFiles =
      typeof navigator.canShare === "function" &&
      navigator.canShare({ files: [file] });

    try {
      if (navigator.share && canShareFiles) {
        await navigator.share({ files: [file], title: "Barcode" });
        toast.success("Shared successfully!");
      } else {
        downloadBlob(blob, "barcode.png");
        toast.info("Sharing is unavailable here. Barcode downloaded instead.");
      }
    } catch (err) {
      if ((err as Error).name !== "AbortError") {
        toast.error("Sharing failed");
      }
    }
  };

  const handleCopyToClipboard = async () => {
    if (!hasValue) {
      toast.error("Fix the barcode value before copying");
      return;
    }

    const blob = await renderBarcodeImage("image/png");
    if (!blob) {
      toast.error("Failed to prepare the barcode");
      return;
    }

    try {
      await navigator.clipboard.write([
        new ClipboardItem({ "image/png": blob }),
      ]);
      toast.success("Copied to clipboard!");
    } catch {
      toast.error("Failed to copy to clipboard");
    }
  };

  const preview = (
    <>
      <div className="w-full overflow-auto rounded-xl border border-border/70 bg-white p-3 shadow-sm">
        {hasValue ? (
          <svg ref={svgRef} className="mx-auto block max-w-full" />
        ) : (
          <div className="flex min-h-40 items-center justify-center px-6 text-center text-sm text-neutral-500">
            {settings.value
              ? "Check the value and format to generate this barcode."
              : "Enter a value to generate a barcode."}
          </div>
        )}
      </div>

      <div className="mt-3 flex flex-wrap justify-center gap-1">
        <DropdownMenu>
          <DropdownMenuTrigger
            disabled={!hasValue}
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
            disabled={!hasValue}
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
            <DropdownMenuItem onClick={handleCopySvg}>
              Copy as SVG
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <Button
          variant="outline"
          size="sm"
          onClick={handleShare}
          disabled={!hasValue}
        >
          <Share2 className="size-4" />
          Share
        </Button>
      </div>

      {generationError && (
        <p role="alert" className="mt-3 text-center text-sm text-destructive">
          {generationError}
        </p>
      )}
    </>
  );

  const controls = (
    <>
      <WorkspaceSection
        title="Content"
        description="Enter a value and choose the symbology."
        className="lg:col-span-2"
      >
        <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_14rem] md:items-start">
          <div className="space-y-2">
            <div className="flex h-9 items-center gap-2">
              <Label htmlFor="barcode-value">Value</Label>
              <Tooltip>
                <TooltipTrigger
                  render={
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label="Format guidance"
                      className="text-muted-foreground"
                    />
                  }
                >
                  <Info className="size-4" />
                </TooltipTrigger>
                <TooltipContent
                  side="right"
                  align="start"
                  className="max-w-sm text-left"
                >
                  <p className="text-xs leading-relaxed">{formatTip}</p>
                </TooltipContent>
              </Tooltip>
            </div>
            <Input
              id="barcode-value"
              value={settings.value}
              onChange={(event) => updateSettings("value", event.target.value)}
              placeholder="Enter barcode value..."
              aria-invalid={validation.variant === "error"}
              className={
                validation.variant === "error"
                  ? "border-destructive focus-visible:ring-destructive/20"
                  : ""
              }
            />
            {validation.message && (
              <output
                className={`block text-xs ${
                  validation.variant === "error"
                    ? "text-destructive"
                    : "text-muted-foreground"
                }`}
              >
                {validation.message}
              </output>
            )}
          </div>

          <div className="space-y-2">
            <div className="flex h-9 items-center">
              <Label htmlFor="barcode-format">Format</Label>
            </div>
            <Select
              items={BARCODE_FORMATS}
              value={settings.format}
              onValueChange={(value) => handleFormatChange(value)}
            >
              <SelectTrigger id="barcode-format" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {BARCODE_FORMATS.map((format) => (
                  <SelectItem key={format.value} value={format.value}>
                    {format.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </WorkspaceSection>

      <WorkspaceSection
        title="Size"
        description="Bar width and height change the print footprint."
        className="lg:col-span-2"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="space-y-2">
            <Label>
              Bar width{" "}
              <span className="font-mono text-muted-foreground">
                {settings.width}
              </span>
            </Label>
            <Slider
              aria-label="Barcode bar width"
              value={[settings.width]}
              onValueChange={(values) => {
                const value = Array.isArray(values) ? values[0] : values;
                updateSettings("width", value);
              }}
              min={1}
              max={5}
              step={0.5}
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
              aria-label="Barcode height"
              value={[settings.height]}
              onValueChange={(values) => {
                const value = Array.isArray(values) ? values[0] : values;
                updateSettings("height", value);
              }}
              min={30}
              max={200}
              step={1}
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
              aria-label="Barcode margin"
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
        </div>
      </WorkspaceSection>

      <WorkspaceSection
        title="Colors"
        description="Use a dark line color on a light background."
        className="lg:col-span-2"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <ColorField
            label="Background"
            value={settings.backgroundColor}
            onChange={(value) => updateSettings("backgroundColor", value)}
          />
          <ColorField
            label="Line color"
            value={settings.lineColor}
            onChange={(value) => updateSettings("lineColor", value)}
          />
        </div>
      </WorkspaceSection>

      <WorkspaceSection
        title="Text"
        description="Show the encoded value under the bars."
        className="lg:col-span-2"
        action={
          <Switch
            checked={settings.showText}
            onCheckedChange={(checked) => updateSettings("showText", checked)}
            aria-label="Show barcode text"
          />
        }
      >
        {settings.showText ? (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Style</Label>
                <div className="flex gap-1">
                  <Button
                    type="button"
                    size="icon-sm"
                    aria-label="Bold"
                    aria-pressed={settings.textStyle.bold}
                    variant={settings.textStyle.bold ? "default" : "outline"}
                    onClick={() =>
                      updateSettings("textStyle", {
                        ...settings.textStyle,
                        bold: !settings.textStyle.bold,
                      })
                    }
                  >
                    <Bold className="size-4" />
                  </Button>
                  <Button
                    type="button"
                    size="icon-sm"
                    aria-label="Italic"
                    aria-pressed={settings.textStyle.italic}
                    variant={settings.textStyle.italic ? "default" : "outline"}
                    onClick={() =>
                      updateSettings("textStyle", {
                        ...settings.textStyle,
                        italic: !settings.textStyle.italic,
                      })
                    }
                  >
                    <Italic className="size-4" />
                  </Button>
                  <Button
                    type="button"
                    size="icon-sm"
                    aria-label="Underline"
                    aria-pressed={settings.textStyle.underline}
                    variant={
                      settings.textStyle.underline ? "default" : "outline"
                    }
                    onClick={() =>
                      updateSettings("textStyle", {
                        ...settings.textStyle,
                        underline: !settings.textStyle.underline,
                      })
                    }
                  >
                    <Underline className="size-4" />
                  </Button>
                  <Button
                    type="button"
                    size="icon-sm"
                    aria-label="Strikethrough"
                    aria-pressed={settings.textStyle.strikethrough}
                    variant={
                      settings.textStyle.strikethrough ? "default" : "outline"
                    }
                    onClick={() =>
                      updateSettings("textStyle", {
                        ...settings.textStyle,
                        strikethrough: !settings.textStyle.strikethrough,
                      })
                    }
                  >
                    <Strikethrough className="size-4" />
                  </Button>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Alignment</Label>
                <div className="flex gap-1">
                  {[
                    {
                      value: "left" as const,
                      icon: AlignLeft,
                      label: "Align left",
                    },
                    {
                      value: "center" as const,
                      icon: AlignCenter,
                      label: "Align center",
                    },
                    {
                      value: "right" as const,
                      icon: AlignRight,
                      label: "Align right",
                    },
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <Button
                        key={item.value}
                        type="button"
                        size="icon-sm"
                        aria-label={item.label}
                        aria-pressed={
                          settings.textAlignment.position === item.value
                        }
                        variant={
                          settings.textAlignment.position === item.value
                            ? "default"
                            : "outline"
                        }
                        onClick={() =>
                          updateSettings("textAlignment", {
                            ...settings.textAlignment,
                            position: item.value,
                          })
                        }
                      >
                        <Icon className="size-4" />
                      </Button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Font</Label>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {FONT_OPTIONS.map((font) => (
                  <Button
                    key={font}
                    type="button"
                    size="sm"
                    variant={settings.font === font ? "chipActive" : "chip"}
                    onClick={() => updateSettings("font", font)}
                    className="justify-start px-3"
                    style={{ fontFamily: font }}
                  >
                    {font}
                  </Button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <Label>Size preset</Label>
                <div className="mt-2 flex gap-2">
                  {(["small", "medium", "large"] as const).map((preset) => (
                    <Button
                      key={preset}
                      type="button"
                      size="sm"
                      aria-pressed={settings.textSize.preset === preset}
                      variant={
                        settings.textSize.preset === preset
                          ? "default"
                          : "outline"
                      }
                      onClick={() => handlePresetChange(preset)}
                      className="flex-1 capitalize"
                    >
                      {preset}
                    </Button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label>
                  Font size{" "}
                  <span className="font-mono text-muted-foreground">
                    {settings.textSize.fontSize}px
                  </span>
                </Label>
                <Slider
                  aria-label="Barcode font size"
                  value={[settings.textSize.fontSize]}
                  onValueChange={(values) => {
                    const value = Array.isArray(values) ? values[0] : values;
                    updateSettings("textSize", {
                      ...settings.textSize,
                      fontSize: value,
                      preset: "medium",
                    });
                  }}
                  min={8}
                  max={48}
                  step={1}
                />
              </div>

              <div className="space-y-2">
                <Label>
                  Text margin{" "}
                  <span className="font-mono text-muted-foreground">
                    {settings.textAlignment.margin}px
                  </span>
                </Label>
                <Slider
                  aria-label="Barcode text margin"
                  value={[settings.textAlignment.margin]}
                  onValueChange={(values) => {
                    const value = Array.isArray(values) ? values[0] : values;
                    updateSettings("textAlignment", {
                      ...settings.textAlignment,
                      margin: value,
                    });
                  }}
                  min={0}
                  max={20}
                  step={1}
                />
              </div>
            </div>
          </>
        ) : (
          <p className="text-sm text-muted-foreground">
            The barcode shows only the bars.
          </p>
        )}
      </WorkspaceSection>
    </>
  );

  return (
    <Workspace
      title="Barcode"
      description="Encode a value with the right symbology for retail, logistics, or internal IDs."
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
