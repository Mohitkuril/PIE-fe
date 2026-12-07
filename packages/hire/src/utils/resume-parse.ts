/**
 * Lightweight client-side résumé field extraction.
 *
 * Runs on the plain text pulled out of the uploaded PDF/DOCX so the candidate
 * intake form can be pre-filled (name, email, phone, current company) the
 * moment the CV lands, instead of asking them to retype it.
 */
export type ResumeFields = {
  name: string;
  email: string;
  phone: string;
  company: string;
};

const NAME_STOP =
  /(curriculum|resume|cv|profile|summary|objective|contact|address|phone|email|linkedin|github|mobile)/i;
const COMPANY_SUFFIX =
  /(pvt\.?\s*ltd|private limited|limited|ltd\.?|llp|inc\.?|llc|technologies|technology|solutions|systems|services|consulting|consultancy|software|labs|group|corp\.?|corporation|industries|enterprises|infotech|global)/i;

function titleCase(s: string) {
  return s
    .toLowerCase()
    .split(/\s+/)
    .map((w) => (w ? w[0]!.toUpperCase() + w.slice(1) : w))
    .join(" ");
}

export function parseResume(raw: string): ResumeFields {
  const text = (raw ?? "").replace(/\r/g, "");
  let lines = text
    .split("\n")
    .map((l) => l.replace(/\s+/g, " ").trim())
    .filter(Boolean);

  // Some PDF extractors return the whole page as one long line. Split those on
  // wide gaps / bullet separators so the header heuristics still have "lines".
  if (lines.length <= 3 && text.length > 200) {
    lines = text
      .split(/\s{2,}|[|•·]|\n/)
      .map((l) => l.replace(/\s+/g, " ").trim())
      .filter(Boolean);
  }

  const email = (text.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i) ?? [""])[0]!.trim();

  let phone = "";
  const phoneCandidates = [
    // Labelled first: "Phone: +91 98765 43210", "Mobile - 9876543210"
    ...(text.match(/(?:phone|mobile|contact|tel|cell)\D{0,12}(\+?[\d][\d\s().-]{7,18}\d)/gi) ?? []),
    ...(text.match(/\+?\d[\d\s().-]{7,18}\d/g) ?? []),
  ];
  for (const m of phoneCandidates) {
    const cleaned = m.replace(/^(?:phone|mobile|contact|tel|cell)\D{0,12}/i, "").trim();
    const digits = cleaned.replace(/\D/g, "");
    if (digits.length >= 10 && digits.length <= 13 && !/^(19|20)\d{2}$/.test(digits)) {
      phone = cleaned;
      break;
    }
  }

  // Name: the first short, mostly-alphabetic line in the header block.
  let name = "";
  const labelledName = text.match(/^\s*name\s*[:-]\s*([A-Za-z.'\- ]{4,60})$/im);
  if (labelledName) name = labelledName[1]!.trim();
  for (const line of name ? [] : lines.slice(0, 16)) {
    if (NAME_STOP.test(line)) continue;
    if (/[@\d]/.test(line)) continue;
    const words = line.split(" ").filter(Boolean);
    if (words.length < 2 || words.length > 5) continue;
    if (!/^[A-Za-z.'\- ]+$/.test(line)) continue;
    if (line.length > 48) continue;
    name = /[a-z]/.test(line) ? line : titleCase(line);
    break;
  }
  if (!name && email) {
    const local = email.split("@")[0]!.replace(/[._\-\d]+/g, " ").trim();
    if (local.split(" ").filter(Boolean).length >= 2) name = titleCase(local);
  }

  // Current company: prefer an explicit "present" experience line, else the first
  // company-looking token near an experience heading.
  let company = "";
  const cleanup = (s: string) =>
    s
      .replace(/\b(present|current|till date|to date)\b/gi, "")
      .replace(/\b(19|20)\d{2}\b/g, "")
      .replace(/[|•·–—]+/g, " ")
      .replace(/\s*[-,]\s*$/, "")
      .replace(/\s+/g, " ")
      .trim();
  const labelledCompany = text.match(
    /(?:current(?:ly)?\s+(?:working\s+(?:at|with)|company|employer)|company\s+name|employer|working\s+(?:at|with))\s*[:\-–]?\s*([A-Za-z0-9&.,'()\- ]{3,70})/i,
  );
  if (labelledCompany) company = cleanup(labelledCompany[1]!);
  const present = lines.find((l) => /(present|current|till date|to date)/i.test(l) && l.length < 140);
  if (present) {
    const parts = present.split(/[|•·,–—-]/).map((p) => cleanup(p)).filter(Boolean);
    company =
      company ||
      parts.find((p) => COMPANY_SUFFIX.test(p)) ||
      parts.find((p) => p.split(" ").length <= 6) ||
      "";
  }
  if (!company) {
    const match = lines.find((l) => COMPANY_SUFFIX.test(l) && l.length < 90);
    if (match) company = cleanup(match);
  }
  if (/^(experience|work experience|professional experience)$/i.test(company)) company = "";
  if (company.length > 60) company = company.slice(0, 60).trim();

  return { name, email, phone, company };
}

/** Human-readable reason each missing field could not be detected. */
export function resumeParseIssues(fields: ResumeFields, text: string): Record<string, string> {
  const issues: Record<string, string> = {};
  const clean = (text ?? "").trim();
  const lineCount = clean.split("\n").filter((l) => l.trim()).length;
  const flat = lineCount <= 3 && clean.length > 200;

  if (!clean) return { document: "Text not detected — no readable text came out of the file." };

  if (!fields.name) {
    issues["Name"] = flat
      ? "Layout mismatch — the file returned one continuous block of text, so the header name line couldn't be isolated."
      : "No short name-like line found in the header. Put your full name on its own line at the top.";
  }
  if (!fields.email) {
    issues["Email"] = /@/.test(clean)
      ? "An '@' was found but it didn't match an email pattern — check for spaces or an image-based email."
      : "No email address pattern found in the text.";
  }
  if (!fields.phone) {
    issues["Phone"] = /\d/.test(clean)
      ? "Digits were found but none formed a 10–13 digit phone number — try labelling it as 'Phone: …'."
      : "No digits detected — the contact block may be an image.";
  }
  if (!fields.company) {
    issues["Current company"] =
      "No current employer detected. Label it as 'Current Company: …' or mark the role as 'Present'.";
  }
  return issues;
}
