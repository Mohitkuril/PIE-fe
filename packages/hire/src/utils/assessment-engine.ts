import { z } from "zod";

export const engineSettingsSchema = z.object({
  languages: z.array(z.string().max(60)).min(1).max(30).default(["javascript"]),
  language_choice: z.enum(["required", "candidate"]).default("required"),
  coding_mode: z.enum(["executable", "editor"]).default("executable"),
  unique_questions: z.boolean().default(true),
  randomize: z.boolean().default(true),
  max_attempts: z.number().int().min(1).max(10).default(3),
  retention_days: z.number().int().min(1).max(90).default(30),
  gaze_duration_ms: z.number().int().min(3000).max(30000).default(8000),
  phone_confidence: z.number().min(0.5).max(0.95).default(0.7),
});
export type EngineSettings = z.infer<typeof engineSettingsSchema>;
export function engineSettings(input: unknown): EngineSettings {
  const result = engineSettingsSchema.safeParse(input);
  return result.success ? result.data : engineSettingsSchema.parse({});
}
export function questionCore(text: string) {
  return text.split("Answer requirement:")[0]?.toLowerCase().replace(/verification code.*$/s, "").replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim() ?? "";
}
export function questionSimilarity(a: string, b: string) {
  const aa = new Set(questionCore(a).split(" ").filter(Boolean));
  const bb = new Set(questionCore(b).split(" ").filter(Boolean));
  const intersection = [...aa].filter((x) => bb.has(x)).length;
  return aa.size + bb.size ? intersection / (aa.size + bb.size - intersection) : 0;
}
export function orderedSkills(skills: string, seed: string, randomize: boolean) {
  const list = [...new Set(skills.split(/[,/|;]/).map((s) => s.trim()).filter(Boolean))];
  if (!randomize) return list.join(", ");
  const hash = (s: string) => [...s].reduce((n, c) => Math.imul(n ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);
  return list.sort((a, b) => hash(seed + a) - hash(seed + b)).join(", ");
}
export function codeSimilarity(a: string, b: string, starter = "") {
  const tokens = (s: string) => s.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*|#[^\n]*/g, "").match(/[A-Za-z_$][\w$]*|\d+|[^\s]/g) ?? [];
  const baseline = new Set(tokens(starter).join(" ").split(" "));
  const shingles = (s: string) => {
    const t = tokens(s); if (t.length < 40) return new Set<string>();
    const normalized = t.map((x) => /^[A-Za-z_$]/.test(x) && !baseline.has(x) ? "identifier" : /^\d/.test(x) ? "number" : x);
    return new Set(normalized.slice(0, -4).map((_, i) => normalized.slice(i, i + 5).join(" ")));
  };
  const aa = shingles(a), bb = shingles(b);
  if (!aa.size || !bb.size) return 0;
  return [...aa].filter((x) => bb.has(x)).length / (aa.size + bb.size - [...aa].filter((x) => bb.has(x)).length);
}