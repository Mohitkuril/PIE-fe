import * as React from "react";
import { cn } from "../lib/utils";
import { Label } from "./label";

type ControlProps = {
  id?: string;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
  "aria-required"?: boolean;
};

/**
 * A labelled form control with an optional hint and an inline error message.
 * Puts the id, aria-invalid and aria-describedby on its single child control, so screen readers
 * announce the label, the hint and the error together.
 */
export function Field({ id, label, error, hint, required = false, className, children }: {
  id: string;
  label: React.ReactNode;
  error?: string | null;
  hint?: React.ReactNode;
  required?: boolean;
  className?: string;
  children: React.ReactElement<ControlProps>;
}) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;
  const control = React.cloneElement(children, {
    id,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": describedBy,
    "aria-required": required || undefined,
  });
  return (
    <div className={cn("min-w-0 space-y-1.5", className)}>
      <Label htmlFor={id} className="block text-sm font-medium leading-5">
        {label}
        {required && <span className="text-destructive-text" aria-hidden="true"> *</span>}
      </Label>
      {control}
      {hint && <p id={hintId} className="text-xs text-muted-foreground">{hint}</p>}
      {error && <p id={errorId} className="text-xs font-medium text-destructive-text">{error}</p>}
    </div>
  );
}

/** A form-level message, e.g. the server's reason a sign-in failed. Announced when it appears. */
export function FormError({ children, className }: { children?: React.ReactNode; className?: string }) {
  if (!children) return null;
  return (
    <p role="alert" className={cn("rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive-text", className)}>
      {children}
    </p>
  );
}
