import { STAGES, type Stage } from "./ats-shared";

export type HiringModel = "direct_company" | "recruitment_consultancy";
export type PipelineStage = Stage | "shortlisted";

export function workspaceCapabilities(model: HiringModel | null | undefined) {
  const consultancy = model === "recruitment_consultancy";
  return { clients: consultancy, commercials: consultancy };
}

export function hiringPipeline(model: HiringModel): readonly PipelineStage[] {
  return model === "direct_company"
    ? ["sourced", "submitted", "interview", "hired", "rejected"]
    : ["sourced", "submitted", "shortlisted", "interview", "hired", "rejected"];
}

// Offered remains available for existing offer/payroll workflows; no old stage is remapped.
export function persistedHiringStages(model: HiringModel): readonly Stage[] {
  return STAGES.filter((stage) => hiringPipeline(model).includes(stage) || stage === "offered");
}

export function stageLabel(stage: PipelineStage): string {
  return stage === "shortlisted" ? "Shortlisted" : stage.charAt(0).toUpperCase() + stage.slice(1);
}