import { describe, expect, it } from 'vitest';
import { alive, assertConsent, byteChunks, enabled, existingScore, safeEndpoint, scorecardSchema } from './bh-rules';
describe('B–H additive boundaries', () => {
  it('defaults every enhancement OFF', () => { for (const p of ['B','C','D','E','F','G','H'] as const) expect(enabled({}, p)).toBe(false); });
  it('only explicit true enables one organisation switch', () => { expect(enabled({B:true},'B')).toBe(true); expect(enabled({B:'true'},'B')).toBe(false); expect(enabled({B:true},'C')).toBe(false); });
  it('requires explicit consent', () => { expect(() => assertConsent(null)).toThrow(); expect(() => assertConsent({accepted:false})).toThrow(); expect(() => assertConsent({accepted:true})).not.toThrow(); });
  it('opt-out blocks capture even with earlier acceptance', () => { expect(() => assertConsent({accepted:true,opted_out:true})).toThrow('opt-out'); });
  it('zero is an existing score, not Pending', () => { expect(existingScore(0)).toBe(0); expect(existingScore(null)).toBe('Pending'); });
  it('expired new evidence is not readable', () => { expect(alive('2026-01-01T00:00:00Z', Date.parse('2026-11-18'))).toBe(false); });
  it('scorecard supports Pending without creating a grade', () => { expect(scorecardSchema.parse({competencies:[{name:'SQL',rating:null,evidence:''}],notes:''}).competencies[0]?.rating).toBe(null); });
  it('denies private and reserved webhook addresses', () => { for (const s of ['http://public.org','https://127.0.0.1','https://[::1]','https://metadata.google.internal','https://host.local','https://user:pass@public.org','https://public.org:8080','https://2130706433']) expect(() => safeEndpoint(s)).toThrow(); });
  it('accepts a proposed public hostname without making a network call', () => { expect(safeEndpoint('https://hooks.partner.org/events')).toBe('https://hooks.partner.org/events'); });
  it('chunks all Unicode content without truncation', () => { const text='A😀B'.repeat(2000); const chunks=byteChunks(text); expect(chunks.join('')).toBe(text); expect(chunks.every(s=>new TextEncoder().encode(s).length<=2000)).toBe(true); });
});