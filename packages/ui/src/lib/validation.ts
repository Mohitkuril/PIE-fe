// Small, plain validators for forms. Each returns an error message, or null when the value is fine.

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function requiredError(value: string, label: string): string | null {
  return value.trim() ? null : `${label} is required`;
}

export function emailError(value: string): string | null {
  if (!value.trim()) return "Email is required";
  return EMAIL_RE.test(value.trim()) ? null : "Enter a valid email address, like name@company.com";
}

export function minLengthError(value: string, min: number, label: string): string | null {
  if (!value) return `${label} is required`;
  return value.length >= min ? null : `${label} must be at least ${min} characters`;
}

export function numberError(value: string, label: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return `${label} is required`;
  return Number.isFinite(Number(trimmed.replace(/,/g, ""))) ? null : `Enter a valid number for ${label.toLowerCase()}`;
}

export function urlError(value: string): string | null {
  if (!value.trim()) return "Website is required";
  try {
    const url = new URL(value.trim());
    return url.protocol === "http:" || url.protocol === "https:" ? null : "Enter a web address starting with https://";
  } catch {
    return "Enter a web address starting with https://";
  }
}

/** Keeps only the fields that have an error. */
export function collectErrors<K extends string>(checks: Record<K, string | null>): Partial<Record<K, string>> {
  const errors: Partial<Record<K, string>> = {};
  for (const key of Object.keys(checks) as K[]) {
    const message = checks[key];
    if (message) errors[key] = message;
  }
  return errors;
}

/** Moves keyboard focus to the first field with an error (ids follow the `${prefix}${field}` pattern). */
export function focusFirstError(errors: Record<string, string | undefined>, prefix = ""): void {
  const first = Object.keys(errors).find((key) => errors[key]);
  if (first) document.getElementById(`${prefix}${first}`)?.focus();
}
