import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { motionAllowed } from "@/components/use-in-view";
import { SiteShell } from "@/components/site-chrome";
import { About } from "./sections/About";
import { Contact } from "./sections/Contact";
import { Hero } from "./sections/Hero";
import { HireSection } from "./sections/HireSection";
import { PieSection } from "./sections/PieSection";
import { Plans } from "./sections/Plans";
import { Together } from "./sections/Together";

/**
 * The one PieHire page at "/". The page loads lazily, so the browser's own jump to a #section has
 * nothing to land on yet (for example after an old /hire/site/... redirect): scroll to it once mounted.
 */
export default function Home() {
  const { hash } = useLocation();
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash]);

  // Smooth in-page jumps while the site is open, only for visitors who allow motion. Put back on leave.
  useEffect(() => {
    if (!motionAllowed()) return;
    const root = document.documentElement;
    const before = root.style.scrollBehavior;
    root.style.scrollBehavior = "smooth";
    return () => { root.style.scrollBehavior = before; };
  }, []);

  return (
    <SiteShell>
      <Hero />
      <About />
      <PieSection />
      <HireSection />
      <Together />
      <Plans />
      <Contact />
    </SiteShell>
  );
}
