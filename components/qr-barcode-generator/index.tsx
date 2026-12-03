"use client";

import * as React from "react";
import { BarcodeGenerator } from "./barcode-generator";
import { QRCodeGenerator } from "./qr-generator";
import { CodeScanner } from "./code-scanner";
import { Briefcase, Camera, Code } from "lucide-react";
import { AppHeader } from "@/components/app-header";
import type { AppTab } from "@/components/mode-switcher";

const VALID_TABS: readonly AppTab[] = ["qrcode", "barcode", "scan"];

const isAppTab = (value: string): value is AppTab =>
  (VALID_TABS as readonly string[]).includes(value);

export const QRBarcodeGenerator = () => {
  const [activeTab, setActiveTab] = React.useState<AppTab>("qrcode");

  React.useEffect(() => {
    try {
      const stored = localStorage.getItem("barcoda_activeTab");
      if (stored && isAppTab(stored)) {
        setActiveTab(stored);
      }
    } catch {
      // ignore localStorage errors
    }
  }, []);

  const handleTabChange = (tab: AppTab) => {
    setActiveTab(tab);
    try {
      localStorage.setItem("barcoda_activeTab", tab);
    } catch {
      // ignore localStorage errors
    }
  };

  const renderWorkspace = () => {
    switch (activeTab) {
      case "qrcode":
        return <QRCodeGenerator />;
      case "barcode":
        return <BarcodeGenerator />;
      case "scan":
        return <CodeScanner />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-[100dvh] bg-background">
      <AppHeader activeTab={activeTab} onTabChange={handleTabChange} />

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
          key={activeTab}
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
