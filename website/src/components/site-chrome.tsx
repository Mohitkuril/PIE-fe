import { useState, type ComponentType, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Menu, X } from "lucide-react";
import { PieLogoIcon, ThemeToggle, cn } from "@pie/ui";
import { HoverCard, Reveal } from "./motion";
import { CONTACT_EMAIL, NAV, type NavItem } from "./site-links";

export const WIDTH = "mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12";

/** In-page anchors ("/#plans") need a plain <a> so the browser scrolls; other paths use the router. */
function SiteLink({ to, className, onClick, children }: { to: string; className?: string; onClick?: () => void; children: ReactNode }) {
  return to.includes("#")
    ? <a href={to} className={className} onClick={onClick}>{children}</a>
    : <Link to={to} className={className} onClick={onClick}>{children}</Link>;
}

const navLinkClass = "rounded-full px-3.5 py-2 text-sm text-muted-foreground transition-colors duration-150 hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

function BrandMark() {
  return (
    <a href="/#top" className="flex items-center gap-2.5 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary" aria-label="PieHire home">
      <PieLogoIcon className="h-9 w-9" />
      <span className="font-display text-lg font-semibold leading-none text-foreground">PieHire</span>
    </a>
  );
}

function SiteHeader() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-xl">
      <div className={cn(WIDTH, "flex h-16 items-center justify-between gap-4")}>
        <BrandMark />
        <nav aria-label="Main" className="hidden items-center gap-1 xl:flex">
          {NAV.map((n) => (
            <a key={n.to} href={n.to} className={navLinkClass}>{n.label}</a>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link to="/login" className="hidden h-10 items-center rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors duration-150 hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:inline-flex">
            Sign in
          </Link>
          <button
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="site-mobile-nav"
            onClick={() => setOpen((v) => !v)}
            className="flex size-10 items-center justify-center rounded-full border border-border text-muted-foreground xl:hidden"
          >
            {open ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>
        </div>
      </div>
      {open && (
        <nav id="site-mobile-nav" aria-label="Mobile" className="piehire-drop border-t border-border/70 xl:hidden">
          <div className={cn(WIDTH, "grid gap-1 py-3")}>
            {NAV.map((n) => (
              <a key={n.to} href={n.to} onClick={() => setOpen(false)} className="rounded-lg px-3 py-3 text-sm text-foreground hover:bg-accent">
                {n.label}
              </a>
            ))}
            <Link to="/login" onClick={() => setOpen(false)} className="mt-2 rounded-full bg-primary px-5 py-3 text-center text-sm font-semibold text-primary-foreground">
              Sign in
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}

function SiteFooter() {
  return (
    <footer className="border-t border-border bg-card">
      <div className={cn(WIDTH, "grid gap-10 py-12 md:grid-cols-[1.6fr_1fr_1fr]")}>
        <div>
          <BrandMark />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">
            PieHire is PIE (CV evaluation with evidence) and Hire (AI first-round interviews with integrity checks) on one login. Use either on its own, or both together.
          </p>
          <a href={`mailto:${CONTACT_EMAIL}`} className="mt-4 inline-block text-sm font-medium text-foreground underline-offset-4 hover:underline">{CONTACT_EMAIL}</a>
        </div>
        <div>
          <p className="label-mono text-muted-foreground">Explore</p>
          <ul className="mt-4 space-y-3">
            {NAV.map((n) => (
              <li key={n.to}><a href={n.to} className="text-sm text-foreground/80 hover:text-foreground">{n.label}</a></li>
            ))}
          </ul>
        </div>
        <div>
          <p className="label-mono text-muted-foreground">Account</p>
          <ul className="mt-4 space-y-3">
            <li><Link to="/login" className="text-sm text-foreground/80 hover:text-foreground">Sign in</Link></li>
            <li><Link to="/register" className="text-sm text-foreground/80 hover:text-foreground">Create an account</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border">
        <p className={cn(WIDTH, "py-5 font-mono text-xs text-muted-foreground")}>© {new Date().getFullYear()} PieHire · Plutus Intelligence Engine</p>
      </div>
    </footer>
  );
}

/** Public site frame: skip link, sticky header, page content, footer. */
export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <div id="top" className="site-shell flex min-h-screen flex-col bg-background text-foreground">
      <a href="#site-main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:text-primary-foreground">
        Skip to content
      </a>
      <SiteHeader />
      <main id="site-main" className="flex-1">{children}</main>
      <SiteFooter />
    </div>
  );
}

/**
 * Numbered section label: mono counter, hairline, then the eyebrow text. Small text stays ink or white:
 * the signal red is under 4.5:1 at 11px, so red is kept for icons, large headline words and actions.
 */
export function SectionLabel({ index, children, tone = "card" }: { index?: string; children: ReactNode; tone?: "card" | "ink" }) {
  return (
    <div className="flex items-center gap-3">
      {index && <span className={cn("label-mono", tone === "ink" ? "text-ink-foreground" : "text-foreground")}>{index}</span>}
      <span className={cn("piehire-line h-px w-8", tone === "ink" ? "bg-white/25" : "bg-border")} aria-hidden="true" />
      <span className={cn("label-mono", tone === "ink" ? "text-ink-muted" : "text-muted-foreground")}>{children}</span>
    </div>
  );
}

/**
 * A home-page section: numbered label, display heading, intro copy, content. `sub` makes a smaller
 * section inside a product (an h3, tighter spacing, no number) so the page keeps one heading outline.
 */
export function Section({ id, index, eyebrow, title, copy, children, className, sub, visual, flip }: {
  id: string; index?: string; eyebrow: string; title: ReactNode; copy?: ReactNode; children?: ReactNode; className?: string; sub?: boolean;
  /** An illustration beside the heading. `flip` puts it on the left on large screens. */
  visual?: ReactNode; flip?: boolean;
}) {
  const headingId = `${id}-title`;
  const Heading = sub ? "h3" : "h2";
  return (
    <section id={id} aria-labelledby={headingId} className={cn(WIDTH, "scroll-mt-20", sub ? "py-8 lg:py-12" : "py-16 lg:py-24", className)}>
      {visual ? (
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <Reveal className={cn("max-w-3xl", flip && "lg:order-2")}>
            <SectionLabel index={index}>{eyebrow}</SectionLabel>
            <Heading id={headingId} className={cn("mt-5 font-display font-semibold leading-tight tracking-tight text-foreground", sub ? "text-2xl sm:text-3xl" : "text-3xl sm:text-4xl lg:text-[44px]")}>{title}</Heading>
            {copy && <p className="mt-4 text-base leading-relaxed text-muted-foreground lg:text-lg">{copy}</p>}
          </Reveal>
          <Reveal className={cn(flip && "lg:order-1")}>{visual}</Reveal>
        </div>
      ) : (
      <Reveal className="max-w-3xl">
        <SectionLabel index={index}>{eyebrow}</SectionLabel>
        <Heading id={headingId} className={cn("mt-5 font-display font-semibold leading-tight tracking-tight text-foreground", sub ? "text-2xl sm:text-3xl" : "text-3xl sm:text-4xl lg:text-[44px]")}>{title}</Heading>
        {copy && <p className="mt-4 text-base leading-relaxed text-muted-foreground lg:text-lg">{copy}</p>}
      </Reveal>
      )}
      {children && <div className={sub ? "mt-8" : "mt-10 lg:mt-14"}>{children}</div>}
    </section>
  );
}

export type Feature = { icon: ComponentType<{ className?: string }>; title: string; copy: string };

/** Hairline-split grid of features: icon, display title, body. One surface, no per-card shadows. */
export function FeatureGrid({ items, columns = 3, headingLevel: Title = "h3" }: { items: Feature[]; columns?: 2 | 3; headingLevel?: "h3" | "h4" }) {
  return (
    <Reveal as="ul" stagger className={cn("grid gap-px overflow-hidden rounded-card border border-border bg-border sm:grid-cols-2", columns === 3 && "lg:grid-cols-3")}>
      {items.map((f) => (
        <li key={f.title} className="bg-card">
          <HoverCard className="h-full p-6 sm:p-8">
            <f.icon className="size-5 text-primary transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:scale-110" aria-hidden="true" />
            <Title className="mt-5 font-display text-lg font-semibold text-foreground">{f.title}</Title>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.copy}</p>
          </HoverCard>
        </li>
      ))}
    </Reveal>
  );
}

export function PrimaryLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link to={to} className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors duration-150 hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
      {children} <ArrowRight className="size-4" aria-hidden="true" />
    </Link>
  );
}

export function SecondaryLink({ to, children, tone = "card" }: { to: string; children: ReactNode; tone?: "card" | "ink" }) {
  const cls = cn(
    "inline-flex h-11 items-center gap-2 rounded-full border px-6 text-sm font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
    tone === "ink" ? "border-white/25 text-ink-foreground hover:bg-white/10" : "border-border text-foreground hover:bg-accent",
  );
  return <SiteLink to={to} className={cls}>{children}</SiteLink>;
}
