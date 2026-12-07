import { QueryClientProvider } from "@tanstack/react-query";
import { AuthProvider } from "@pie/auth";
import { Sonner, ThemeProvider, Toaster, TooltipProvider } from "@pie/ui";
import Router from "./Router";
import { queryClient } from "./store/queryClient";
import { DEFAULT_THEME } from "./theme";

// Minimal harness so this remote can be developed on its own port without the root app.
// Real routing, layouts and guards live in root/.

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme={DEFAULT_THEME}>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <AuthProvider>
            <Router />
          </AuthProvider>
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
