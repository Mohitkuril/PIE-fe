/** Read Hire env *key names* only through this module. Never log values. */

import { BASE_URL } from "../auth";

export const HIRE_ENV_KEYS = {
  apiBaseUrl: "VITE_API_BASE_URL",
  publicOrigin: "VITE_PUBLIC_ORIGIN",
} as const;

type EnvBag = Record<string, string | undefined>;

function readEnv(name: string): string {
  const meta = (import.meta as ImportMeta & { env?: EnvBag }).env ?? {};
  return (meta[name] ?? "").trim();
}

/** pie-backend API prefix, e.g. `/api/v1` or `http://localhost:8000/api/v1`. */
export function hireApiBaseUrl(): string {
  return (BASE_URL || "/api/v1").replace(/\/+$/, "");
}

export function hirePublicOrigin(): string {
  const explicit = readEnv(HIRE_ENV_KEYS.publicOrigin);
  if (explicit) return explicit.replace(/\/+$/, "");
  if (typeof window !== "undefined") return window.location.origin;
  return "";
}
