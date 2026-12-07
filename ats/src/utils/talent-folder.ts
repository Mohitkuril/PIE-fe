// Auto-classifies a CV into a specialisation sub-folder from its skills/text. Client-safe.
const TRACKS: Array<[string, RegExp]> = [
  ["Full stack", /\b(full[\s-]?stack|mern|mean)\b/i],
  ["Mobile", /\b(android|ios|swift|kotlin|flutter|react native)\b/i],
  ["DevOps / Cloud", /\b(devops|kubernetes|docker|terraform|aws|azure|gcp|ci\/cd|jenkins)\b/i],
  ["Data / AI", /\b(data scien|machine learning|ml|pandas|spark|tableau|power ?bi|data engineer|nlp|llm)\b/i],
  ["QA / Testing", /\b(qa|selenium|test automation|cypress|manual testing)\b/i],
  ["Frontend", /\b(react|angular|vue|frontend|front-end|javascript|typescript|css|html|next\.?js)\b/i],
  ["Backend", /\b(java|spring|node|python|django|golang|\.net|c#|backend|back-end|microservices|sql|php)\b/i],
  ["Sales / BD", /\b(sales|business development|bdm|lead generation|account manag)\b/i],
  ["Finance / Wealth", /\b(wealth|hni|portfolio|mutual fund|equity|banking|finance)\b/i],
];

export function classifyTrack(text: string): string {
  const t = text.slice(0, 20000);
  const fe = TRACKS.find(([n]) => n === "Frontend")![1].test(t);
  const be = TRACKS.find(([n]) => n === "Backend")![1].test(t);
  for (const [name, re] of TRACKS) {
    if (name === "Frontend" || name === "Backend") {
      if (fe && be) return "Full stack";
      if (fe) return "Frontend";
      if (be) return "Backend";
      continue;
    }
    if (re.test(t)) return name;
  }
  return "General";
}

export function groupFolders<T>(items: T[], role: (x: T) => string, text: (x: T) => string) {
  const map = new Map<string, Map<string, T[]>>();
  for (const it of items) {
    const r = role(it) || "Unassigned role";
    const tr = classifyTrack(text(it));
    if (!map.has(r)) map.set(r, new Map());
    const sub = map.get(r)!;
    sub.set(tr, [...(sub.get(tr) ?? []), it]);
  }
  return map;
}
