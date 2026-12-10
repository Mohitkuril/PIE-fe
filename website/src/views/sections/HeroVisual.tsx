import type { CSSProperties } from "react";
import { PieLogoIcon } from "@pie/ui";
import { DIMENSIONS } from "../content";

const CENTER = 50;
const point = (index: number, radius: number) => {
  const angle = (Math.PI * 2 * index) / DIMENSIONS.length - Math.PI / 2;
  return { x: CENTER + Math.cos(angle) * radius, y: CENTER + Math.sin(angle) * radius };
};
const ring = (radius: number) => DIMENSIONS.map((_, i) => point(i, radius)).map((p) => `${p.x},${p.y}`).join(" ");

/**
 * Decorative hero picture: the six dimensions around the PieHire mark, a ring that draws itself, a slow
 * orbit and a scan sweep. It shows no scores or candidates, only the dimension names the product really uses.
 */
export function HeroVisual() {
  return (
    <div className="relative mx-auto hidden aspect-square w-full max-w-[460px] lg:block" aria-hidden="true">
      <svg viewBox="0 0 100 100" className="absolute inset-0 text-white/25">
        {[34, 23, 12].map((r) => (
          <polygon key={r} points={ring(r)} pathLength={1} fill="none" stroke="currentColor" strokeWidth="0.4" className="piehire-draw" />
        ))}
        {DIMENSIONS.map((d, i) => {
          const end = point(i, 34);
          return <line key={d.name} x1={CENTER} y1={CENTER} x2={end.x} y2={end.y} pathLength={1} stroke="currentColor" strokeWidth="0.3" className="piehire-draw" />;
        })}
        <g className="piehire-orbit" style={{ transformOrigin: "50px 50px" }}>
          <circle cx={CENTER} cy={CENTER} r="46" fill="none" stroke="currentColor" strokeWidth="0.3" strokeDasharray="1 2" />
          {[0, 2, 4].map((i) => {
            const p = point(i, 46);
            return <circle key={i} cx={p.x} cy={p.y} r="1.1" className="fill-primary" />;
          })}
        </g>
      </svg>
      <div className="absolute inset-[8%] overflow-hidden rounded-full">
        <div className="piehire-scan h-full w-full" />
      </div>
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
        <span className="piehire-pulse absolute inset-0 rounded-lg border border-primary/60" />
        <PieLogoIcon className="relative h-16 w-16 ring-1 ring-white/20" iconClassName="h-9 w-9" />
      </div>
      {DIMENSIONS.map((d, i) => {
        const p = point(i, 40);
        return (
          <span
            key={d.name}
            style={{ left: `${p.x}%`, top: `${p.y}%`, "--i": i } as CSSProperties}
            className="piehire-chip absolute inline-flex -translate-x-1/2 -translate-y-1/2 items-center gap-1.5 whitespace-nowrap rounded-full border border-white/15 bg-ink px-2.5 py-1 text-[11px] text-ink-foreground"
          >
            <d.icon className="size-3 text-primary" />
            {d.name}
          </span>
        );
      })}
    </div>
  );
}
