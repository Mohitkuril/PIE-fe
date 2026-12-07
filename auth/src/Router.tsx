// Standalone routes for working on the auth remote on its own (`pnpm --filter ./auth dev:standalone`).
// Inside PIE these pages are mounted by root/src/Router.tsx.
import { BrowserRouter, Link, Route, Routes } from "react-router-dom";
import * as pages from "./views/index";

export default function Router() {
  const names = Object.keys(pages) as (keyof typeof pages)[];
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
            <ul className="p-8 space-y-2">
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
  );
}
