"use client";

import Image from "next/image";
import Link from "next/link";
import { Code } from "lucide-react";
import { ModeSwitcher, type AppMode } from "@/components/mode-switcher";
import { ThemeToggle } from "@/components/theme-toggle";

interface AppHeaderProps {
  activeMode: AppMode;
  onModeChange: (mode: AppMode) => void;
}

export function AppHeader({ activeMode, onModeChange }: AppHeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-border/80 bg-background/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2.5 rounded-lg outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
          aria-label="Barcoda home"
        >
          <Image
            src="/brand.webp"
            alt=""
            width={32}
            height={32}
            className="size-8 rounded-lg border border-border/60 object-cover"
          />
          <span className="text-base font-semibold tracking-tight">Barcoda</span>
        </Link>

        <div className="hidden md:block">
          <ModeSwitcher activeMode={activeMode} onModeChange={onModeChange} />
        </div>

        <div className="flex items-center gap-1">
          <a
            href="https://github.com/KurutoDenzeru/Barcoda"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Open the Barcoda GitHub repository"
            className="hidden size-10 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 sm:inline-flex"
          >
            <Code className="size-5" />
          </a>
          <ThemeToggle />
        </div>
      </div>

      <div className="border-t border-border/70 px-4 py-2 md:hidden">
        <ModeSwitcher
          activeMode={activeMode}
          onModeChange={onModeChange}
          variant="inline"
        />
      </div>
    </header>
  );
}
