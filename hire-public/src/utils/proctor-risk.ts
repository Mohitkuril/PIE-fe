export type Observation = { event_key: string; observed_at: string; kind: string; source: string; confidence: number | null; duration_ms: number; severity: "low" | "medium" | "high"; detail: string; evidence_image?: string | null | undefined };
export function proctorRisk(events: Array<Omit<Observation,"severity"> & {severity:string}>) {
  const usable = events.filter((e) => !/unavailable|calibrat|connectivity|network|refresh|audioLevel/i.test(e.kind));
  const unavailable = events.filter((e) => /unavailable/i.test(e.kind));
  const phones = usable.filter((e) => e.kind === "phoneDetected" && (e.confidence ?? 0) >= 0.7);
  const correlated = phones.filter((p) => usable.some((e) => e.kind === "gazeDown" && Math.abs(Date.parse(e.observed_at) - Date.parse(p.observed_at)) <= 30000));
  const groups = new Set(usable.map((e) => e.source));
  const repeated = usable.length >= 5;
  const high = correlated.length >= 2 || usable.filter((e) => e.kind === "multiFaceEvents").length >= 2 || (repeated && groups.size >= 2 && usable.some((e) => e.severity === "high"));
  const level = high ? "High" : phones.length || repeated ? "Moderate" : unavailable.length ? "Requires manual review" : "Low";
  return { level, event_count: events.length, phone_events: phones.length, correlated_phone_events: correlated.length, unavailable_checks: unavailable.map((e) => e.detail), explanation: high ? "Repeated independent observations require human review; they do not prove cheating." : phones.length ? "A phone-like object was observed. Context and confidence need human review." : repeated ? "Repeated observations warrant contextual review." : unavailable.length ? "Some checks were unavailable; low event counts cannot establish integrity." : "No repeated high-confidence pattern recorded. Monitoring cannot rule out off-camera assistance." };
}