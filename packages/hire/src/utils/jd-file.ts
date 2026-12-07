// Browser-only JD file text extraction (PDF / DOCX / plain text).

export const JD_ACCEPT = ".txt,.md,.json,.pdf,.doc,.docx,text/plain,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document";

const PDFJS_VERSION = "6.2.108";
const PDFJS_CDN = `https://cdn.jsdelivr.net/npm/pdfjs-dist@${PDFJS_VERSION}/build`;
const MAMMOTH_CDN = "https://cdn.jsdelivr.net/npm/mammoth@1.12.0/mammoth.browser.min.js";
const TESSERACT_CDN = "https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js";

type PdfJsModule = {
  GlobalWorkerOptions: { workerSrc: string };
  getDocument: (opts: { data: ArrayBuffer }) => {
    promise: Promise<{
      numPages: number;
      getPage: (n: number) => Promise<{
        getTextContent: () => Promise<{ items: unknown[] }>;
        getViewport: (o: { scale: number }) => { width: number; height: number };
        render: (o: { canvasContext: CanvasRenderingContext2D; viewport: unknown }) => {
          promise: Promise<void>;
        };
      }>;
    }>;
  };
};

/** How the text was obtained, plus why parsing may have come up short. */
export type ExtractionReport = {
  text: string;
  method: "text-layer" | "ocr" | "docx" | "plain";
  pages: number;
  chars: number;
  notes: string[];
};

type PdfTextItem = { str?: string; transform?: number[]; hasEOL?: boolean };

/**
 * Rebuild visual lines from positioned PDF text items.
 * Flattening a page into one long string destroys the header block layout that
 * résumé parsing (name / company) depends on, so group items by their Y offset.
 */
function itemsToLines(items: unknown[]): string {
  const rows: { y: number; parts: string[] }[] = [];
  for (const raw of items) {
    if (!raw || typeof raw !== "object") continue;
    const it = raw as PdfTextItem;
    const str = typeof it.str === "string" ? it.str : "";
    if (!str.trim()) continue;
    const y = Array.isArray(it.transform) ? Math.round((it.transform[5] ?? 0) * 2) / 2 : 0;
    const row = rows.find((r) => Math.abs(r.y - y) < 3);
    if (row) row.parts.push(str);
    else rows.push({ y, parts: [str] });
  }
  return rows
    .sort((a, b) => b.y - a.y)
    .map((r) => r.parts.join(" ").replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .join("\n");
}

/** Loaded from CDN at runtime: keeps the heavy PDF/DOCX parsers out of the app bundle. */
async function loadPdfJs(): Promise<PdfJsModule> {
  const mod = (await import(/* @vite-ignore */ `${PDFJS_CDN}/pdf.min.mjs`)) as unknown as PdfJsModule;
  mod.GlobalWorkerOptions.workerSrc = `${PDFJS_CDN}/pdf.worker.min.mjs`;
  return mod;
}

function loadScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) return resolve();
    const el = document.createElement("script");
    el.src = src;
    el.async = true;
    el.onload = () => resolve();
    el.onerror = () => reject(new Error("Could not load the document reader"));
    document.head.appendChild(el);
  });
}

export type ProgressFn = (pct: number, label: string) => void;

async function extractPdf(file: File, onP?: ProgressFn): Promise<string> {
  onP?.(5, "Loading PDF reader");
  const pdfjs = await loadPdfJs();
  onP?.(15, "Opening file");
  const buf = await file.arrayBuffer();
  const doc = await pdfjs.getDocument({ data: buf }).promise;
  const pages: string[] = [];
  const max = Math.min(doc.numPages, 20);
  for (let i = 1; i <= max; i++) {
    const page = await doc.getPage(i);
    const content = await page.getTextContent();
    pages.push(itemsToLines(content.items));
    onP?.(15 + Math.round((i / max) * 45), `Extracting text · page ${i} of ${max}`);
  }
  return pages.join("\n\n").trim();
}

type TesseractGlobal = {
  recognize: (
    image: HTMLCanvasElement,
    lang: string,
    opts?: Record<string, unknown>,
  ) => Promise<{ data: { text: string } }>;
};

/**
 * OCR fallback for scanned/image-only PDFs: render each page to a canvas and
 * run Tesseract over it. Slower, so it only runs when the text layer is empty.
 */
async function ocrPdf(file: File, maxPages = 3, onP?: ProgressFn): Promise<{ text: string; pages: number }> {
  const pdfjs = await loadPdfJs();
  onP?.(62, "Scanned CV — loading OCR engine");
  await loadScript(TESSERACT_CDN);
  const Tesseract = (window as unknown as { Tesseract?: TesseractGlobal }).Tesseract;
  if (!Tesseract) throw new Error("Could not load the OCR engine");
  const doc = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
  const count = Math.min(doc.numPages, maxPages);
  const out: string[] = [];
  for (let i = 1; i <= count; i++) {
    const page = await doc.getPage(i);
    const viewport = page.getViewport({ scale: 2 });
    const canvas = document.createElement("canvas");
    canvas.width = Math.floor(viewport.width);
    canvas.height = Math.floor(viewport.height);
    const ctx = canvas.getContext("2d");
    if (!ctx) continue;
    await page.render({ canvasContext: ctx, viewport }).promise;
    onP?.(65 + Math.round(((i - 1) / count) * 25), `Running OCR · page ${i} of ${count}`);
    const res = await Tesseract.recognize(canvas, "eng");
    out.push((res?.data?.text ?? "").trim());
  }
  return { text: out.join("\n\n").trim(), pages: count };
}

async function extractDocx(file: File, onP?: ProgressFn): Promise<string> {
  onP?.(10, "Loading DOCX reader");
  await loadScript(MAMMOTH_CDN);
  onP?.(40, "Extracting text");
  const mammoth = (window as unknown as {
    mammoth?: { extractRawText: (o: { arrayBuffer: ArrayBuffer }) => Promise<{ value: string }> };
  }).mammoth;
  if (!mammoth) throw new Error("Could not load the DOCX reader — paste the JD text instead");
  const buf = await file.arrayBuffer();
  const res = await mammoth.extractRawText({ arrayBuffer: buf });
  return (res.value || "").trim();
}

export async function extractJdText(file: File): Promise<string> {
  const name = file.name.toLowerCase();
  if (name.endsWith(".pdf")) return extractPdf(file);
  if (name.endsWith(".docx")) return extractDocx(file);
  if (name.endsWith(".doc")) {
    throw new Error("Legacy .doc files aren't supported — save it as .docx or PDF and try again.");
  }
  return (await file.text()).trim();
}

/**
 * Same as extractJdText, but reports how the text was obtained and falls back
 * to OCR for scanned PDFs so résumé autofill still has something to work with.
 */
export async function extractTextWithReport(file: File, onP?: ProgressFn): Promise<ExtractionReport> {
  const name = file.name.toLowerCase();
  const notes: string[] = [];

  if (name.endsWith(".doc")) {
    throw new Error("Legacy .doc files aren't supported — save it as .docx or PDF and try again.");
  }

  if (name.endsWith(".pdf")) {
    let text = "";
    try {
      text = await extractPdf(file, onP);
    } catch {
      notes.push("The PDF text layer could not be read — falling back to OCR.");
    }
    if (text.trim().length >= 80) {
      return { text, method: "text-layer", pages: 0, chars: text.length, notes };
    }
    notes.push(
      text.trim().length
        ? "Text not detected reliably (only a few characters in the PDF text layer) — this looks like a scanned or image-based CV, so OCR was used."
        : "Text not detected in the PDF — it appears to be a scan or image, so OCR was used.",
    );
    const ocr = await ocrPdf(file, 3, onP);
    if (ocr.text.length < 40) {
      throw new Error(
        "We couldn't read any text from this PDF, even with OCR. It may be a low-resolution scan or a photo. Try exporting a text-based PDF, or fill the fields in manually.",
      );
    }
    notes.push(`OCR read ${ocr.pages} page${ocr.pages === 1 ? "" : "s"}.`);
    return { text: ocr.text, method: "ocr", pages: ocr.pages, chars: ocr.text.length, notes };
  }

  if (name.endsWith(".docx")) {
    const text = await extractDocx(file, onP);
    if (text.length < 40) throw new Error("This DOCX contained almost no readable text.");
    return { text, method: "docx", pages: 0, chars: text.length, notes };
  }

  const text = (await file.text()).trim();
  if (text.length < 40) throw new Error("This file contained almost no readable text.");
  return { text, method: "plain", pages: 0, chars: text.length, notes };
}