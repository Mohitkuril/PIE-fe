import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { InterviewWelcome } from "./interview-welcome";

const voice = vi.hoisted(() => ({
  fnSpeakQuestion: vi.fn().mockResolvedValue({ audio: "", error: "Voice unavailable" }),
  fnTranscribeAnswer: vi.fn(),
}));
vi.mock("@pie/api-client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@pie/api-client")>();
  return { ...actual, ...voice };
});
vi.mock("@pie/api-client/hire", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@pie/api-client/hire")>();
  return { ...actual, ...voice };
});
afterEach(cleanup);

it("speaks the welcome inside the interview and waits for a confirmed introduction before generating any questions", async () => {
  const begin = vi.fn();
  const ui = render(<InterviewWelcome name="Candidate" questions={8} minutes={30} pending={false} onBegin={begin} onBack={vi.fn()} />);
  expect(begin).not.toHaveBeenCalled();
  await waitFor(() => expect(ui.getByRole("alert")).toBeTruthy());
  expect(begin).not.toHaveBeenCalled();
  fireEvent.change(ui.getByLabelText("Your introduction"), { target: { value: "I build React applications and SQL APIs at my current company." } });
  fireEvent.click(ui.getByRole("button", { name: "Submit introduction" }));
  expect(begin).toHaveBeenCalledWith("I build React applications and SQL APIs at my current company.");
});
it("does not accept an empty introduction", async () => {
  const begin = vi.fn();
  const ui = render(<InterviewWelcome name="Candidate" questions={8} minutes={30} pending={false} onBegin={begin} onBack={vi.fn()} />);
  await waitFor(() => expect(ui.getByRole("alert")).toBeTruthy());
  fireEvent.click(ui.getByRole("button", { name: "Submit introduction" }));
  expect(begin).not.toHaveBeenCalled();
});