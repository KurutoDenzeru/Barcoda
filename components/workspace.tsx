import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface WorkspaceProps {
  title: string;
  description: string;
  action?: ReactNode;
  controls: ReactNode;
  preview: ReactNode;
  previewLabel?: string;
  controlsLabel?: string;
  mobileOrder?: "preview-first" | "controls-first";
}

export function Workspace({
  title,
  description,
  action,
  controls,
  preview,
  previewLabel = "Preview",
  controlsLabel = "Settings",
  mobileOrder = "preview-first",
}: WorkspaceProps) {
  const controlsFirst = mobileOrder === "controls-first";

  return (
    <section
      suppressHydrationWarning
      className="overflow-hidden rounded-2xl border border-border/80 bg-card shadow-sm"
    >
      <header className="flex flex-wrap items-start justify-between gap-4 border-b border-border/70 px-5 py-5 sm:px-6">
        <div className="min-w-0">
          <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            {description}
          </p>
        </div>
        {action}
      </header>

      <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)]">
        <div
          className={cn(
            "border-border/70",
            controlsFirst ? "order-1" : "order-2",
            "border-t lg:order-1 lg:border-t-0 lg:border-r"
          )}
        >
          <div className="p-5 sm:p-6">
            <h3 className="sr-only">{controlsLabel}</h3>
            {controls}
          </div>
        </div>

        <div
          className={cn(
            "bg-muted/25",
            controlsFirst ? "order-2" : "order-1",
            "lg:order-2"
          )}
        >
          <div className="p-5 sm:p-6">
            <div className="lg:sticky lg:top-20">
              <h3 className="mb-4 text-sm font-medium text-muted-foreground">
                {previewLabel}
              </h3>
              {preview}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

interface WorkspaceSectionProps {
  title: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function WorkspaceSection({
  title,
  description,
  action,
  children,
  className,
}: WorkspaceSectionProps) {
  return (
    <section
      suppressHydrationWarning
      className={cn(
        "border-b border-border/70 py-6 first:pt-0 last:border-b-0 last:pb-0",
        className
      )}
    >
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold tracking-tight">{title}</h3>
          {description && (
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              {description}
            </p>
          )}
        </div>
        {action}
      </div>
      <div className="space-y-4">{children}</div>
    </section>
  );
}
