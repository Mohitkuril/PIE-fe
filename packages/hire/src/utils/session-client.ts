const KEY = "plutus_session";

export type StoredSession = {
  token: string;
  user: { id: string; email: string; full_name: string; role: "super_admin" | "admin" | "recruiter" };
};

export function saveSession(session: StoredSession) {
  localStorage.setItem(KEY, JSON.stringify(session));
}

export function readSession(): StoredSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw) as StoredSession;
  } catch {
    /* ignore */
  }
  const token = localStorage.getItem("pie_access_token");
  if (!token) return null;
  return {
    token,
    user: { id: "", email: "", full_name: "", role: "recruiter" },
  };
}

export function clearSession() {
  localStorage.removeItem(KEY);
}
