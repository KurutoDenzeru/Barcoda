import Image from "next/image";
import Link from "next/link";
import { BrandIcon } from "@/components/brand-icon";
import { ThemeToggle } from "@/components/theme-toggle";

export function AppHeader() {
  return (
    <header className="pointer-events-none sticky top-0 z-40 flex justify-center px-4 pt-4 sm:px-6 lg:px-8">
      <div className="pointer-events-auto flex h-14 items-center gap-1 rounded-full border border-border/70 bg-background/80 px-2 shadow-sm backdrop-blur-xl">
        <Link
          href="/"
          className="flex items-center gap-2.5 rounded-full py-1 pl-2 pr-3 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          <Image
            src="/brand.webp"
            alt=""
            width={28}
            height={28}
            className="size-7 rounded-full border border-border/60 object-cover"
          />
          <span className="text-sm font-semibold tracking-tight">Barcoda</span>
        </Link>

        <span aria-hidden="true" className="h-4 w-px bg-border" />

        <a
          href="https://github.com/KurutoDenzeru/Barcoda"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Barcoda on GitHub"
          className="inline-flex h-10 items-center gap-2 rounded-full px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          <BrandIcon name="github" className="size-4" />
          <span className="hidden sm:inline">GitHub</span>
        </a>

        <ThemeToggle />
      </div>
    </header>
  );
}
