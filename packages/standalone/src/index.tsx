import type { ComponentType } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Link, Route, Routes } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AuthProvider } from "@pie/auth";
import { PIEHIRE_DEFAULT_THEME, Sonner, ThemeProvider, Toaster, TooltipProvider } from "@pie/ui";

/**
 * Runs one micro frontend on its own port (`pnpm --filter ./<app> dev:standalone`): a page list at "/"
 * and each exposed page at "/<PageName>". Real routing, layouts and guards live in root/.
 */
export function renderStandalone(pages: Record<string, ComponentType>) {
  const names = Object.keys(pages);
  createRoot(document.getElementById("root")!).render(
    <QueryClientProvider client={new QueryClient()}>
      <ThemeProvider defaultTheme={PIEHIRE_DEFAULT_THEME}>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <AuthProvider>
            <BrowserRouter>
              <Routes>
                <Route
                  path="/"
                  element={
                    <ul className="space-y-2 p-8">
                      {names.map((n) => (
                        <li key={n}>
                          <Link className="text-primary underline" to={`/${n}`}>
                            {n}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  }
                />
                {names.map((n) => {
                  const Page = pages[n];
                  return <Route key={n} path={`/${n}/*`} element={<Page />} />;
                })}
              </Routes>
            </BrowserRouter>
          </AuthProvider>
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>,
  );
}
