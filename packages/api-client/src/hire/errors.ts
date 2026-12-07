/** Errors thrown by the Hire adapter. */

export class HireConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "HireConfigError";
  }
}

/** HTTP error from pie-backend Hire routes (`{"detail": "..."}`, optional `code`). */
export class HireApiError extends Error {
  readonly status: number;
  readonly code?: string;
  readonly detail: string;

  constructor(detail: string, status: number, code?: string) {
    const message =
      code === "ai_unavailable"
        ? detail || "AI is temporarily unavailable. Please try again shortly."
        : detail || `Hire request failed (${status})`;
    super(message);
    this.name = "HireApiError";
    this.status = status;
    this.code = code;
    this.detail = detail || message;
  }

  get aiUnavailable(): boolean {
    return this.status === 503 || this.code === "ai_unavailable";
  }
}

export function extractHireErrorDetail(body: unknown): string {
  if (body == null) return "";
  if (typeof body === "string") return body;
  if (typeof body !== "object") return "";
  const rec = body as Record<string, unknown>;
  const raw = rec.detail ?? rec.error ?? rec.message;
  if (typeof raw === "string") return raw;
  if (Array.isArray(raw)) {
    return raw
      .map((item) => {
        if (typeof item === "string") return item;
        if (item && typeof item === "object") {
          const row = item as Record<string, unknown>;
          if (typeof row.msg === "string") return row.msg;
          if (typeof row.message === "string") return row.message;
        }
        return "";
      })
      .filter(Boolean)
      .join("; ");
  }
  if (raw && typeof raw === "object") {
    const row = raw as Record<string, unknown>;
    if (typeof row.message === "string") return row.message;
    if (typeof row.msg === "string") return row.msg;
  }
  return "";
}

export function extractHireErrorCode(body: unknown): string | undefined {
  if (!body || typeof body !== "object") return undefined;
  const rec = body as Record<string, unknown>;
  if (typeof rec.code === "string") return rec.code;
  if (rec.detail && typeof rec.detail === "object" && typeof (rec.detail as Record<string, unknown>).code === "string") {
    return (rec.detail as Record<string, unknown>).code as string;
  }
  return undefined;
}
