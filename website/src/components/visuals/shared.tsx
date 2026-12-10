import type { ComponentType, CSSProperties, ReactNode } from "react";
import { cn } from "@pie/ui";

export type Icon = ComponentType<{ className?: string }>;

/** The bordered surface every section illustration sits on. Illustrations are decorative: the text beside them says the same. */
export function VisualFrame({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div aria-hidden="true" className={cn("relative overflow-hidden rounded-card border border-border bg-card p-5 sm:p-7", className)}>
      {children}
    </div>
  );
}

/** A small labelled pill with an icon, used inside illustrations. */
export function Chip({ icon: I, children, className, style, tone = "card" }: {
  icon?: Icon; children: ReactNode; className?: string; style?: CSSProperties; tone?: "card" | "ink" | "primary";
}) {
  return (
    <span
      style={style}
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-medium sm:text-xs",
        tone === "ink" && "border-white/15 bg-ink text-ink-foreground",
        tone === "card" && "border-border bg-background text-foreground",
        tone === "primary" && "border-primary/40 bg-primary/10 text-foreground",
        className,
      )}
    >
      {I && <I className="size-3.5 shrink-0 text-primary" />}
      {children}
    </span>
  );
}
