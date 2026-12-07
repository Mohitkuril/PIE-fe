import { hirePublicOrigin } from "@pie/api-client";

export function publicOrigin() {
  return hirePublicOrigin();
}

export const candidateLink = (linkToken: string) =>
  `${publicOrigin()}/hire/a/${encodeURIComponent(linkToken)}`;
