import type { IntelligenceFilters } from "@pie/api-client";

export function parseFilters(params: URLSearchParams): IntelligenceFilters {
  const page = Number(params.get("page"));
  const size = Number(params.get("size"));
  const sort = params.get("sort") ?? "";
  const filters: IntelligenceFilters = {
    page: Number.isSafeInteger(page) && page >= 0 ? page : 0,
    size: [25, 50, 100].includes(size) ? size : 25,
    sort: ["candidate", "job", "cv", "assessment", "stage", "status"].includes(sort) ? sort : "created",
    direction: params.get("direction") === "asc" ? "asc" : "desc",
  };
  for (const key of ["candidate", "job", "client", "recruiter", "id", "q", "stage", "status"] as const) {
    const value = params.get(key);
    if (value) filters[key] = value.slice(0, key === "q" ? 200 : 40);
  }
  if (filters.id) filters.page = 0;
  return filters;
}
