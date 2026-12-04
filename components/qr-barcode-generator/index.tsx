"use client";

import * as React from "react";
import { Barcode, QrCode, Scan } from "lucide-react";
import { BarcodeGenerator } from "./barcode-generator";
import { QRCodeGenerator } from "./qr-generator";
import { CodeScanner } from "./code-scanner";
import { AppHeader } from "@/components/app-header";
import { BrandIcon } from "@/components/brand-icon";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";

type WorkspaceTab = "qrcode" | "barcode" | "scan";

const isWorkspaceTab = (value: string | null): value is WorkspaceTab =>
  value === "qrcode" || value === "barcode" || value === "scan";

export const QRBarcodeGenerator = () => {
  const [activeTab, setActiveTab] = React.useState<WorkspaceTab>("qrcode");

  React.useEffect(() => {
    try {
      const storedTab = localStorage.getItem("barcoda_tab");
      const legacyKind = localStorage.getItem("barcoda_generator");
      const legacyMode = localStorage.getItem("barcoda_mode");
      const legacyTab = localStorage.getItem("barcoda_activeTab");

      if (isWorkspaceTab(storedTab)) {
        setActiveTab(storedTab);
      } else {
        let nextTab: WorkspaceTab | null = null;

        if (legacyMode === "scan") {
          nextTab = "scan";
        } else if (isWorkspaceTab(legacyKind)) {
          nextTab = legacyKind;
        } else if (isWorkspaceTab(legacyTab)) {
          nextTab = legacyTab;
        }

        if (nextTab) {
          setActiveTab(nextTab);
          localStorage.setItem("barcoda_tab", nextTab);
        }
      }

      localStorage.removeItem("barcoda_generator");
      localStorage.removeItem("barcoda_mode");
      localStorage.removeItem("barcoda_activeTab");
    } catch {
      // ignore localStorage errors
    }
  }, []);

  const handleTabChange = (nextTab: WorkspaceTab) => {
    setActiveTab(nextTab);
    try {
      localStorage.setItem("barcoda_tab", nextTab);
    } catch {
      // ignore localStorage errors
    }
  };

  return (
    <div className="min-h-[100dvh] bg-background">
      <AppHeader />

      <main className="mx-auto w-full max-w-[1400px] px-4 pb-16 pt-6 sm:px-6 sm:pt-8 lg:px-8">
        <Tabs
          value={activeTab}
          onValueChange={(value) => {
            if (isWorkspaceTab(value)) handleTabChange(value);
          }}
          className="gap-0"
        >
          <div className="mb-5 flex flex-col gap-4 lg:mb-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="min-w-0">
              <h1 className="max-w-4xl text-balance text-3xl font-semibold tracking-tight md:text-4xl lg:text-5xl">
                Create a code. Scan it anywhere.
              </h1>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground md:mt-3 md:text-base">
                Build QR codes and barcodes, style them for print, and scan
                codes with a camera or image.
              </p>
            </div>

            <TabsList
              aria-label="Code tools"
              className="w-full border border-border/80 bg-muted/40 lg:w-fit lg:shrink-0"
            >
              <TabsTrigger value="qrcode">
                <QrCode className="size-4" />
                QR code
              </TabsTrigger>
              <TabsTrigger value="barcode">
                <Barcode className="size-4" />
                Barcode
              </TabsTrigger>
              <TabsTrigger value="scan">
                <Scan className="size-4" />
                Scan
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent
            value="qrcode"
            className="animate-in fade-in-0 duration-200"
          >
            <QRCodeGenerator />
          </TabsContent>
          <TabsContent
            value="barcode"
            className="animate-in fade-in-0 duration-200"
          >
            <BarcodeGenerator />
          </TabsContent>
          <TabsContent
            value="scan"
            className="animate-in fade-in-0 duration-200"
          >
            <CodeScanner />
          </TabsContent>
        </Tabs>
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
              rel="me noopener noreferrer"
              aria-label="LinkedIn"
              className="inline-flex size-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              <BrandIcon name="linkedin" className="size-4" />
            </a>
            <a
              href="https://www.instagram.com/krtclcdy/"
              target="_blank"
              rel="me noopener noreferrer"
              aria-label="Instagram"
              className="inline-flex size-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              <BrandIcon name="instagram" className="size-4" />
            </a>
            <a
              href="https://github.com/KurutoDenzeru/Barcoda"
              target="_blank"
              rel="me noopener noreferrer"
              aria-label="GitHub"
              className="inline-flex size-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              <BrandIcon name="github" className="size-4" />
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default QRBarcodeGenerator;
