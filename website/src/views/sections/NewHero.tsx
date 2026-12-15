import { ArrowDown, ArrowRight, ArrowDownRight, AudioLines, FileChartColumn, FileSearch } from "lucide-react";
import { NewHeroVisual } from "./NewHeroVisual";

const steps = [
  { href: "#pie", label: "Screen CVs", detail: "Six dimensions of fit", icon: FileSearch },
  { href: "#hire", label: "Interview candidates", detail: "Adaptive first rounds", icon: AudioLines },
  { href: "#together", label: "Review evidence", detail: "One report per interview", icon: FileChartColumn },
];

export function NewHero() {
  return (
    <section className="ph-hero" aria-labelledby="hero-title">
      <div className="ph-wrap">
        <div className="ph-scene">
          <div className="ph-intro">
            <p className="ph-label"><span className="ph-beacon" /> AI hiring platform</p>
            <h1 id="hero-title" className="ph-display">
              <span className="ph-mask"><span>Hire with</span></span>{" "}
              <span className="ph-mask"><span>evidence.</span></span>
            </h1>
            <p className="ph-lede">PieHire screens CVs against your role and runs first-round AI interviews. See the skills, answers and evidence behind each candidate.</p>
            <div className="ph-actions">
              <a className="ph-primary" href="#plans">Get started <ArrowRight size={18} /></a>
              <a className="ph-secondary" href="#about">How it works <ArrowDown size={16} /></a>
            </div>
          </div>
          <NewHeroVisual />
        </div>
        <nav className="ph-journey" aria-label="Explore the hiring process">
          {steps.map(({ href, label, detail, icon: Icon }) => (
            <a key={href} href={href}>
              <Icon aria-hidden="true" size={26} strokeWidth={1.6} />
              <span>{label}<small>{detail}</small></span>
              <ArrowDownRight aria-hidden="true" size={18} />
            </a>
          ))}
        </nav>
      </div>
    </section>
  );
}
