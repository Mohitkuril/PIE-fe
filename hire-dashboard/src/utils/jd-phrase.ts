// JD focus-phrase parsing: keyword extraction, synonym-aware fuzzy matching to
// JD sections, and validation. Pure functions — safe on client and server.

export type JdSection = { heading: string; body: string; start: number };

export type PhraseMatch = {
  heading: string;
  snippet: string;
  score: number;
  hits: Array<{ keyword: string; matched: string; kind: "exact" | "synonym" | "partial" }>;
};

export type PhraseAnalysis = {
  phrase: string;
  keywords: string[];
  sections: JdSection[];
  matches: PhraseMatch[];
  unmatched: string[];
  errors: string[];
  warnings: string[];
  status: "empty" | "invalid" | "no-match" | "weak" | "ok";
  message: string;
};

const STOP = new Set(
  "a an the and or of for to in on with at by from as is are be been being this that these those we you they our your their it its i me my must should will can could would have has had do does did about into over under more most very good great strong able ability years year plus etc using use used work working role job candidate".split(
    " ",
  ),
);

/** Bi-directional synonym clusters used to widen phrase → JD matching. */
const SYNONYM_GROUPS: string[][] = [
  ["javascript", "js", "es6", "ecmascript", "typescript", "ts", "node", "nodejs"],
  ["react", "reactjs", "nextjs", "next", "frontend", "front-end", "ui", "spa"],
  ["backend", "back-end", "server", "serverside", "api", "apis", "rest", "restful", "graphql", "microservice", "microservices"],
  ["database", "db", "sql", "postgres", "postgresql", "mysql", "mongodb", "nosql", "query", "queries", "schema"],
  ["cloud", "aws", "azure", "gcp", "devops", "kubernetes", "k8s", "docker", "container", "containers", "ci", "cd", "cicd", "pipeline", "pipelines", "infrastructure"],
  ["test", "testing", "tests", "qa", "unittest", "unit", "automation", "coverage", "tdd"],
  ["lead", "leadership", "mentor", "mentoring", "manage", "management", "ownership", "own", "drive", "driving"],
  ["communication", "communicate", "stakeholder", "stakeholders", "collaboration", "collaborate", "crossfunctional", "teamwork", "presentation"],
  ["design", "architecture", "architect", "system", "systems", "scalability", "scalable", "performance", "optimisation", "optimization"],
  ["data", "analytics", "analysis", "analyst", "reporting", "dashboard", "metrics", "ml", "machinelearning", "ai"],
  ["sales", "revenue", "pipeline", "quota", "crm", "prospect", "prospecting", "lead-gen", "closing"],
  ["security", "secure", "auth", "authentication", "authorisation", "authorization", "compliance", "encryption"],
  ["agile", "scrum", "sprint", "kanban", "jira", "delivery"],
  ["problem", "problemsolving", "troubleshoot", "troubleshooting", "debug", "debugging", "root-cause"],
  ["experience", "background", "exposure", "hands-on", "handson", "proficiency", "expertise", "skilled"],
];

const SYNONYMS = new Map<string, Set<string>>();
for (const group of SYNONYM_GROUPS) {
  for (const word of group) {
    const set = SYNONYMS.get(word) ?? new Set<string>();
    group.forEach((w) => set.add(w));
    SYNONYMS.set(word, set);
  }
}

function normalise(word: string) {
  return word.toLowerCase().replace(/[^a-z0-9+#.]/g, "");
}

/** Crude singularisation so "pipelines" matches "pipeline". */
function stem(word: string) {
  if (word.length > 4 && word.endsWith("ies")) return `${word.slice(0, -3)}y`;
  if (word.length > 3 && word.endsWith("es") && !word.endsWith("ses")) return word.slice(0, -2);
  if (word.length > 3 && word.endsWith("s") && !word.endsWith("ss")) return word.slice(0, -1);
  if (word.length > 5 && word.endsWith("ing")) return word.slice(0, -3);
  if (word.length > 4 && word.endsWith("ed")) return word.slice(0, -2);
  return word;
}

export function extractKeywords(phrase: string): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of phrase.split(/[\s,;/|]+/)) {
    const w = normalise(raw);
    if (!w || w.length < 2 || STOP.has(w) || /^\d+$/.test(w)) continue;
    if (seen.has(w)) continue;
    seen.add(w);
    out.push(w);
  }
  return out.slice(0, 24);
}

const HEADING_RE =
  /^(?:[-*•\s]*)((?:key\s+)?(?:responsibilit\w*|requirement\w*|qualification\w*|skills?|must[- ]have\w*|nice[- ]to[- ]have\w*|what you.{0,20}|about (?:the|this) role|role overview|experience|benefits|who you are|day[- ]to[- ]day|we.{0,3}re looking for)[^\n]{0,40})[:\s]*$/i;

/** Split a JD into headed sections; falls back to paragraph blocks. */
export function sectionizeJd(jd: string): JdSection[] {
  const lines = jd.split(/\r?\n/);
  const sections: JdSection[] = [];
  let current: JdSection = { heading: "Overview", body: "", start: 0 };
  lines.forEach((line, i) => {
    const m = line.trim().match(HEADING_RE);
    if (m && line.trim().length < 70) {
      if (current.body.trim()) sections.push(current);
      current = { heading: m[1]!.trim().replace(/\s+/g, " "), body: "", start: i };
    } else {
      current.body += `${line}\n`;
    }
  });
  if (current.body.trim()) sections.push(current);
  if (sections.length <= 1) {
    const blocks = jd.split(/\n{2,}/).filter((b) => b.trim().length > 30);
    if (blocks.length > 1) {
      return blocks.map((b, i) => ({ heading: `Block ${i + 1}`, body: b, start: i }));
    }
  }
  return sections;
}

function tokenSet(text: string) {
  const set = new Set<string>();
  for (const raw of text.split(/[^A-Za-z0-9+#.]+/)) {
    const w = normalise(raw);
    if (w) {
      set.add(w);
      set.add(stem(w));
    }
  }
  return set;
}

function matchKeyword(keyword: string, tokens: Set<string>, body: string) {
  const k = normalise(keyword);
  if (tokens.has(k)) return { matched: k, kind: "exact" as const };
  const s = stem(k);
  if (tokens.has(s)) return { matched: s, kind: "exact" as const };
  for (const syn of SYNONYMS.get(k) ?? []) {
    if (tokens.has(syn) || tokens.has(stem(syn))) return { matched: syn, kind: "synonym" as const };
  }
  if (k.length >= 4) {
    for (const token of tokens) {
      if (token.length >= 4 && (token.startsWith(k) || k.startsWith(token))) {
        return { matched: token, kind: "partial" as const };
      }
    }
    if (body.toLowerCase().includes(k)) return { matched: k, kind: "partial" as const };
  }
  return null;
}

const WEIGHT = { exact: 1, synonym: 0.75, partial: 0.5 } as const;

function snippetFor(body: string, hits: PhraseMatch["hits"]) {
  const lower = body.toLowerCase();
  const first = hits[0];
  const idx = first ? lower.indexOf(first.matched) : -1;
  const from = idx > -1 ? Math.max(0, idx - 60) : 0;
  return body.slice(from, from + 220).replace(/\s+/g, " ").trim();
}

export function analyseJdPhrase(phrase: string, jd: string): PhraseAnalysis {
  const errors: string[] = [];
  const warnings: string[] = [];
  const trimmed = phrase.trim();
  const sections = jd.trim() ? sectionizeJd(jd) : [];

  if (!trimmed) {
    return {
      phrase: trimmed,
      keywords: [],
      sections,
      matches: [],
      unmatched: [],
      errors: [],
      warnings: ["Focus phrase is empty — questions will cover the whole JD evenly."],
      status: "empty",
      message: "No focus phrase set.",
    };
  }

  if (!jd.trim()) errors.push("No job description loaded yet — paste or upload a JD to match against.");
  if (trimmed.length < 3) errors.push("Focus phrase is too short — use at least 3 characters.");

  const keywords = extractKeywords(trimmed);
  if (!errors.length && !keywords.length) {
    errors.push("No usable keywords found — the phrase is only stop words or punctuation.");
  }
  if (trimmed.length < 8 && keywords.length) {
    warnings.push("Very short phrase — add another term or two for sharper question targeting.");
  }

  const matches: PhraseMatch[] = [];
  const matchedKeywords = new Set<string>();

  for (const section of sections) {
    const tokens = tokenSet(`${section.heading}\n${section.body}`);
    const hits: PhraseMatch["hits"] = [];
    for (const keyword of keywords) {
      const hit = matchKeyword(keyword, tokens, section.body);
      if (hit) {
        hits.push({ keyword, matched: hit.matched, kind: hit.kind });
        matchedKeywords.add(keyword);
      }
    }
    if (hits.length) {
      const raw = hits.reduce((s, h) => s + WEIGHT[h.kind], 0) / Math.max(1, keywords.length);
      matches.push({
        heading: section.heading,
        snippet: snippetFor(section.body, hits),
        score: Math.round(Math.min(1, raw) * 100),
        hits,
      });
    }
  }
  matches.sort((a, b) => b.score - a.score);

  const unmatched = keywords.filter((k) => !matchedKeywords.has(k));
  if (unmatched.length && matches.length) {
    warnings.push(`Not found in the JD: ${unmatched.join(", ")}`);
  }

  let status: PhraseAnalysis["status"] = "ok";
  let message = `Matched ${matches.length} JD section${matches.length === 1 ? "" : "s"}.`;
  if (errors.length) {
    status = "invalid";
    message = errors[0]!;
  } else if (!matches.length) {
    status = "no-match";
    message = "This phrase does not appear anywhere in the uploaded JD — questions may drift off-role.";
  } else if ((matches[0]?.score ?? 0) < 40) {
    status = "weak";
    message = "Weak match — only partial or synonym hits were found in the JD.";
  }

  return { phrase: trimmed, keywords, sections, matches, unmatched, errors, warnings, status, message };
}

/** Compact focus brief appended to the stored JD so generation stays aligned. */
export function focusBrief(analysis: PhraseAnalysis) {
  if (analysis.status === "empty" || analysis.status === "invalid") return "";
  const areas = analysis.matches
    .slice(0, 3)
    .map((m) => `${m.heading}: ${m.snippet}`)
    .join(" | ");
  return `\n\nASSESSMENT FOCUS PHRASE: ${analysis.phrase}\nKeywords: ${analysis.keywords.join(", ")}${
    areas ? `\nPrioritise these JD sections: ${areas}` : ""
  }`;
}