import { QueryClient } from "@tanstack/react-query";

// One React Query client for the shell and every remote (@tanstack/react-query is a shared singleton).
export const queryClient = new QueryClient({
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
