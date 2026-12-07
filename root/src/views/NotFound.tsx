import { useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, Home } from "lucide-react";
import { PieLogoIcon } from "@pie/ui";

const LINKS = [
  { to: "/hire/dashboard", label: "Dashboard" },
  { to: "/hire/ats", label: "Jobs & candidates" },
  { to: "/hire/c2h", label: "Payroll" },
  { to: "/login", label: "Sign in" },
];

/** Page for any unknown route: the PIE HIRE 404 with a way back to the workspace. */
const NotFound = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const path = location.pathname.length > 42 ? `${location.pathname.slice(0, 41)}…` : location.pathname;

  useEffect(() => {
    document.title = "404 — Page not found · PIE HIRE";
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <main className="grid min-h-screen place-items-center bg-background px-5 py-8 text-foreground">
      <div className="w-full max-w-[660px] text-center animate-fade-in">
        <div className="mb-2 flex items-center justify-center gap-3 text-[26px] font-semibold">
          <PieLogoIcon className="h-12 w-12" iconClassName="h-7 w-7" />
          <span>PIE <strong className="text-primary">Hire</strong></span>
        </div>

        <svg
          viewBox="0 0 560 400"
          role="img"
          aria-label="The PIE Hire badge sitting between two fours, reading 404, with a missing job card and CV card floating nearby."
          className="mx-auto -mb-1.5 block h-auto w-full max-w-[520px] overflow-visible"
        >
          <defs>
            <linearGradient id="nf-digit" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="hsl(var(--foreground))" />
              <stop offset="1" stopColor="hsl(var(--muted-foreground))" />
            </linearGradient>
            <filter id="nf-soft" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="12" />
            </filter>
          </defs>

          <ellipse cx="280" cy="352" rx="150" ry="17" fill="hsl(var(--ink))" opacity="0.1" filter="url(#nf-soft)" />

          <circle cx="280" cy="190" r="86" fill="none" stroke="hsl(var(--muted-foreground))" strokeOpacity="0.4" strokeWidth="1.5" strokeDasharray="5 9" />
          <g className="motion-safe:animate-spin" style={{ transformOrigin: "280px 190px", animationDuration: "22s" }}>
            <circle cx="366" cy="190" r="5.5" fill="hsl(var(--primary))" />
            <circle cx="366" cy="190" r="11" fill="hsl(var(--primary))" opacity="0.18" />
          </g>

          <g fontFamily="'Bricolage Grotesque', 'Figtree', sans-serif" fontWeight="700" fontSize="200">
            <text x="212" y="252" textAnchor="end" fill="url(#nf-digit)">4</text>
            <text x="348" y="252" textAnchor="start" fill="url(#nf-digit)">4</text>
          </g>

          {/* The PIE badge (same mark as PieLogoIcon), standing in for the 0. */}
          <g transform="translate(222 132)">
            <rect width="116" height="116" rx="26" fill="#0b0f19" />
            <g transform="translate(22 22) scale(3)" fill="none" stroke="#fff" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z" />
              <path d="M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z" />
              <path d="M12 18V11.5C12 9.5 10.5 8.5 9 8.5" />
              <path d="M12 11.5C12 9.5 13.5 8.5 15 8.5" />
            </g>
          </g>

          <g transform="translate(424 74) rotate(-8)">
            <rect width="118" height="86" rx="12" fill="hsl(var(--card))" stroke="hsl(var(--border))" strokeDasharray="6 6" />
            <text x="16" y="24" fontFamily="Figtree, sans-serif" fontSize="13" fontWeight="600" fill="hsl(var(--foreground))">JOB OPENING</text>
            <rect x="16" y="34" width="86" height="7" rx="3.5" fill="hsl(var(--border))" />
            <rect x="16" y="50" width="66" height="7" rx="3.5" fill="hsl(var(--border))" />
            <circle cx="97" cy="66" r="12" fill="hsl(var(--primary) / 0.09)" />
            <text x="97" y="71" textAnchor="middle" fontFamily="'Bricolage Grotesque', sans-serif" fontSize="15" fontWeight="700" fill="hsl(var(--primary))">?</text>
          </g>

          <g transform="translate(38 268) rotate(7)">
            <rect width="104" height="72" rx="12" fill="hsl(var(--card))" stroke="hsl(var(--border))" strokeDasharray="6 6" />
            <circle cx="27" cy="27" r="11" fill="hsl(var(--border))" />
            <text x="46" y="28" fontFamily="Figtree, sans-serif" fontSize="13" fontWeight="600" fill="hsl(var(--foreground))">CV</text>
            <rect x="46" y="34" width="28" height="7" rx="3.5" fill="hsl(var(--primary) / 0.09)" />
            <rect x="16" y="52" width="72" height="6" rx="3" fill="hsl(var(--border))" />
          </g>

          <path d="M118 96 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3z" fill="hsl(var(--primary))" />
          <g fill="hsl(var(--muted-foreground))">
            <circle cx="470" cy="238" r="4" />
            <circle cx="86" cy="196" r="3" />
            <circle cx="392" cy="112" r="2.5" />
          </g>
        </svg>

        <p className="label-mono mb-3.5 text-primary">Error 404</p>
        <h1 className="mb-3.5 font-display text-[32px] font-bold leading-tight">The right talent. The wrong link.</h1>
        <p className="mx-auto mb-7 max-w-[44ch] text-base leading-relaxed text-muted-foreground">
          We couldn’t find this page in PIE Hire. Return to your hiring workspace to continue with jobs, candidates and interviews.
        </p>

        <div className="mb-6 flex flex-wrap justify-center gap-3">
          <Link
            to="/hire/ats"
            className="inline-flex items-center gap-2 rounded-full bg-primary px-[22px] py-3 text-[15px] font-semibold text-primary-foreground shadow-[0_14px_28px_-14px_hsl(var(--primary))] transition-colors hover:bg-primary/90"
          >
            <Home className="h-4 w-4" aria-hidden="true" />
            Back to PIE Hire ATS
          </Link>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-border bg-card px-[22px] py-3 text-[15px] font-semibold text-foreground transition-colors hover:border-muted-foreground"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Go back
          </button>
        </div>

        <nav aria-label="Helpful links" className="mb-6 flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm">
          {LINKS.map((l) => (
            <Link key={l.to} to={l.to} className="border-b border-transparent text-muted-foreground transition-colors hover:border-primary hover:text-primary">
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="inline-flex max-w-full items-center gap-2 rounded-full border border-dashed border-border bg-card px-4 py-1.5 font-mono text-[11.5px] text-muted-foreground">
          <span className="h-[7px] w-[7px] shrink-0 rounded-full bg-primary motion-safe:animate-pulse" aria-hidden="true" />
          <span>Page not found</span>
          <code className="truncate">{path}</code>
        </div>

        <footer className="mt-8 text-xs text-muted-foreground opacity-80">PIE HIRE · Recruitment · Assessments · Payroll</footer>
      </div>
    </main>
  );
};

export default NotFound;
