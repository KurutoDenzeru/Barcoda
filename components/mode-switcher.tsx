"use client";

import { Barcode, QrCode, Scan } from "lucide-react";
import { cn } from "@/lib/utils";

export type AppTab = "qrcode" | "barcode" | "scan";

export const APP_TABS: {
  value: AppTab;
  label: string;
  icon: typeof QrCode;
}[] = [
  { value: "qrcode", label: "QR code", icon: QrCode },
  { value: "barcode", label: "Barcode", icon: Barcode },
  { value: "scan", label: "Scan", icon: Scan },
];

interface ModeSwitcherProps {
  activeTab: AppTab;
  onTabChange: (tab: AppTab) => void;
  variant?: "desktop" | "inline";
}

export function ModeSwitcher({
  activeTab,
  onTabChange,
  variant = "desktop",
}: ModeSwitcherProps) {
  if (variant === "inline") {
    return (
      <nav
        aria-label="Workspace modes"
        className="grid grid-cols-3 gap-1 rounded-xl border border-border/80 bg-muted/40 p-1"
      >
        {APP_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.value;
          return (
            <button
              key={tab.value}
              type="button"
              aria-pressed={active}
              onClick={() => onTabChange(tab.value)}
              className={cn(
                "flex h-9 items-center justify-center gap-1.5 rounded-lg px-2 text-sm font-medium transition-colors",
                active
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Icon className="size-4" />
              {tab.label}
            </button>
          );
        })}
      </nav>
    );
  }

  return (
    <nav
      aria-label="Workspace modes"
      className="inline-flex items-center gap-1 rounded-xl border border-border/80 bg-muted/40 p-1"
    >
      {APP_TABS.map((tab) => {
        const Icon = tab.icon;
        const active = activeTab === tab.value;
        return (
          <button
            key={tab.value}
            type="button"
            aria-pressed={active}
            onClick={() => onTabChange(tab.value)}
            className={cn(
              "inline-flex h-9 items-center gap-2 rounded-lg px-3.5 text-sm font-medium transition-colors",
              active
                ? "bg-card text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Icon className="size-4" />
            {tab.label}
          </button>
        );
      })}
    </nav>
  );
}
