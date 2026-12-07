import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { ConfirmModal } from "./confirm-modal";

function renderModal(props: Partial<React.ComponentProps<typeof ConfirmModal>> = {}) {
  const onClose = vi.fn();
  const onConfirm = vi.fn();
  render(
    <ConfirmModal isOpen onClose={onClose} onConfirm={onConfirm} title="Delete this job?" description="This can't be undone." confirmText="Delete job" {...props} />,
  );
  return { onClose, onConfirm };
}

describe("ConfirmModal", () => {
  afterEach(cleanup);

  it("shows the question in a dialog and focuses Cancel first", () => {
    renderModal();
    expect(screen.getByRole("dialog")).toHaveTextContent("Delete this job?");
    expect(screen.getByRole("button", { name: "Cancel" })).toHaveFocus();
  });

  it("confirms and cancels", () => {
    const { onClose, onConfirm } = renderModal();
    fireEvent.click(screen.getByRole("button", { name: "Delete job" }));
    expect(onConfirm).toHaveBeenCalledOnce();
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("closes on Escape", () => {
    const { onClose } = renderModal();
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    expect(onClose).toHaveBeenCalled();
  });

  it("locks both buttons and ignores Escape while the action runs", () => {
    const { onClose, onConfirm } = renderModal({ isLoading: true });
    const confirm = screen.getByRole("button", { name: "Delete job" });
    expect(confirm).toBeDisabled();
    expect(confirm).toHaveAttribute("aria-busy", "true");
    expect(screen.getByRole("button", { name: "Cancel" })).toBeDisabled();
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    fireEvent.click(confirm);
    expect(onClose).not.toHaveBeenCalled();
    expect(onConfirm).not.toHaveBeenCalled();
  });
});
