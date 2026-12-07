import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { PromptModal, type PromptField } from "./prompt-modal";

const reasonField: PromptField = { name: "reason", label: "Rejection reason", required: true, type: "textarea" };

function renderPrompt(props: Partial<React.ComponentProps<typeof PromptModal>> = {}) {
  const onClose = vi.fn();
  const onConfirm = vi.fn();
  render(
    <PromptModal
      isOpen
      onClose={onClose}
      onConfirm={onConfirm}
      title="Reject this candidate?"
      fields={[reasonField]}
      confirmText="Reject"
      {...props}
    />,
  );
  return { onClose, onConfirm };
}

describe("PromptModal", () => {
  afterEach(cleanup);

  it("shows the question and focuses the first field", () => {
    renderPrompt();
    expect(screen.getByRole("dialog")).toHaveTextContent("Reject this candidate?");
    expect(screen.getByLabelText(/Rejection reason/)).toHaveFocus();
  });

  it("requires a value before confirming", () => {
    const { onConfirm } = renderPrompt();
    fireEvent.click(screen.getByRole("button", { name: "Reject" }));
    expect(screen.getByText("Rejection reason is required")).toBeTruthy();
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it("submits the typed values", async () => {
    const { onConfirm } = renderPrompt();
    fireEvent.change(screen.getByLabelText(/Rejection reason/), { target: { value: "Not a fit for the role" } });
    fireEvent.click(screen.getByRole("button", { name: "Reject" }));
    expect(onConfirm).toHaveBeenCalledWith({ reason: "Not a fit for the role" });
  });

  it("cancels without submitting", () => {
    const { onClose, onConfirm } = renderPrompt();
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onClose).toHaveBeenCalledOnce();
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it("closes on Escape", () => {
    const { onClose } = renderPrompt();
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    expect(onClose).toHaveBeenCalled();
  });

  it("locks the form and ignores Escape while the action runs", () => {
    const { onClose, onConfirm } = renderPrompt({ isLoading: true });
    const confirm = screen.getByRole("button", { name: "Reject" });
    expect(confirm).toBeDisabled();
    expect(confirm).toHaveAttribute("aria-busy", "true");
    expect(screen.getByRole("button", { name: "Cancel" })).toBeDisabled();
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    fireEvent.click(confirm);
    expect(onClose).not.toHaveBeenCalled();
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it("collects more than one field and runs a custom check", () => {
    const onConfirm = vi.fn();
    render(
      <PromptModal
        isOpen
        onClose={() => undefined}
        onConfirm={onConfirm}
        title="Adjust this line"
        confirmText="Adjust"
        fields={[
          { name: "amount", label: "Adjustment amount", required: true, validate: (v) => (Number.isFinite(Number(v)) ? null : "Enter a valid number") },
          { name: "reason", label: "Reason", required: true },
        ]}
      />,
    );
    fireEvent.change(screen.getByLabelText(/Adjustment amount/), { target: { value: "abc" } });
    fireEvent.change(screen.getByLabelText(/^Reason/), { target: { value: "Bonus" } });
    fireEvent.click(screen.getByRole("button", { name: "Adjust" }));
    expect(screen.getByText("Enter a valid number")).toBeTruthy();
    expect(onConfirm).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText(/Adjustment amount/), { target: { value: "-500" } });
    fireEvent.click(screen.getByRole("button", { name: "Adjust" }));
    expect(onConfirm).toHaveBeenCalledWith({ amount: "-500", reason: "Bonus" });
  });
});
