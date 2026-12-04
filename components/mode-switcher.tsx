"use client";

import { QrCode, Scan } from "lucide-react";
import { cn } from "@/lib/utils";

export type AppMode = "generate" | "scan";

export const APP_MODES: {
  value: AppMode;
  label: string;
  icon: typeof QrCode;
}[] = [
  { value: "generate", label: "Generate", icon: QrCode },
  { value: "scan", label: "Scan", icon: Scan },
];

interface ModeSwitcherProps {
  activeMode: AppMode;
  onModeChange: (mode: AppMode) => void;
  variant?: "desktop" | "inline";
}

export function ModeSwitcher({
  activeMode,
  onModeChange,
  variant = "desktop",
}: ModeSwitcherProps) {
  if (variant === "inline") {
    return (
      <nav
        aria-label="Workspace modes"
        className="grid grid-cols-2 gap-1 rounded-xl border border-border/80 bg-muted/40 p-1"
      >
        {APP_MODES.map((mode) => {
          const Icon = mode.icon;
          const active = activeMode === mode.value;
          return (
            <button
              key={mode.value}
              type="button"
              aria-pressed={active}
              onClick={() => onModeChange(mode.value)}
              className={cn(
                "flex h-9 items-center justify-center gap-1.5 rounded-lg px-2 text-sm font-medium transition-colors",
                active
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Icon className="size-4" />
              {mode.label}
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
      {APP_MODES.map((mode) => {
        const Icon = mode.icon;
        const active = activeMode === mode.value;
        return (
          <button
            key={mode.value}
            type="button"
            aria-pressed={active}
            onClick={() => onModeChange(mode.value)}
            className={cn(
              "inline-flex h-9 items-center gap-2 rounded-lg px-4 text-sm font-medium transition-colors",
              active
                ? "bg-card text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Icon className="size-4" />
            {mode.label}
          </button>
        );
      })}
    </nav>
  );
}
