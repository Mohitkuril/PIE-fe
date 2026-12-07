import { Toaster, Sonner, TooltipProvider, ThemeProvider } from "@pie/ui";
import { QueryClientProvider } from "@tanstack/react-query";
import { AuthProvider } from "@pie/auth";

import Router from "./Router";
import { queryClient } from "./store/queryClient";
import { DEFAULT_THEME } from "./theme";

const App = () => (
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

export default App;
