import { Toaster, Sonner, TooltipProvider, ThemeProvider } from "@pie/ui";
import { QueryClientProvider } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { AuthProvider, useAuth } from "@pie/auth";
import { Analytics } from "@vercel/analytics/react";

import Router from "./Router";
import { accessScope, createQueryClient } from "./store/queryClient";
import { DEFAULT_THEME } from "./theme";

function SessionRoutes() {
  const [client] = useState(createQueryClient);
  useEffect(() => () => client.clear(), [client]);
  return <QueryClientProvider client={client}><Router /></QueryClientProvider>;
}

function ScopedRoutes() {
  const { user } = useAuth();
  return <SessionRoutes key={accessScope(user)} />;
}

const App = () => (
  <ThemeProvider defaultTheme={DEFAULT_THEME}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <AuthProvider>
        <ScopedRoutes />
      </AuthProvider>
      {import.meta.env.VITE_ENABLE_VERCEL_ANALYTICS === "true" && <Analytics />}
    </TooltipProvider>
  </ThemeProvider>
);

export default App;
