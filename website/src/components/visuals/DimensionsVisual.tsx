import type { CSSProperties } from "react";
import { FileText } from "lucide-react";
import { DIMENSIONS } from "@/views/content";
import { Chip, VisualFrame } from "./shared";

const CENTER = 50;
const point = (index: number, radius: number) => {
  const angle = (Math.PI * 2 * index) / DIMENSIONS.length - Math.PI / 2;
  return { x: CENTER + Math.cos(angle) * radius, y: CENTER + Math.sin(angle) * radius };
};
const ring = (radius: number) => DIMENSIONS.map((_, i) => point(i, radius)).map((p) => `${p.x},${p.y}`).join(" ");

/** PIE: one CV in the middle of the six dimensions it is read on. No scores are drawn. */
export function DimensionsVisual() {
  return (
    <VisualFrame className="mx-auto w-full max-w-[440px]">
      <div className="relative aspect-square">
      <svg viewBox="0 0 100 100" className="absolute inset-[6%] h-[88%] w-[88%] text-border">
        {[36, 24, 12].map((r) => (
          <polygon key={r} points={ring(r)} pathLength={1} fill="none" stroke="currentColor" strokeWidth="0.4" className="piehire-draw" />
        ))}
        {DIMENSIONS.map((d, i) => {
          const end = point(i, 36);
          return <line key={d.name} x1={CENTER} y1={CENTER} x2={end.x} y2={end.y} pathLength={1} stroke="currentColor" strokeWidth="0.3" className="piehire-draw" />;
        })}
      </svg>
      <div className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1.5 rounded-card border border-border bg-background px-4 py-3 shadow-card">
        <FileText className="size-7 text-primary" />
        <span className="label-mono text-foreground">CV</span>
      </div>
      {DIMENSIONS.map((d, i) => {
        const p = point(i, 43);
        return (
          <Chip key={d.name} icon={d.icon} style={{ left: `${p.x}%`, top: `${p.y}%`, "--i": i } as CSSProperties} className="piehire-chip absolute hidden -translate-x-1/2 -translate-y-1/2 sm:inline-flex">
            {d.name}
          </Chip>
        );
      })}
      </div>
      <ul className="mt-4 flex flex-wrap justify-center gap-2 sm:hidden">
        {DIMENSIONS.map((d) => <li key={d.name}><Chip icon={d.icon}>{d.name}</Chip></li>)}
      </ul>
    </VisualFrame>
  );
}
