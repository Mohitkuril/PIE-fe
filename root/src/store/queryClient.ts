import { QueryClient } from "@tanstack/react-query";
import type { User } from "@pie/auth";

export function accessScope(user: User | null) {
  if (!user) return "public";
  return JSON.stringify([
    user.company_id ?? user.company_details?.id, user.id, user.role, user.originalRole,
    user.isBlocked, user.permissions, user.features?.map(feature => feature.code).sort(), user.feature_ids,
  ]);
}

// All remotes in this scope share one cache. Never reuse it across access changes.
export const createQueryClient = () => new QueryClient({
  defaultOptions: {
    queries: {
      retry: (failureCount, error: Error) => {
        // Don't retry on authentication or permission errors
        const msg = error?.message || "";
        if (msg.includes("401") || msg.includes("403") || msg.includes("Unauthorized") || msg.includes("Forbidden")) {
          return false;
        }
        return failureCount < 1; // Retry once for other types of errors
      },
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000, // Keep data fresh for 5 minutes
      gcTime: 10 * 60 * 1000, // Garbage collect unused data after 10 minutes
    },
  },
});
