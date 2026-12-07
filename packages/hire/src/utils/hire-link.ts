/** Turn a path + search object (TanStack Router style) into a react-router `to` string. */
export function hireLink(path: string, search?: Record<string, unknown>) {
  if (!search) return path;
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(search)) {
    if (v === undefined || v === null || v === "") continue;
    q.set(k, String(v));
  }
  const qs = q.toString();
  return qs ? `${path}?${qs}` : path;
}
