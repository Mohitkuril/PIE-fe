/**
 * Heuristic "was this written by an LLM?" scorer.
 *
 * Runs entirely in the browser on the text the candidate produced, so it works
 * even when no paste, tab switch or window blur ever fires — the phone-photo
 * cheat (photograph the question, read the model's answer back, type it in).
 * It is deliberately explainable: every point added comes with a named marker
 * that the recruiter can read in the report.
 */

export type LlmLikeness = {
  /** 0-100. Above ~55 the phrasing is statistically model-like. */
  score: number;
  markers: string[];
};

const PHRASES: Array<[RegExp, string, number]> = [
  [/\b(it'?s|it is) important to (note|remember|understand)\b/i, `"it's important to note"`, 12],
  [/\b(furthermore|moreover|additionally|in addition,)\b/i, "connective stack (furthermore / moreover)", 8],
  [/\bin conclusion\b|\bto summari[sz]e\b|\boverall,\s/i, "essay-style conclusion", 10],
  [/\bdelve\b|\bleverage\b|\bharness\b|\brobust\b|\bseamless\b/i, "model-favoured vocabulary", 8],
  [/\bby (leveraging|utilizing|utilising)\b/i, `"by leveraging"`, 8],
  [/\bthere are several\b|\bhere are (a few|some)\b|\bkey (aspects|benefits|considerations)\b/i, "listicle framing", 10],
  [/\bas an ai\b|\blanguage model\b/i, "assistant self-reference", 40],
  [/\bensure that\b|\bplays a (crucial|vital|key) role\b/i, "boilerplate hedging", 6],
  [/\b(firstly|secondly|thirdly)\b/i, "enumerated adverbs", 8],
];

const splitSentences = (t: string) =>
  t.split(/(?<=[.!?])\s+/).map((s) => s.trim()).filter((s) => s.length > 8);

/** Scores a candidate answer for model-like phrasing. Pure, no network. */
export function llmLikeness(text: string): LlmLikeness {
  const t = (text ?? "").trim();
  if (t.length < 160) return { score: 0, markers: [] };
  const markers: string[] = [];
  let score = 0;

  for (const [re, label, pts] of PHRASES) {
    if (re.test(t)) {
      score += pts;
      markers.push(label);
    }
  }

  const sentences = splitSentences(t);
  if (sentences.length >= 4) {
    const lens = sentences.map((s) => s.split(/\s+/).length);
    const mean = lens.reduce((a, b) => a + b, 0) / lens.length;
    const sd = Math.sqrt(lens.reduce((a, b) => a + (b - mean) ** 2, 0) / lens.length);
    // Human writing varies a lot in sentence length; model prose is very even.
    if (mean > 12 && sd / mean < 0.35) {
      score += 14;
      markers.push(`uniform sentence length (${Math.round(mean)} words, low variance)`);
    }
  }

  const bullets = (t.match(/^\s*(?:[-*•]|\d+[.)])\s+/gm) ?? []).length;
  if (bullets >= 3) {
    score += 10;
    markers.push(`${bullets} perfectly formatted bullet points`);
  }

  // Zero typos, zero contractions and no first-person voice in a long answer.
  const words = t.split(/\s+/).length;
  if (words > 90 && !/\b(i|we|my|our)\b/i.test(t)) {
    score += 10;
    markers.push("no first-person voice in a long answer");
  }
  if (words > 90 && !/['’]/.test(t)) {
    score += 6;
    markers.push("no contractions or informal punctuation");
  }
  if (/—/.test(t) && /\b(not just|but also|rather than)\b/i.test(t)) {
    score += 8;
    markers.push("em-dash contrast construction");
  }

  return { score: Math.min(100, score), markers };
}
