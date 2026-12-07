import { QueryClient } from "@tanstack/react-query";

// Used only by the standalone harness (App.tsx). Inside PIE the shell's QueryClient is shared.
export const queryClient = new QueryClient();
