import { ProductMenu } from "./new2/Explore";
import { Views, defaults } from "./new2/previewContext";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ArrowUp, ArrowUpRight, Menu, Moon, Sun, X } from "lucide-react";
import { PieLogoIcon, useTheme } from "@pie/ui";
import "./new2/page.css";
import { NewHero } from "./sections/NewHero";
import { Screening, Interview, Report, Handoff } from "./new2/Walkthrough";
import { Workspace } from "./new2/Workspace";
import { Closing } from "./new2/Closing";
import { useStoryMotion } from "./new2/useStoryMotion";

const nav = [
  ["#pie", "CV screening"], ["#hire", "AI interviews"], ["#together", "Reports"], ["#plans", "Plans"],
] as const;

function Brand() {
  return (
    <a className="ph-brand" href="#top" aria-label="PieHire home">
      <PieLogoIcon className="ph-brand-mark" iconClassName="size-6" />
      PieHire
    </a>
  );
}

function Header({ light, toggle }: { light: boolean; toggle: () => void }) {
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLElement>(null);
  useEffect(() => {
    if (open) menu.current?.querySelector("a")?.focus({ preventScroll: true });
  }, [open]);
  return (
    <header className="ph-header" onKeyDown={event => {
      if (event.key === "Escape" && open) {
        setOpen(false);
        menuButton.current?.focus();
      }
    }} onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
    }} onClick={event => {
      if ((event.target as Element).closest("a")) setOpen(false);
    }}>
      <div className="ph-wrap ph-bar">
        <Brand />
        <nav ref={menu} id="ph-nav" aria-label="Main" data-open={open}>
          <ProductMenu />
          {nav.map(([to, label]) => <a key={to} href={to}>{label}</a>)}
          <a className="ph-mobile-login" href="/login">Sign in</a>
        </nav>
        <div className="ph-tools">
          <button className="ph-icon" type="button" aria-label={light ? "Switch to dark theme" : "Switch to light theme"} onClick={toggle}>
            {light ? <Moon size={18} /> : <Sun size={18} />}
          </button>
          <a className="ph-login" href="/login">Sign in</a>
          <a href="#contact" className="ph-demo" aria-label="Request demo">
            <span><span className="ph-request">Request </span>demo</span> <ArrowUpRight size={16} />
          </a>
          <button ref={menuButton} type="button" className="ph-icon ph-menu" aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open} aria-controls="ph-nav" onClick={() => setOpen(!open)}>
            {open ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </div>
      <span className="ph-progress" aria-hidden="true" />
    </header>
  );
}

const subscribe = () => () => {};

export default function New2() {
  const [selected, setSelected] = useState(defaults);
  const root = useRef<HTMLDivElement>(null);
  const { resolvedTheme: savedTheme, setTheme } = useTheme();
  // Match the build-time markup during hydration, then use the saved theme.
  const resolvedTheme = useSyncExternalStore(subscribe, () => savedTheme, () => "dark");
  useStoryMotion(root);
  useEffect(() => {
    const target = window.location.hash.slice(1);
    if (target) document.getElementById(target)?.scrollIntoView();
  }, []);
  return (
    <Views.Provider value={{selected, select: (group,index) => setSelected(prev => ({...prev,[group]:index}))}}>
    <div ref={root} id="top" className="ph-page piehire-site" data-mode={resolvedTheme}>
      <a href="#site-main" className="ph-skip">Skip to content</a>
      <Header light={resolvedTheme === "light"} toggle={() => setTheme(resolvedTheme === "light" ? "dark" : "light")} />
      <main id="site-main">
        <NewHero />
        <div id="about">
          <Screening />
          <Handoff />
          <Interview />
          <Handoff flip />
          <Report />
        </div>
        <Workspace />
        <Closing />
      </main>
      <footer className="ph-wrap ph-footer">
        <Brand />
        <p>© {new Date().getFullYear()} PieHire · Plutus Intelligence Engine</p>
        <a href="/register">Create an account <ArrowUpRight size={15} /></a>
        <a className="ph-icon" href="#top" aria-label="Back to top"><ArrowUp size={18} /></a>
      </footer>
    </div>
    </Views.Provider>
  );
}
