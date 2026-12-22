import type { ReactNode } from "react";
import { buttonVariants, cn, Dialog, DialogContent, DialogTitle, EmptyState, ErrorState, TableSkeleton } from "@pie/ui";
import { STAGE_LABEL, type Stage } from "../utils/ats-shared";

export const inputCls =
  "min-h-10 w-full min-w-0 rounded-lg border border-input bg-card px-3.5 py-2 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-ring focus:ring-[3px] focus:ring-ring/15 disabled:opacity-50";
// Also used by file-upload labels and links. Keep the same states as the shared Button.
const actionSize = "h-auto min-h-9 max-w-full whitespace-normal py-2 text-center";
export const btnPrimary = cn(buttonVariants({ size: "sm" }), actionSize);
export const btnGhost = cn(buttonVariants({ variant: "outline", size: "sm" }), actionSize);

export function Field({ label, children, className = "" }: { label: string; children: ReactNode; className?: string }) {
  return (
    <label className={`block min-w-0 space-y-1.5 ${className}`}>
      <span className="text-sm font-medium text-foreground">{label}</span>
      {children}
    </label>
  );
}

/** Hire's dialog: shared Radix dialog underneath (focus trap, Escape, scroll lock), Hire's card look on top. */
export function Modal({ title, onClose, children, wide = false }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        aria-describedby={undefined}
        className={`max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] grid-cols-1 gap-0 overflow-y-auto rounded-card border-border bg-card p-4 shadow-pop sm:rounded-card sm:p-6 ${wide ? "max-w-3xl" : "max-w-lg"}`}
      >
        <DialogTitle className="mb-4 pr-8 font-display text-lg font-semibold text-foreground">{title}</DialogTitle>
        {children}
      </DialogContent>
    </Dialog>
  );
}

const STAGE_TONE: Record<string, string> = {
  sourced: "bg-secondary before:bg-muted-foreground",
  submitted: "bg-info/10 before:bg-info",
  shortlisted: "bg-info/10 before:bg-info",
  interview: "bg-primary/10 before:bg-primary",
  offered: "bg-warning/10 before:bg-warning",
  hired: "bg-success/10 before:bg-success",
  rejected: "bg-destructive/10 before:bg-destructive",
};

export function StageBadge({ stage }: { stage: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold text-foreground before:size-1.5 before:rounded-full ${STAGE_TONE[stage] ?? STAGE_TONE.sourced}`}>
      {STAGE_LABEL[stage as Stage] ?? stage}
    </span>
  );
}

/** Hire's empty panel: the shared PIE EmptyState inside a Hire card. */
export function Empty({ children, description, action }: { children: ReactNode; description?: ReactNode; action?: ReactNode }) {
  return <div className="panel"><EmptyState title={children} description={description} action={action} className="py-10" /></div>;
}

/** Hire's loading and failed panels, built on the shared PIE states. */
export function LoadingPanel({ rows = 4 }: { rows?: number }) {
  return <div className="panel overflow-hidden"><TableSkeleton rows={rows} columns={4} /></div>;
}

export function ErrorPanel({ title, error, onRetry }: { title: string; error?: unknown; onRetry?: () => void }) {
  return <div className="panel"><ErrorState title={title} error={error} onRetry={onRetry} className="py-10" /></div>;
}
