// Loading, empty and error states shared by every PIE and PIE Hire screen.
import type { ComponentType, ReactNode } from "react";
import { AlertTriangle, Inbox, RotateCw } from "lucide-react";
import { Button } from "./button";
import { Skeleton } from "./skeleton";
import { cn } from "../lib/utils";

type IconType = ComponentType<{ className?: string }>;

/** Placeholder rows shaped like a table while its data loads. */
export function TableSkeleton({ rows = 5, columns = 4 }: { rows?: number; columns?: number }) {
  return (
    <div role="status" aria-label="Loading" className="divide-y divide-border">
      {Array.from({ length: rows }, (_, r) => (
        <div key={r} className="grid gap-4 px-(--panel-gutter) py-4" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
          {Array.from({ length: columns }, (_, c) => <Skeleton key={c} className={cn("h-4", c === 0 ? "w-3/4" : "w-1/2")} />)}
        </div>
      ))}
    </div>
  );
}

/** Placeholder blocks for a page section (cards, charts) while it loads. */
export function BlockSkeleton({ count = 4, className }: { count?: number; className?: string }) {
  return (
    <div role="status" aria-label="Loading" className={cn("grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4", className)}>
      {Array.from({ length: count }, (_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)}
    </div>
  );
}

/** Nothing to show yet: say why, and offer the next step when there is one. */
export function EmptyState({ icon: Icon = Inbox, title, description, action, className }: {
  icon?: IconType; title: ReactNode; description?: ReactNode; action?: ReactNode; className?: string;
}) {
  return (
    <div className={cn("flex flex-col items-center justify-center gap-2 px-6 py-12 text-center", className)}>
      <span className="pie-empty-icon my-2 flex size-12 items-center justify-center rounded-full border border-primary/20 bg-primary/10 text-primary">
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
      <p className="text-sm font-semibold text-foreground">{title}</p>
      {description && <p className="max-w-sm text-sm text-muted-foreground">{description}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

/** A request failed: show the reason and a Retry button. */
export function ErrorState({ title = "Couldn't load this", error, onRetry, className }: {
  title?: string; error?: unknown; onRetry?: () => void; className?: string;
}) {
  const reason = error instanceof Error ? error.message : typeof error === "string" ? error : "";
  return (
    <div role="alert" className={cn("flex flex-col items-center justify-center gap-2 px-6 py-12 text-center", className)}>
      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-destructive/10 text-destructive">
        <AlertTriangle className="h-5 w-5" aria-hidden="true" />
      </span>
      <p className="text-sm font-semibold text-foreground">{title}</p>
      {reason && <p className="max-w-md text-sm text-muted-foreground">{reason}</p>}
      {onRetry && (
        <Button variant="outline" size="sm" className="mt-2 gap-2" onClick={onRetry}>
          <RotateCw className="h-3.5 w-3.5" aria-hidden="true" /> Retry
        </Button>
      )}
    </div>
  );
}
