import { z } from 'zod';

export const phaseSchema = z.enum(['B', 'C', 'D', 'E', 'F', 'G', 'H']);
export type Phase = z.infer<typeof phaseSchema>;
export const phases: Record<Phase, string> = { B: 'Verified candidate', C: 'Talent rediscovery', D: 'Voice screening', E: 'Interview intelligence', F: 'Consultancy tools', G: 'Governance', H: 'Integration API' };
export const kinds = z.enum(['identity_result', 'followup', 'outreach', 'question_set', 'screening_response', 'scorecard', 'interview_summary', 'submission_pack', 'consent', 'human_review']);
export type Kind = z.infer<typeof kinds>;
export const kindPhase: Record<Kind, Phase> = { identity_result: 'B', followup: 'B', outreach: 'C', question_set: 'D', screening_response: 'D', scorecard: 'E', interview_summary: 'E', submission_pack: 'F', consent: 'G', human_review: 'G' };
export const limitations = 'Advisory evidence, not a verdict. Identity and monitoring signals do not establish intent or detection accuracy. Supplemental answers, interview notes and summaries never change existing assessment grades or CV scores.';
export const aiNotice = 'PIE Hire uses AI to assist recruiters with summaries, CV analysis and optional follow-up questions. AI output is advisory. People make hiring decisions. New optional responses are stored separately from assessment scoring. You may decline or withdraw consent for these optional activities.';
export function enabled(switches: unknown, phase: Phase) { return !!switches && typeof switches === 'object' && (switches as Record<string, unknown>)[phase] === true; }
export function assertConsent(consent: { accepted?: unknown; opted_out?: unknown } | null) { if (!consent || consent.accepted !== true || consent.opted_out === true) throw new Error('Explicit consent is required; capture is disabled after opt-out.'); }
export function alive(expires: string, now = Date.now()) { return Number.isFinite(Date.parse(expires)) && Date.parse(expires) > now; }
export function retainedUntil(days: number, now = Date.now()) { return new Date(now + days * 86400000).toISOString(); }
export function existingScore(value: unknown): number | 'Pending' { return typeof value === 'number' && Number.isFinite(value) ? value : 'Pending'; }
export function safeEndpoint(value: string) {
  const url = new URL(value);
  if (url.protocol !== 'https:' || url.username || url.password || url.port && url.port !== '443') throw new Error('Public HTTPS endpoint required');
  const host = url.hostname.toLowerCase();
  // Registrations are interfaces only: no outbound fetch until allowlisted partner transport is approved.
  if (!/^[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?$/.test(host) || !host.includes('.') || /^\d+[.]\d+[.]\d+[.]\d+$/.test(host) || /(^|\.)(localhost|local|internal|test|invalid|example|onion)$/.test(host) || host.endsWith('.localhost') || host.endsWith('.local') || host === 'metadata.google.internal') throw new Error('Private, local and reserved endpoints are not allowed');
  return url.toString();
}
export const scorecardSchema = z.object({ competencies: z.array(z.object({ name: z.string().trim().min(1).max(150), rating: z.number().int().min(1).max(5).nullable(), evidence: z.string().max(3000) })).min(1).max(30), notes: z.string().max(15000) });
export const questionsSchema = z.object({ title: z.string().trim().min(1).max(150), language: z.string().min(2).max(80), questions: z.array(z.string().trim().min(1).max(2000)).min(1).max(30) });
export const tokenScopes = z.array(z.enum(['applications:read', 'stages:write', 'intelligence:read'])).min(1).max(3);
export function byteChunks(text: string, maxBytes = 2000): string[] {
  // A byte is a conservative upper token bound for both the supported tokenizer and Unicode fallback.
  const chunks: string[] = []; let part = ''; let bytes = 0;
  for (const point of text) { const size = new TextEncoder().encode(point).length; if (bytes + size > maxBytes) { chunks.push(part); part = ''; bytes = 0; } part += point; bytes += size; }
  if (part.trim()) chunks.push(part);
  return chunks;
}