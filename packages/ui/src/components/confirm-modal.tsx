import * as React from "react";
import { AlertTriangle } from "lucide-react";
import { Button } from "./button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "./dialog";

interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: React.ReactNode;
  confirmText?: string;
  cancelText?: string;
  isDestructive?: boolean;
  isLoading?: boolean;
  icon?: React.ReactNode;
}

/**
 * Ask before an action that cannot be undone. Focus is trapped in the dialog, Escape cancels,
 * and the confirm button shows a spinner while the action runs.
 */
export function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  confirmText = "Confirm",
  cancelText = "Cancel",
  isDestructive = true,
  isLoading = false,
  icon,
}: ConfirmModalProps) {
  const shownIcon = icon ?? <AlertTriangle className={isDestructive ? "h-8 w-8 text-destructive" : "h-8 w-8 text-primary"} aria-hidden="true" />;
  return (
    <Dialog open={isOpen} onOpenChange={(open) => { if (!open && !isLoading) onClose(); }}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader className="mt-4 flex flex-col items-center text-center sm:text-center">
          <div className={`mb-4 flex h-16 w-16 items-center justify-center rounded-full ${isDestructive ? "bg-destructive/10" : "bg-primary/10"}`}>
            {shownIcon}
          </div>
          <DialogTitle className="text-xl">{title}</DialogTitle>
          <DialogDescription className="pt-2 text-center">{description}</DialogDescription>
        </DialogHeader>
        <DialogFooter className="mt-6 flex w-full flex-col gap-3 sm:flex-row sm:space-x-0">
          <Button variant="outline" className="w-full sm:flex-1" onClick={onClose} disabled={isLoading} autoFocus>
            {cancelText}
          </Button>
          <Button variant={isDestructive ? "destructive" : "default"} className="w-full sm:flex-1" onClick={onConfirm} loading={isLoading}>
            {confirmText}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
