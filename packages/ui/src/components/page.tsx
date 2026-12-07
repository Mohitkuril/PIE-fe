// Page building blocks shared by PIE and PIE Hire, so every screen has the same spacing, type sizes and cards.
import { useEffect, type ComponentType, type ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import { cn } from "../lib/utils";
import { PAGE_FRAME } from "./page-style";

type IconType = ComponentType<{ className?: string }>;

/** Shared frame (PAGE_FRAME: sidebar gap and width), vertical rhythm and entrance animation for a workspace screen. */
export function Page({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn(PAGE_FRAME, "space-y-6 animate-fade-in", className)}>{children}</div>;
}

/**
 * Screen title (h1), one-line description and optional actions on the right, in one row as wide as the
 * content below it (on a phone the actions drop under the title).
 * A plain-text title also becomes the browser tab title; `back` adds a "Back to ..." link above it and
 * `eyebrow` a small mono label (for example the product name) above the title.
 */
export function PageHeader({ title, description, actions, back, eyebrow }: {
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  back?: { label: string; onClick: () => void };
  eyebrow?: ReactNode;
}) {
  useEffect(() => {
    if (typeof title === "string") document.title = `${title} · PIE`;
  }, [title]);
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {back && (
          <button
            type="button"
            onClick={back.onClick}
            className="mb-2 inline-flex cursor-pointer items-center gap-1.5 rounded-sm text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            {back.label}
          </button>
        )}
        {eyebrow && <p className="label-mono mb-2 text-primary">{eyebrow}</p>}
        <h1 className="font-display text-[28px] font-semibold leading-tight tracking-tight text-foreground sm:text-[32px]">{title}</h1>
        {description && <p className="mt-1.5 max-w-2xl text-[15px] leading-relaxed text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

/** Bordered card with an optional header row; use for tables, charts and lists. */
export function SectionCard({ title, description, actions, className, children }: {
  title?: ReactNode; description?: ReactNode; actions?: ReactNode; className?: string; children: ReactNode;
}) {
  return (
    <section className={cn("overflow-hidden rounded-card border border-border bg-card shadow-card", className)}>
      {(title || actions) && (
        <div className="flex items-center justify-between gap-3 border-b border-border px-6 py-4">
          <div className="min-w-0">
            {title && <h2 className="font-display text-lg font-semibold text-foreground">{title}</h2>}
            {description && <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>}
          </div>
          {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
        </div>
      )}
      {children}
    </section>
  );
}

/** One headline number. Shows a skeleton while loading and "—" when the value is missing. */
export function StatCard({ label, value, icon: Icon, hint, loading }: {
  label: string; value: ReactNode; icon?: IconType; hint?: ReactNode; loading?: boolean;
}) {
  const shown = value === null || value === undefined || value === "" ? "—" : value;
  return (
    <div className="rounded-card border border-border bg-card p-5 shadow-card">
      <div className="flex items-center justify-between gap-2">
        <p className="label-mono text-muted-foreground">{label}</p>
        {Icon && (
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-secondary text-foreground">
            <Icon className="h-4 w-4" aria-hidden="true" />
          </span>
        )}
      </div>
      <div className="mt-3 min-h-9">
        {loading ? <div className="h-8 w-20 animate-pulse rounded-md bg-muted" /> : <p className="font-display text-[32px] font-semibold leading-none tracking-tight text-foreground tabular-nums">{shown}</p>}
      </div>
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

/** Responsive grid for StatCards (1 / 2 / 4 columns). */
export function StatGrid({ children }: { children: ReactNode }) {
  return <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">{children}</div>;
}

/**
 * The signature navy panel. Use once per screen for its headline: a live pulse, a decision, a balance.
 * `eyebrow` is a mono label, `title` the headline and `actions` sit top right.
 */
export function InkPanel({ eyebrow, title, description, actions, className, children, labelledBy }: {
  eyebrow?: ReactNode; title?: ReactNode; description?: ReactNode; actions?: ReactNode; className?: string; children?: ReactNode; labelledBy?: string;
}) {
  return (
    <section aria-labelledby={labelledBy} className={cn("overflow-hidden rounded-card bg-ink text-ink-foreground shadow-card", className)}>
      {(eyebrow || title || actions) && (
        <div className="flex flex-wrap items-end justify-between gap-4 px-6 pt-6 sm:px-8">
          <div className="min-w-0">
            {eyebrow && <p className="label-mono text-ink-muted">{eyebrow}</p>}
            {title && <h2 id={labelledBy} className="mt-2 font-display text-2xl font-semibold leading-tight sm:text-[28px]">{title}</h2>}
            {description && <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-muted">{description}</p>}
          </div>
          {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
        </div>
      )}
      {children}
    </section>
  );
}

export type Metric = {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  /** "warn" paints the value red, for example an empty balance. */
  tone?: "warn";
  onClick?: () => void;
  testId?: string;
};

/**
 * A row of headline numbers split by hairlines: two per row on small screens, one row on large ones.
 * `tone="ink"` sits inside an InkPanel; `tone="card"` inside a SectionCard. Missing values show "—";
 * `loading` shows a placeholder bar instead of the values.
 */
export function MetricGrid({ items, tone = "card", loading, className }: { items: Metric[]; tone?: "ink" | "card"; loading?: boolean; className?: string }) {
  const ink = tone === "ink";
  return (
    <div
      className={cn(
        "grid grid-cols-2 gap-px lg:grid-flow-col lg:grid-cols-none lg:auto-cols-fr [&>*:last-child:nth-child(odd)]:col-span-2 lg:[&>*:last-child:nth-child(odd)]:col-span-1",
        ink ? "border-t border-white/10 bg-white/10" : "bg-border",
        className,
      )}
    >
      {items.map((m) => {
        const cell = cn(
          "block px-6 py-5 text-left sm:px-8",
          ink ? "bg-ink" : "bg-card",
          m.onClick && cn("cursor-pointer transition-colors duration-150", ink ? "hover:bg-[hsl(var(--ink)/0.85)]" : "hover:bg-secondary/60"),
        );
        const body = (
          <>
            <span className={cn("label-mono block", ink ? "text-ink-muted" : "text-muted-foreground")}>{m.label}</span>
            <span
              className={cn(
                "mt-2 block font-display text-[32px] font-semibold leading-none tracking-tight tabular-nums",
                m.tone === "warn" && (ink ? "text-red-300" : "text-destructive-text"),
              )}
            >
              {loading
                ? <span className={cn("block h-8 w-16 animate-pulse rounded-md", ink ? "bg-white/10" : "bg-muted")} aria-hidden="true" />
                : m.value === null || m.value === undefined || m.value === "" ? "—" : m.value}
            </span>
            {m.hint && <span className={cn("mt-2 block font-mono text-xs", ink ? "text-ink-muted" : "text-muted-foreground")}>{m.hint}</span>}
          </>
        );
        return m.onClick ? (
          <button key={m.label} type="button" onClick={m.onClick} className={cell} data-testid={m.testId}>{body}</button>
        ) : (
          <div key={m.label} className={cell} data-testid={m.testId}>{body}</div>
        );
      })}
    </div>
  );
}
