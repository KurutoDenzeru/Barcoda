"use client";

import * as React from "react";
import { Html5Qrcode, Html5QrcodeSupportedFormats } from "html5-qrcode";
import { Button } from "@/components/ui/button";
import { Camera, Copy, ExternalLink, ScanLine, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Workspace, WorkspaceSection } from "@/components/workspace";

const clearScanner = (scanner: Html5Qrcode): void => {
  try {
    scanner.clear();
  } catch {
    // the scanner element may already be gone
  }
};

const isUrl = (text: string): boolean => {
  try {
    const url = new URL(text);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
};

const SUPPORTED_FORMATS: Html5QrcodeSupportedFormats[] = [
  Html5QrcodeSupportedFormats.QR_CODE,
  Html5QrcodeSupportedFormats.CODE_128,
  Html5QrcodeSupportedFormats.CODE_39,
  Html5QrcodeSupportedFormats.EAN_13,
  Html5QrcodeSupportedFormats.EAN_8,
  Html5QrcodeSupportedFormats.UPC_A,
  Html5QrcodeSupportedFormats.UPC_E,
  Html5QrcodeSupportedFormats.ITF,
  Html5QrcodeSupportedFormats.CODABAR,
];

interface ScanResult {
  text: string;
  format: string;
  timestamp: Date;
}

interface CameraScannerProps {
  onResult: (text: string, format: string) => void;
  onError: (message: string) => void;
}

const CameraScanner = ({ onResult, onError }: CameraScannerProps) => {
  const scannerRef = React.useRef<Html5Qrcode | null>(null);
  const handledRef = React.useRef(false);
  const [isStarting, setIsStarting] = React.useState(true);
  const elementId = React.useId().replace(/:/g, "");

  React.useEffect(() => {
    const scanner = new Html5Qrcode(elementId, {
      formatsToSupport: SUPPORTED_FORMATS,
      verbose: false,
    });
    scannerRef.current = scanner;
    let cancelled = false;

    scanner
      .start(
        { facingMode: "environment" },
        { fps: 10, qrbox: { width: 250, height: 250 } },
        (decodedText, result) => {
          if (cancelled || handledRef.current) return;
          handledRef.current = true;
          onResult(
            decodedText,
            result.result.format?.formatName ?? "Camera scan"
          );
        },
        () => {}
      )
      .catch(() => {
        if (!cancelled) {
          onError("Camera unavailable. Allow camera access, then try again.");
        }
      })
      .finally(() => {
        if (!cancelled) setIsStarting(false);
      });

    return () => {
      cancelled = true;
      scannerRef.current = null;
      try {
        scanner
          .stop()
          .catch(() => {})
          .finally(() => clearScanner(scanner));
      } catch {
        clearScanner(scanner);
      }
    };
  }, [elementId, onError, onResult]);

  return (
    <div className="space-y-2">
      <div
        id={elementId}
        className="aspect-square w-full overflow-hidden rounded-xl border border-border/70 bg-black [&_video]:size-full [&_video]:object-cover"
      />
      <p aria-live="polite" className="text-xs text-muted-foreground">
        {isStarting
          ? "Starting camera..."
          : "Point the camera at a QR code or barcode."}
      </p>
    </div>
  );
};

export const CodeScanner = () => {
  const [scanResult, setScanResult] = React.useState<ScanResult | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [isDragging, setIsDragging] = React.useState(false);
  const [isScanning, setIsScanning] = React.useState(false);
  const [showCamera, setShowCamera] = React.useState(false);
  const [sourceMode, setSourceMode] = React.useState<"camera" | "image">(
    "camera"
  );
  const scannerRef = React.useRef<Html5Qrcode | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleCameraResult = React.useCallback(
    (text: string, format: string) => {
      setScanResult({ text, format, timestamp: new Date() });
      setError(null);
      setIsScanning(false);
      setShowCamera(false);
      toast.success("Code scanned successfully!");
    },
    []
  );

  const handleCameraError = React.useCallback((message: string) => {
    setError(message);
    setShowCamera(false);
    toast.error("Could not start camera");
  }, []);

  React.useEffect(
    () => () => {
      try {
        scannerRef.current?.clear();
      } catch {
        // the hidden scanner element may already be gone
      }
      scannerRef.current = null;
    },
    []
  );

  const handleFileUpload = async (file: File) => {
    setError(null);
    setScanResult(null);
    setShowCamera(false);

    if (!file.type.startsWith("image/")) {
      setError("Choose an image file to scan.");
      toast.error("Invalid file type");
      return;
    }

    setIsScanning(true);
    try {
      if (!scannerRef.current) {
        scannerRef.current = new Html5Qrcode("qr-reader-hidden", {
          formatsToSupport: SUPPORTED_FORMATS,
          verbose: false,
        });
      }

      const result = await scannerRef.current.scanFileV2(file, true);
      setScanResult({
        text: result.decodedText,
        format: result.result.format?.formatName ?? "Image scan",
        timestamp: new Date(),
      });
      toast.success("Code scanned successfully!");
    } catch (scanError) {
      console.error("File scan error:", scanError);
      setError("No barcode or QR code found in that image.");
      toast.error("No code found in image");
    } finally {
      setIsScanning(false);
    }
  };

  const handleCopyResult = async () => {
    if (!scanResult) return;
    try {
      await navigator.clipboard.writeText(scanResult.text);
      toast.success("Copied to clipboard!");
    } catch {
      toast.error("Could not copy the result");
    }
  };

  const handleOpenUrl = () => {
    if (scanResult && isUrl(scanResult.text)) {
      window.open(scanResult.text, "_blank", "noopener,noreferrer");
    }
  };

  const handleClearResult = () => {
    setScanResult(null);
    setError(null);
    setIsScanning(false);
  };

  const handleSourceChange = (nextSource: "camera" | "image") => {
    setSourceMode(nextSource);
    setShowCamera(false);
    setError(null);
  };

  const preview = (
    <>
      {isScanning && (
        <output
          aria-live="polite"
          className="block rounded-xl border border-border/70 bg-background p-4"
        >
          <div className="flex items-center gap-3">
            <div className="size-10 shrink-0 rounded-xl bg-muted animate-pulse" />
            <div className="min-w-0 flex-1 space-y-2">
              <div className="h-3 w-24 rounded bg-muted animate-pulse" />
              <div className="h-3 w-full rounded bg-muted animate-pulse" />
              <div className="h-3 w-2/3 rounded bg-muted animate-pulse" />
            </div>
          </div>
          <p className="mt-3 text-sm text-muted-foreground">
            Reading the image...
          </p>
        </output>
      )}

      {error && !isScanning && (
        <div
          role="alert"
          className="rounded-xl border border-destructive/25 bg-destructive/5 p-4"
        >
          <div className="flex items-start gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-destructive/10">
              <X className="size-5 text-destructive" />
            </div>
            <div>
              <h3 className="text-sm font-medium text-destructive">
                Scan failed
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                {error}
              </p>
            </div>
          </div>
        </div>
      )}

      {scanResult && !isScanning && (
        <div
          aria-live="polite"
          className="rounded-xl border border-border/70 bg-background p-4 shadow-sm"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary">
                  {scanResult.format}
                </span>
                <span className="text-xs text-muted-foreground">
                  {scanResult.timestamp.toLocaleTimeString()}
                </span>
              </div>
              <p className="mt-3 break-all font-mono text-sm leading-relaxed">
                {scanResult.text}
              </p>
            </div>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={handleClearResult}
              aria-label="Clear result"
            >
              <X className="size-4" />
            </Button>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <Button size="sm" onClick={handleCopyResult}>
              <Copy className="size-4" />
              Copy
            </Button>
            {isUrl(scanResult.text) && (
              <Button variant="outline" size="sm" onClick={handleOpenUrl}>
                <ExternalLink className="size-4" />
                Open URL
              </Button>
            )}
          </div>
        </div>
      )}

      {!scanResult && !error && !isScanning && (
        <div className="flex min-h-64 flex-col items-center justify-center rounded-xl border border-border/70 bg-background/60 p-6 text-center">
          <div className="flex size-12 items-center justify-center rounded-xl bg-muted">
            <ScanLine className="size-6 text-muted-foreground" />
          </div>
          <h3 className="mt-3 text-sm font-medium">Nothing scanned yet</h3>
          <p className="mt-1 max-w-xs text-xs leading-relaxed text-muted-foreground">
            Use the camera or choose an image to read a QR code or barcode.
          </p>
        </div>
      )}
    </>
  );

  const sourcePanel =
    sourceMode === "camera" ? (
      showCamera ? (
        <div className="space-y-3">
          <div className="mx-auto w-full max-w-sm">
            <CameraScanner
              onResult={handleCameraResult}
              onError={handleCameraError}
            />
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="w-full sm:w-auto"
            onClick={() => setShowCamera(false)}
          >
            Stop camera
          </Button>
        </div>
      ) : (
        <div className="flex min-h-56 flex-col items-center justify-center rounded-xl border border-dashed border-border/80 bg-muted/20 p-6 text-center">
          <div className="flex size-12 items-center justify-center rounded-xl bg-muted">
            <Camera className="size-6 text-muted-foreground" />
          </div>
          <h4 className="mt-3 text-sm font-medium">Camera is off</h4>
          <p className="mt-1 max-w-xs text-xs leading-relaxed text-muted-foreground">
            Start the rear camera to scan a QR code or barcode.
          </p>
          <Button
            type="button"
            size="sm"
            className="mt-4"
            onClick={() => {
              setError(null);
              setShowCamera(true);
            }}
          >
            <Camera className="size-4" />
            Start camera
          </Button>
        </div>
      )
    ) : (
      <div className="space-y-2">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (file) void handleFileUpload(file);
          }}
          className="hidden"
        />
        <button
          type="button"
          aria-label="Upload an image to scan"
          onClick={() => fileInputRef.current?.click()}
          onDragEnter={(event) => {
            event.preventDefault();
            setIsDragging(true);
          }}
          onDragOver={(event) => {
            event.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(event) => {
            event.preventDefault();
            setIsDragging(false);
            const file = event.dataTransfer?.files?.[0];
            if (file) void handleFileUpload(file);
          }}
          className={cn(
            "flex min-h-56 w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed p-6 text-center transition-colors",
            isDragging
              ? "border-primary bg-primary/5"
              : "border-border hover:border-primary/50"
          )}
        >
          <Upload className="size-7 text-muted-foreground" />
          <span className="text-sm font-medium">
            Drop an image or choose a file
          </span>
          <span className="text-xs text-muted-foreground">
            PNG, JPG, or WebP
          </span>
        </button>
      </div>
    );

  const controls = (
    <WorkspaceSection
      title="Source"
      description="Use the camera or choose an image."
      className="lg:col-span-2"
    >
      <div className="grid gap-4 md:grid-cols-[14rem_minmax(0,1fr)] md:items-start">
        <div className="space-y-3">
          <div className="grid gap-2 sm:grid-cols-2 md:grid-cols-1">
            <Button
              type="button"
              variant={sourceMode === "camera" ? "default" : "outline"}
              aria-pressed={sourceMode === "camera"}
              className="w-full justify-start"
              onClick={() => handleSourceChange("camera")}
            >
              <Camera className="size-4" />
              Camera
            </Button>
            <Button
              type="button"
              variant={sourceMode === "image" ? "default" : "outline"}
              aria-pressed={sourceMode === "image"}
              className="w-full justify-start"
              onClick={() => handleSourceChange("image")}
            >
              <Upload className="size-4" />
              Image
            </Button>
          </div>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Scans run in your browser. Nothing is uploaded.
          </p>
        </div>

        <div className="min-w-0">{sourcePanel}</div>
      </div>
    </WorkspaceSection>
  );

  return (
    <>
      <Workspace
        title="Scan"
        description="Read a QR code or barcode from your camera or an image."
        previewLabel="Result"
        mobileOrder="controls-first"
        preview={preview}
        controls={controls}
      />
      <div id="qr-reader-hidden" className="hidden" />
    </>
  );
};
