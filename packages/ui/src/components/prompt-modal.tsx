import * as React from "react";
import { Button } from "./button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "./dialog";
import { Field } from "./field";
import { Input } from "./input";
import { Textarea } from "./textarea";
import { collectErrors, focusFirstError, requiredError } from "../lib/validation";

export type PromptField = {
  name: string;
  label: string;
  defaultValue?: string;
  placeholder?: string;
  hint?: string;
  required?: boolean;
  /** Input kind. `textarea` is for longer answers such as a rejection reason. */
  type?: "text" | "number" | "textarea";
  readOnly?: boolean;
  autoComplete?: string;
  /** Extra check after `required`. Return an error message, or null when the value is fine. */
  validate?: (value: string, values: Record<string, string>) => string | null;
};

/**
 * Ask the user for one or more short answers before an action continues.
 * Focus starts in the first field, Escape cancels, and the confirm button
 * shows a spinner while the action runs.
 */
export function PromptModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  fields,
  confirmText = "Confirm",
  cancelText = "Cancel",
  isLoading = false,
  isDestructive = false,
}: {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (values: Record<string, string>) => void | Promise<void>;
  title: string;
  description?: React.ReactNode;
  fields: PromptField[];
  confirmText?: string;
  cancelText?: string;
  isLoading?: boolean;
  isDestructive?: boolean;
}) {
  const [values, setValues] = React.useState<Record<string, string>>({});
  const [errors, setErrors] = React.useState<Record<string, string | undefined>>({});
  const [internalLoading, setInternalLoading] = React.useState(false);
  const fieldsKey = fields.map((f) => `${f.name}:${f.defaultValue ?? ""}`).join("|");
  const busy = isLoading || internalLoading;

  React.useEffect(() => {
    if (!isOpen) return;
    setValues(Object.fromEntries(fields.map((f) => [f.name, f.defaultValue ?? ""])));
    setErrors({});
    setInternalLoading(false);
    // Snapshot the default values each time the dialog opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, fieldsKey]);

  const setValue = (name: string, value: string) => {
    setValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    const checks = Object.fromEntries(fields.map((f) => {
      const value = values[f.name] ?? "";
      let message = f.required ? requiredError(value, f.label) : null;
      if (!message && f.validate) message = f.validate(value, values);
      return [f.name, message];
    }));
    const found = collectErrors(checks);
    setErrors(found);
    if (Object.keys(found).length) {
      focusFirstError(found, "prompt-");
      return;
    }
    try {
      setInternalLoading(true);
      await onConfirm(values);
    } finally {
      setInternalLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => { if (!open && !busy) onClose(); }}>
      <DialogContent
        className="sm:max-w-[425px]"
        {...(description ? {} : { "aria-describedby": undefined })}
      >
        <form onSubmit={handleSubmit} noValidate className="grid gap-4">
          <DialogHeader>
            <DialogTitle className="text-xl">{title}</DialogTitle>
            {description ? <DialogDescription>{description}</DialogDescription> : null}
          </DialogHeader>
          <div className="space-y-3">
            {fields.map((f, i) => {
              const control = f.type === "textarea" ? (
                <Textarea
                  autoFocus={i === 0}
                  rows={4}
                  readOnly={f.readOnly}
                  autoComplete={f.autoComplete}
                  placeholder={f.placeholder}
                  value={values[f.name] ?? ""}
                  onChange={(e) => setValue(f.name, e.target.value)}
                />
              ) : (
                <Input
                  autoFocus={i === 0}
                  type={f.type === "number" ? "number" : "text"}
                  readOnly={f.readOnly}
                  autoComplete={f.autoComplete}
                  placeholder={f.placeholder}
                  value={values[f.name] ?? ""}
                  onChange={(e) => setValue(f.name, e.target.value)}
                />
              );
              return (
                <Field
                  key={f.name}
                  id={`prompt-${f.name}`}
                  label={f.label}
                  error={errors[f.name]}
                  hint={f.hint}
                  required={f.required}
                >
                  {control}
                </Field>
              );
            })}
          </div>
          <DialogFooter className="flex w-full flex-col gap-3 sm:flex-row sm:space-x-0">
            <Button type="button" variant="outline" className="w-full sm:flex-1" onClick={onClose} disabled={busy}>
              {cancelText}
            </Button>
            <Button type="submit" variant={isDestructive ? "destructive" : "default"} className="w-full sm:flex-1" loading={busy}>
              {confirmText}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
