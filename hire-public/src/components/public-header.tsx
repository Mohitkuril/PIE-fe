import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Logo } from "@pie/hire/components/ui-kit";
import { cn } from "@pie/ui";
import { ThemeToggle } from "./theme-toggle";

/** Align the wordmark and actions with the public page below. Keep live assessments distraction-free. */
export function PublicHeader({ children, className, live, homeLink }: {
  children?: ReactNode;
  className?: string;
  live?: boolean;
  homeLink?: boolean;
}) {
  return (
    <header className="relative z-10 border-b border-border bg-card">
      <div className={cn("mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6", className)}>
        {homeLink ? <Link to="/hire/site" aria-label="PieHire home" className="inline-flex rounded-lg"><Logo /></Link> : <Logo />}
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          {!live && <ThemeToggle />}
          {children}
        </div>
      </div>
    </header>
  );
}
