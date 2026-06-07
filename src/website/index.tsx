import { useEffect } from "react";
import "./styles/pie-hire.css";

import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Dimensions from "./components/Dimensions";
import Comparison from "./components/Comparison";
import TeamManagement from "./components/TeamManagement";
import Solutions from "./components/Solutions";
import CTA from "./components/CTA";
import Footer from "./components/Footer";

const FONT_HREF =
  "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap";

function injectFontsOnce() {
  if (typeof document === "undefined") return;
  if (document.head.querySelector(`link[href="${FONT_HREF}"]`)) return;
  const preconnect1 = document.createElement("link");
  preconnect1.rel = "preconnect";
  preconnect1.href = "https://fonts.googleapis.com";
  document.head.appendChild(preconnect1);

  const preconnect2 = document.createElement("link");
  preconnect2.rel = "preconnect";
  preconnect2.href = "https://fonts.gstatic.com";
  preconnect2.crossOrigin = "anonymous";
  document.head.appendChild(preconnect2);

  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = FONT_HREF;
  document.head.appendChild(link);
}

export default function PieHireLanding() {
  useEffect(() => {
    injectFontsOnce();
  }, []);

  return (
    <div className="pie-hire-root min-h-screen">
      <Navbar />
      <main>
        <Hero />
        <Dimensions />
        <Comparison />
        <TeamManagement />
        <Solutions />
        <CTA />
      </main>
      <Footer />
    </div>
  );
}
