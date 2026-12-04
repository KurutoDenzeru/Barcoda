"use client";

import * as React from "react";
import { Barcode, Briefcase, Camera, Code, QrCode } from "lucide-react";
import { BarcodeGenerator } from "./barcode-generator";
import { QRCodeGenerator } from "./qr-generator";
import { CodeScanner } from "./code-scanner";
import { AppHeader } from "@/components/app-header";
import type { AppMode } from "@/components/mode-switcher";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";

type GeneratorKind = "qrcode" | "barcode";

const isAppMode = (value: string | null): value is AppMode =>
  value === "generate" || value === "scan";

const isGeneratorKind = (value: string | null): value is GeneratorKind =>
  value === "qrcode" || value === "barcode";

export const QRBarcodeGenerator = () => {
  const [mode, setMode] = React.useState<AppMode>("generate");
  const [kind, setKind] = React.useState<GeneratorKind>("qrcode");

  React.useEffect(() => {
    try {
      const storedMode = localStorage.getItem("barcoda_mode");
      const storedKind = localStorage.getItem("barcoda_generator");

      if (isAppMode(storedMode)) {
        setMode(storedMode);
      }
      if (isGeneratorKind(storedKind)) {
        setKind(storedKind);
      }

      if (!isAppMode(storedMode)) {
        const legacyTab = localStorage.getItem("barcoda_activeTab");
        if (legacyTab === "scan") {
          setMode("scan");
        } else if (isGeneratorKind(legacyTab)) {
          setMode("generate");
          setKind(legacyTab);
        }
        localStorage.removeItem("barcoda_activeTab");
      }
    } catch {
      // ignore localStorage errors
    }
  }, []);

  const handleModeChange = (nextMode: AppMode) => {
    setMode(nextMode);
    try {
      localStorage.setItem("barcoda_mode", nextMode);
    } catch {
      // ignore localStorage errors
    }
  };

  const handleKindChange = (nextKind: GeneratorKind) => {
    setKind(nextKind);
    try {
      localStorage.setItem("barcoda_generator", nextKind);
    } catch {
      // ignore localStorage errors
    }
  };

  const renderWorkspace = () => {
    if (mode === "scan") return <CodeScanner />;

    return (
      <Tabs
        value={kind}
        onValueChange={(value) => {
          if (isGeneratorKind(value)) handleKindChange(value);
        }}
        className="gap-0"
      >
        <TabsList className="mb-4 self-start border border-border/80 bg-muted/40">
          <TabsTrigger value="qrcode">
            <QrCode className="size-4" />
            QR code
          </TabsTrigger>
          <TabsTrigger value="barcode">
            <Barcode className="size-4" />
            Barcode
          </TabsTrigger>
        </TabsList>
        <TabsContent value="qrcode">
          <QRCodeGenerator />
        </TabsContent>
        <TabsContent value="barcode">
          <BarcodeGenerator />
        </TabsContent>
      </Tabs>
    );
  };

  return (
    <div className="min-h-[100dvh] bg-background">
      <AppHeader activeMode={mode} onModeChange={handleModeChange} />

      <main className="mx-auto w-full max-w-[1400px] px-4 pb-16 pt-8 sm:px-6 lg:px-8">
        <div className="mb-8 md:mb-10">
          <h1 className="max-w-2xl text-balance text-3xl font-semibold tracking-tight md:text-4xl lg:text-5xl">
            Create a code. Scan it anywhere.
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground md:text-base">
            Build QR codes and barcodes, style them for print, and scan codes
            with a camera or image.
          </p>
        </div>

        <div
          key={mode}
          className="animate-in fade-in-0 slide-in-from-bottom-2 duration-300"
        >
          {renderWorkspace()}
        </div>
      </main>

      <footer className="border-t border-border/80">
        <div className="mx-auto flex max-w-[1400px] flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p className="text-xs text-muted-foreground">
            <span className="font-medium text-foreground">Barcoda</span>
            <span className="mx-2 text-border" aria-hidden="true">
              /
            </span>
            MIT licensed. Built by Kurt Calacday.
          </p>

          <div className="flex items-center gap-1">
            <a
              href="https://www.linkedin.com/in/kurtcalacday/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              className="inline-flex size-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              <Briefcase className="size-4" />
            </a>
            <a
              href="https://www.instagram.com/krtclcdy/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="inline-flex size-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              <Camera className="size-4" />
            </a>
            <a
              href="https://github.com/KurutoDenzeru/Barcoda"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              className="inline-flex size-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              <Code className="size-4" />
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default QRBarcodeGenerator;
