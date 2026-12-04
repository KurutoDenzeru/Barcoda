"use client";

import Link from "next/link";
import { ArrowUp, ArrowUpRight } from "lucide-react";
import { BrandIcon, type BrandName } from "@/components/brand-icon";

type WorkspaceTab = "qrcode" | "barcode" | "scan";

interface SiteFooterProps {
  onSelectTab: (tab: WorkspaceTab) => void;
}

const TOOL_LINKS: { label: string; tab: WorkspaceTab }[] = [
  { label: "QR code", tab: "qrcode" },
  { label: "Barcode", tab: "barcode" },
  { label: "Scan", tab: "scan" },
];

const PROJECT_LINKS = [
  {
    label: "Source",
    href: "https://github.com/KurutoDenzeru/Barcoda",
  },
  {
    label: "Contributing",
    href: "https://github.com/KurutoDenzeru/Barcoda/blob/master/Contributing.md",
  },
  {
    label: "License",
    href: "https://github.com/KurutoDenzeru/Barcoda/blob/master/LICENSE",
  },
];

const SOCIAL_LINKS: { label: string; href: string; icon: BrandName }[] = [
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/kurtcalacday/",
    icon: "linkedin",
  },
  {
    label: "Instagram",
    href: "https://www.instagram.com/krtclcdy/",
    icon: "instagram",
  },
  {
    label: "GitHub",
    href: "https://github.com/KurutoDenzeru",
    icon: "github",
  },
];

const linkClass =
  "group inline-flex w-fit items-center gap-1.5 rounded-md text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none";

const columnTitleClass = "text-xs font-medium tracking-wide text-foreground";

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: "smooth" });
}

export function SiteFooter({ onSelectTab }: SiteFooterProps) {
  return (
    <footer className="relative overflow-hidden border-t border-border/70">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-40 mx-auto h-64 max-w-3xl rounded-full bg-primary/5 blur-3xl"
      />

      <div className="relative mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 py-10 lg:flex-row lg:items-end lg:justify-between lg:py-14">
          <div className="min-w-0">
            <p className="text-[clamp(2.75rem,7vw,5rem)] font-semibold leading-[0.9] tracking-tighter">
              Barcoda
            </p>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-muted-foreground">
              QR codes, barcodes, and a scanner that runs in your browser. Free,
              open source, and ready for print.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={scrollToTop}
              className="group inline-flex h-10 items-center gap-1.5 rounded-full border border-border/80 px-4 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
            >
              Back to top
              <ArrowUp className="size-3.5 transition-transform duration-300 group-hover:-translate-y-0.5" />
            </button>

            <Link
              href="https://github.com/KurutoDenzeru/Barcoda"
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex h-10 items-center gap-2 rounded-full bg-foreground px-4 text-sm font-medium text-background transition-opacity hover:opacity-90 focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
            >
              <BrandIcon name="github" className="size-4" />
              View source
              <ArrowUpRight className="size-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-8 border-t border-border/70 py-8 sm:grid-cols-3 sm:gap-6 lg:gap-10">
          <nav aria-label="Code tools" className="space-y-3">
            <h2 className={columnTitleClass}>Tools</h2>
            <ul className="space-y-2">
              {TOOL_LINKS.map((tool) => (
                <li key={tool.tab}>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectTab(tool.tab);
                      scrollToTop();
                    }}
                    className={linkClass}
                  >
                    {tool.label}
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Project" className="space-y-3">
            <h2 className={columnTitleClass}>Project</h2>
            <ul className="space-y-2">
              {PROJECT_LINKS.map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={linkClass}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="col-span-2 space-y-3 sm:col-span-1">
            <h2 className={columnTitleClass}>Elsewhere</h2>
            <ul className="flex flex-wrap items-center gap-1">
              {SOCIAL_LINKS.map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    target="_blank"
                    rel="me noopener noreferrer"
                    aria-label={item.label}
                    className="group inline-flex size-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
                  >
                    <BrandIcon
                      name={item.icon}
                      className="size-4 transition-transform duration-300 group-hover:scale-110"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex flex-col gap-2 border-t border-border/70 py-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 Barcoda. KurutoDenzeru. All rights reserved.</p>
          <p>Built with Next.js, Tailwind, and shadcn/ui. MIT licensed.</p>
        </div>
      </div>
    </footer>
  );
}
