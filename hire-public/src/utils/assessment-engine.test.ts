import { describe, it, expect } from "vitest";
import { engineSettings, engineSettingsSchema, orderedSkills, questionSimilarity, codeSimilarity } from "@pie/hire/utils/assessment-engine";
import { proctorRisk, type Observation } from "./proctor-risk";
describe("assessment rules", () => {
  it("defaults evidence access to 30 days", () => expect(engineSettings({}).retention_days).toBe(30));
  it("preserves all critical skills when randomizing", () => expect(orderedSkills("Python, SQL, APIs", "candidate-two", true).split(", ").sort()).toEqual(["APIs", "Python", "SQL"]));
  it("rejects disabling languages entirely", () => expect(engineSettingsSchema.safeParse({languages:[]}).success).toBe(false));
  it("does not count a changed verification code as question variation", () => expect(questionSimilarity("Implement a queue. Answer requirement: code 123", "Implement a queue. Answer requirement: code 999")).toBe(1));
  it("does not flag trivial code as similarity evidence", () => expect(codeSimilarity("return 1", "return 1")).toBe(0));
});
const e = (kind: string, confidence: number, second: number): Observation => ({event_key:`${kind}-${second}`,observed_at:new Date(second*1000).toISOString(),kind,confidence,source:kind.startsWith("gaze")?"face-landmarks":"object-model",duration_ms:8000,severity:"high",detail:kind});
describe("monitoring risk", () => {
  it("does not classify one downward glance as high risk or a phone", () => {const r=proctorRisk([e("gazeDown",0.8,1)]);expect(r.level).toBe("Low");expect(r.phone_events).toBe(0);});
  it("disregards uncertain phone objects", () => expect(proctorRisk([e("phoneDetected",0.3,1)]).phone_events).toBe(0));
  it("correlates repeated visible phone and downward observations", () => expect(proctorRisk([e("phoneDetected",0.9,1),e("gazeDown",0.8,2),e("phoneDetected",0.9,32),e("gazeDown",0.8,33)]).level).toBe("High"));
  it("reports unavailable vision as review needed", () => expect(proctorRisk([e("visionUnavailable",0,1)]).level).toBe("Requires manual review"));
});