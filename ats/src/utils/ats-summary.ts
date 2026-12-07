export function stageConversion(count: number, previous: number | undefined): string {
  return previous === undefined || previous === 0 ? "–" : `${Math.round(count / previous * 100)}%`;
}

export function setupProgress(clients: number, submissions: number, interviews: number, consultancy: boolean) {
  const steps = [consultancy ? clients > 0 : undefined, submissions > 0, interviews > 0].filter((value): value is boolean => value !== undefined);
  return { done: steps.filter(Boolean).length, total: steps.length, complete: steps.every(Boolean) };
}

export function initials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map(part => part[0] ?? "").join("").toUpperCase() || "?";
}