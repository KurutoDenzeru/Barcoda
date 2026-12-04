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
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-border/70 px-4 py-4 sm:px-5">
        <div className="min-w-0">
          <h2 className="text-base font-semibold tracking-tight sm:text-lg">
            {title}
          </h2>
          <p className="mt-0.5 max-w-xl text-xs leading-relaxed text-muted-foreground sm:text-sm">
            {description}
          </p>
        </div>
        {action}
      </header>

      <div className="grid lg:grid-cols-[minmax(0,1fr)_21rem] xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div
          className={cn(
            "min-w-0 border-border/70",
            controlsFirst ? "order-1" : "order-2",
            "border-t lg:order-1 lg:border-t-0 lg:border-r"
          )}
        >
          <div className="p-3 sm:p-4">
            <h3 className="sr-only">{controlsLabel}</h3>
            <div className="grid grid-flow-dense grid-cols-1 gap-3 lg:grid-cols-2">
              {controls}
            </div>
          </div>
        </div>

        <aside
          className={cn(
            "min-w-0",
            controlsFirst ? "order-2" : "order-1",
            "lg:order-2 lg:self-center"
          )}
        >
          <div className="w-full p-3">
            <h3 className="mb-2 text-xs font-medium text-muted-foreground lg:text-center">
              {previewLabel}
            </h3>
            {preview}
          </div>
        </aside>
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
        "min-w-0 rounded-xl border border-border/70 bg-background/60 p-4",
        className
      )}
    >
      <div className="mb-3 flex items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold tracking-tight">{title}</h3>
          {description && (
            <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
              {description}
            </p>
          )}
        </div>
        {action}
      </div>
      <div className="space-y-3">{children}</div>
    </section>
  );
}
