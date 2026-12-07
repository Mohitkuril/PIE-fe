import type { ReactNode } from "react";
import { Dialog, DialogContent, DialogTitle, EmptyState, ErrorState, TableSkeleton } from "@pie/ui";
import { STAGE_LABEL, type Stage } from "../utils/ats-shared";

export const inputCls =
  "w-full rounded-lg border border-border bg-background/60 px-3 py-2 text-sm text-foreground outline-none transition focus:border-primary/70";
export const btnPrimary =
  "glow-ring inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground transition hover:brightness-110 disabled:opacity-50";
export const btnGhost =
  "inline-flex items-center justify-center gap-2 rounded-lg border border-border px-3 py-2 text-xs text-muted-foreground transition hover:border-primary/50 hover:text-foreground disabled:opacity-50";

export function Field({ label, children, className = "" }: { label: string; children: ReactNode; className?: string }) {
  return (
    <label className={`block space-y-1 ${className}`}>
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
        className={`max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] gap-0 overflow-y-auto rounded-2xl border-border bg-card p-6 shadow-2xl sm:rounded-2xl ${wide ? "max-w-3xl" : "max-w-lg"}`}
      >
        <DialogTitle className="mb-4 pr-8 font-display text-lg font-semibold text-foreground">{title}</DialogTitle>
        {children}
      </DialogContent>
    </Dialog>
  );
}

const STAGE_TONE: Record<string, string> = {
  sourced: "border-border text-muted-foreground",
  submitted: "border-primary/40 text-foreground",
  interview: "border-primary/60 text-primary",
  offered: "border-primary bg-primary/15 text-primary",
  hired: "border-primary bg-primary text-primary-foreground",
  rejected: "border-border text-muted-foreground line-through",
};

export function StageBadge({ stage }: { stage: string }) {
  return (
    <span className={`inline-flex whitespace-nowrap rounded-full border px-2 py-0.5 text-xs font-medium ${STAGE_TONE[stage] ?? ""}`}>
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
