import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, waitFor, cleanup } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { CvScreenPanel } from "./cv-screen-panel";
import type { ScreenResult } from "@pie/hire/utils/cv-screen";
const mocks = vi.hoisted(() => ({ upload: vi.fn(), history: vi.fn(), attach: vi.fn() }));
vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual<typeof import("react-router-dom")>("react-router-dom");
  return { ...actual, Link: ({ children }: { children: React.ReactNode }) => <span>{children}</span> };
});
vi.mock("@pie/api-client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@pie/api-client")>();
  return { ...actual, fnUploadJobCv: mocks.upload, fnListJobScreenings: mocks.history, fnLinkJobScreening: mocks.attach, fnCheckCvDuplicates: vi.fn() };
});
vi.mock("@pie/hire/utils/jd-file", () => ({ extractTextWithReport: async (file: File) => ({ text: `Name: Candidate Example\n${file.name}\n5 years Java development experience` }) }));
const result = { screening_id: "screen-1", success_score: 94, label: "Strong Hire", role_fit_score: 100, extraction: { summary: "Java experience", must_have: [{ skill: "Java", proficiency: "expert" }], additional: [] } } as unknown as ScreenResult & { screening_id: string };
function mount() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={client}><CvScreenPanel token="isolated-test" roleId="job-a" /></QueryClientProvider>);
}
beforeEach(() => { cleanup(); vi.clearAllMocks(); mocks.history.mockResolvedValue([]); mocks.attach.mockResolvedValue({ ok: true }); mocks.upload.mockResolvedValue({ result, candidate: { id: "candidate-1", full_name: "Candidate Example" }, duplicates: [] }); });
describe("job upload interactions", () => {
  it("starts single-CV processing directly from the file selection without a second command", async () => {
    const ui = mount();
    fireEvent.change(ui.getByLabelText("Upload CVs"), { target: { files: [new File(["CV text"], "single.txt")] } });
    await waitFor(() => expect(mocks.upload).toHaveBeenCalledOnce());
    expect(mocks.upload.mock.calls[0]?.[0].data.role_id).toBe("job-a");
    expect(mocks.upload.mock.calls[0]?.[0].data.resume_name).toBe("single.txt");
  });
  it("submits each selected bulk CV separately", async () => {
    const ui = mount();
    fireEvent.change(ui.getByLabelText("Upload CVs"), { target: { files: [new File(["a"], "first.txt"), new File(["b"], "second.txt")] } });
    await waitFor(() => expect(mocks.upload).toHaveBeenCalledTimes(2));
    expect(mocks.upload.mock.calls.map(call => call[0].data.resume_name)).toEqual(["first.txt", "second.txt"]);
  });
  it("attaches a duplicate only after the recruiter confirms the existing person", async () => {
    mocks.upload.mockResolvedValue({ result, candidate: null, duplicates: [{ id: "existing", full_name: "Candidate Example", match: "Same email" }] });
    const ui = mount();
    fireEvent.change(ui.getByLabelText("Upload CVs"), { target: { files: [new File(["CV"], "duplicate.txt")] } });
    const confirm = await ui.findByRole("button", { name: "Attach to this job" });
    expect(mocks.attach).not.toHaveBeenCalled(); fireEvent.click(confirm);
    await waitFor(() => expect(mocks.attach).toHaveBeenCalledWith({ data: { token: "isolated-test", role_id: "job-a", screening_id: "screen-1", candidate_id: "existing" } }));
  });
});