import { useEffect, useId, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, AudioLines, BadgeCheck, FileSearch } from "lucide-react";
import { cn, PieLogoIcon, ThemeToggle } from "@pie/ui";

function Brand() {
  return (
    <div className="flex items-center gap-2.5 font-display text-2xl font-bold tracking-[-.05em]">
      <PieLogoIcon className="size-9" iconClassName="size-6" />
      PieHire
    </div>
  );
}

/** A compact version of the landing page's brain and its three hiring signals. */
function HiringSignals() {
  const id = useId();
  return (
    <svg aria-hidden="true" viewBox="0 0 420 232" fill="none" className="mx-auto w-full max-w-md motion-safe:animate-scale-in">
      <defs>
        <radialGradient id={id + "-halo"} className="text-coral">
          <stop stopColor="currentColor" stopOpacity=".26" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={id + "-line"} className="text-coral" x1="0%" x2="55%" y1="0%" y2="100%">
          <stop stopColor="currentColor" />
          <stop offset=".45" stopColor="hsl(var(--ink-foreground))" />
          <stop offset="1" stopColor="currentColor" />
        </linearGradient>
        <path id={id + "-brain"} d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z M12 18V11.5C12 9.5 10.5 8.5 9 8.5 M12 11.5C12 9.5 13.5 8.5 15 8.5" />
      </defs>
      <ellipse cx="210" cy="116" rx="172" ry="116" fill={`url(#${id}-halo)`} />
      <g stroke="currentColor" className="text-ink-muted/30">
        <circle cx="210" cy="116" r="96" />
        <circle cx="210" cy="116" r="108" strokeDasharray="1 6" strokeWidth="5" />
        <path d="M0 134H80L108 162H150M420 103H340L306 69H274M420 128H314L295 109H276" />
      </g>
      <g className="text-coral" stroke="currentColor" strokeLinecap="round">
        <path d="M44 74H110L140 104H166M376 47H316L274 89H253M353 180H301L264 143H247" />
        <g transform="translate(138 44) scale(6)" strokeLinejoin="round">
          <use href={`#${id}-brain`} strokeWidth="3.5" strokeOpacity=".15" />
          <use href={`#${id}-brain`} strokeWidth="1.8" fill="currentColor" fillOpacity=".14" />
          <use href={`#${id}-brain`} strokeWidth=".5" stroke={`url(#${id}-line)`} />
        </g>
        {([[44,74,FileSearch], [376,47,AudioLines], [353,180,BadgeCheck]] as const).map(([x, y, Icon]) => (
          <g key={x} transform={`translate(${x} ${y})`}>
            <circle r="25" className="fill-ink stroke-ink-muted/50" />
            <Icon x="-11" y="-11" size="22" strokeWidth="1.6" className="text-ink-foreground" />
          </g>
        ))}
      </g>
    </svg>
  );
}

/**
 * The one layout every sign-in / sign-up screen uses: a brand panel (large screens) beside the form,
 * which has an optional back link, the title, subtitle, the form and a footer link.
 */
export function AuthCard({ title, subtitle, back, wide = false, footer, children }: {
  title: string;
  subtitle: ReactNode;
  back?: { label: string; to: string };
  wide?: boolean;
  footer?: ReactNode;
  children: ReactNode;
}) {
  const navigate = useNavigate();
  useEffect(() => {
    document.title = `${title} · PIE`;
  }, [title]);
  return (
    <main className="grid min-h-svh grid-cols-1 bg-background lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <aside className="pie-ink hidden flex-col justify-between gap-8 bg-ink p-10 text-ink-foreground lg:flex xl:p-14" data-testid="auth-brand">
        <Brand />
        <div className="mx-auto w-full max-w-md">
          <HiringSignals />
          <p className="mt-8 font-display text-[clamp(2.75rem,4.75vw,4.5rem)] font-semibold leading-[1.02] tracking-[-.055em]">
            Hire with <span className="block text-coral">evidence.</span>
          </p>
          <p className="mt-4 max-w-sm text-base leading-relaxed text-ink-muted">Screen CVs, run AI interviews and follow every candidate from application to offer.</p>
        </div>
        <p className="text-xs text-ink-muted">© {new Date().getFullYear()} PieHire</p>
      </aside>

      <div className="flex min-w-0 flex-col p-4 sm:p-8 lg:p-10">
        <div className="flex items-center justify-between gap-3 lg:justify-end">
          <div className="lg:hidden"><Brand /></div>
          <ThemeToggle />
        </div>
        <div className={cn("mx-auto my-auto w-full py-6 motion-safe:animate-fade-in sm:py-8", wide ? "max-w-xl" : "max-w-md")}>
          {back && (
            <button
              type="button"
              onClick={() => navigate(back.to)}
              className="mb-3 inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-sm text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-primary"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              {back.label}
            </button>
          )}
          <h1 className="font-display text-3xl font-semibold leading-tight tracking-[-.04em] text-foreground sm:text-4xl">{title}</h1>
          <p className="mb-6 mt-2 text-[15px] leading-relaxed text-muted-foreground [overflow-wrap:anywhere]">{subtitle}</p>
          {children}
          {footer && <div className="mt-6 border-t border-border pt-3 text-center">{footer}</div>}
        </div>
      </div>
    </main>
  );
}

/** A small text button under the form, e.g. "Already have an account? Sign in". */
export function AuthLink({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" onClick={onClick} className="min-h-11 cursor-pointer rounded-sm text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-primary">
      {children}
    </button>
  );
}
