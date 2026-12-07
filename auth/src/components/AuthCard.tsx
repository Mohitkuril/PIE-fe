import { useEffect, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { cn, PieLogoIcon } from "@pie/ui";

/**
 * The one layout every sign-in / sign-up screen uses: a navy brand panel (large screens) beside the form,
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
    <main className="grid min-h-screen bg-background lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <aside className="hidden flex-col justify-between bg-ink p-10 text-ink-foreground lg:flex xl:p-14" data-testid="auth-brand">
        <div className="flex items-center gap-3">
          <PieLogoIcon className="h-10 w-10" iconClassName="h-5 w-5" />
          <span className="font-display text-xl font-bold">PIE</span>
        </div>
        <div className="max-w-md">
          <p className="label-mono text-ink-muted">PIE Screening · PIE Hire</p>
          <p className="mt-4 font-display text-4xl font-semibold leading-tight">Hiring intelligence, from CV to offer.</p>
          <p className="mt-4 text-sm leading-relaxed text-ink-muted">Screen CVs against your job descriptions, run AI interviews and move candidates through one pipeline.</p>
        </div>
        <p className="text-xs text-ink-muted">© {new Date().getFullYear()} PIE</p>
      </aside>

      <div className="flex items-center justify-center p-4 py-10 sm:p-8">
        <div className={cn("w-full animate-fade-in", wide ? "max-w-xl" : "max-w-sm")}>
          {back && (
            <button
              type="button"
              onClick={() => navigate(back.to)}
              className="mb-8 inline-flex cursor-pointer items-center gap-1.5 rounded-sm text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              {back.label}
            </button>
          )}
          <PieLogoIcon className="mb-6 h-11 w-11 lg:hidden" iconClassName="h-5 w-5" />
          <h1 className="font-display text-[28px] font-semibold leading-tight text-foreground">{title}</h1>
          <p className="mb-8 mt-2 text-sm text-muted-foreground">{subtitle}</p>
          {children}
          {footer && <div className="mt-8 border-t border-border pt-6 text-center">{footer}</div>}
        </div>
      </div>
    </main>
  );
}

/** A small text button under the form, e.g. "Already have an account? Sign in". */
export function AuthLink({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" onClick={onClick} className="cursor-pointer rounded-sm text-sm text-muted-foreground transition-colors hover:text-foreground">
      {children}
    </button>
  );
}
