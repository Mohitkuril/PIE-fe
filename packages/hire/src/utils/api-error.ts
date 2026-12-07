import { toast } from "sonner";
import { clearSession } from "./session-client";

const AUTH_HINTS = ["not authenticated", "session expired", "forbidden", "account unavailable"];

export function errorMessage(err: unknown): string {
  if (err instanceof Error && err.message) return err.message;
  if (typeof err === "string") return err;
  return "Something went wrong";
}

export function isAuthError(err: unknown): boolean {
  const m = errorMessage(err).toLowerCase();
  return AUTH_HINTS.some((h) => m.includes(h));
}

/** Returns true when the error was an expired/invalid session and the user was signed out. */
export function handleApiError(err: unknown, fallback: string): boolean {
  if (isAuthError(err)) {
    clearSession();
    toast.error("Your session expired — please sign in again");
    if (typeof window !== "undefined") window.location.assign("/");
    return true;
  }
  const msg = errorMessage(err);
  toast.error(msg && msg !== "Something went wrong" ? `${fallback}: ${msg}` : fallback);
  return false;
}
