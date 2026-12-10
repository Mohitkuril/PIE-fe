import { useState, type ReactNode } from "react";
import { Menu, X } from "lucide-react";
import { Logo } from "@pie/hire/components/ui-kit";
import { ThemeToggle } from "./theme-toggle";
import { NavLink } from "react-router-dom";

const NAV = [
  { to: "/old/hire/site/platform", label: "Platform" },
  { to: "/old/hire/site/access-layers", label: "Access layers" },
  { to: "/old/hire/site/integrity", label: "Integrity engine" },
  { to: "/old/hire/site/contact", label: "Contact" },
] as const;

function SiteHeader() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-4">
        <NavLink to="/old/hire/site" aria-label="PIE HIRE home">
          <Logo />
        </NavLink>
        <nav className="hidden items-center gap-1 md:flex">
          {NAV.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              className={({ isActive }) =>
                `rounded-full px-4 py-2 text-sm transition ${isActive ? "text-foreground bg-secondary/60" : "text-muted-foreground hover:text-foreground"}`
              }
            >
              {n.label}
            </NavLink>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <NavLink
            to="/login"
            className="glow-ring hidden rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition hover:brightness-110 sm:inline-flex"
          >
            Sign in
          </NavLink>
          <button
            aria-label="Toggle navigation"
            onClick={() => setOpen((v) => !v)}
            className="rounded-lg border border-border p-2 text-muted-foreground md:hidden"
          >
            {open ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>
        </div>
      </div>
      {open && (
        <nav className="border-t border-border/70 px-6 py-3 md:hidden">
          {NAV.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              onClick={() => setOpen(false)}
              className="block rounded-lg px-2 py-2.5 text-sm text-muted-foreground transition hover:text-foreground"
            >
              {n.label}
            </NavLink>
          ))}
          <NavLink
            to="/login"
            onClick={() => setOpen(false)}
            className="mt-2 block rounded-lg bg-primary px-4 py-2.5 text-center text-sm font-semibold text-primary-foreground"
          >
            Sign in
          </NavLink>
        </nav>
      )}
    </header>
  );
}

function SiteFooter() {
  return (
    <footer className="border-t border-border/70 bg-secondary/20">
      <div className="mx-auto grid max-w-6xl gap-8 px-6 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div className="sm:col-span-2">
          <Logo />
          <p className="mt-4 max-w-sm text-xs leading-relaxed text-muted-foreground">
            PIE HIRE runs the entire first round — adaptive interviewing, live coding assessment,
            behavioural and confidence analysis, and second-device cheating forensics — then returns a
            structured Candidate Intelligence Report. Plus a built-in recruitment pipeline.
          </p>
        </div>
        <div>
          <p className="text-[11px] uppercase tracking-[0.16em] text-primary">Product</p>
          <div className="mt-3 space-y-2 text-xs">
            {NAV.map((n) => (
              <NavLink key={n.to} to={n.to} className="block text-muted-foreground hover:text-foreground">
                {n.label}
              </NavLink>
            ))}
          </div>
        </div>
        <div>
          <p className="text-[11px] uppercase tracking-[0.16em] text-primary">Console</p>
          <div className="mt-3 space-y-2 text-xs">
            <NavLink to="/login" className="block text-muted-foreground hover:text-foreground">
              Recruiter sign-in
            </NavLink>
            <NavLink to="/login" className="block text-muted-foreground hover:text-foreground">
              Super user console
            </NavLink>
            <a
              href="mailto:hello@plutussolutions.in"
              className="block text-muted-foreground hover:text-foreground"
            >
              hello@plutussolutions.in
            </a>
          </div>
        </div>
      </div>
      <div className="border-t border-border/70 px-6 py-5 text-center text-[11px] text-muted-foreground">
        © {new Date().getFullYear()} PIE HIRE · All rights reserved
      </div>
    </footer>
  );
}

/** Shared marketing shell: sticky nav, grid backdrop, footer. */
export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <div className="relative min-h-screen bg-background">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[560px] grid-bg opacity-40" aria-hidden />
      <div className="relative z-10 flex min-h-screen flex-col">
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <SiteFooter />
      </div>
    </div>
  );
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="inline-flex items-center gap-2 rounded-full border border-primary/40 bg-primary/10 px-3 py-1 text-[11px] uppercase tracking-[0.18em] text-primary">
      {children}
    </p>
  );
}

export function SectionHead({
  eyebrow,
  title,
  copy,
}: {
  eyebrow: string;
  title: ReactNode;
  copy?: string;
}) {
  return (
    <div className="max-w-2xl">
      <Eyebrow>{eyebrow}</Eyebrow>
      <h2 className="mt-4 font-display text-3xl font-bold leading-tight text-foreground md:text-4xl">
        {title}
      </h2>
      {copy && <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{copy}</p>}
    </div>
  );
}

export function CtaBand() {
  return (
    <section className="mx-auto max-w-6xl px-6 pb-20">
      <div className="panel glow-ring flex flex-wrap items-center justify-between gap-6 p-10">
        <div>
          <h2 className="font-display text-2xl font-bold text-foreground md:text-3xl">
            Replace the first round. Keep the judgement.
          </h2>
          <p className="mt-2 max-w-xl text-sm text-muted-foreground">
            Upload a JD, share one link, and get a defensible Candidate Intelligence Report with a full
            transcript, integrity timeline and evidence pack.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <NavLink
            to="/login"
            className="glow-ring rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition hover:brightness-110"
          >
            Enter the engine
          </NavLink>
          <NavLink
            to="/old/hire/site/contact"
            className="rounded-lg border border-border px-6 py-3 text-sm font-semibold text-foreground transition hover:border-primary/50"
          >
            Book a walkthrough
          </NavLink>
        </div>
      </div>
    </section>
  );
}
