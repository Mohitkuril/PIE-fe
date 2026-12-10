import type { CSSProperties } from "react";
import { ShieldCheck } from "lucide-react";
import { HIRE_SIGNALS } from "@/views/content";
import { Chip, VisualFrame } from "./shared";

/** Hire: the integrity signals around the candidate's session. Decorative; the signal names are the real ones. */
export function IntegrityVisual() {
  return (
    <VisualFrame className="flex min-h-[340px] flex-col items-center justify-center gap-8">
      <div className="relative flex size-28 items-center justify-center">
        <span className="piehire-pulse absolute inset-0 rounded-full border border-primary/50" />
        <span className="piehire-orbit absolute inset-[-14px] rounded-full border border-dashed border-border" />
        <span className="relative flex size-20 items-center justify-center rounded-full border border-border bg-background">
          <ShieldCheck className="size-9 text-primary" />
        </span>
      </div>
      <ul className="flex max-w-md flex-wrap justify-center gap-2">
        {HIRE_SIGNALS.map((s, i) => (
          <li key={s.title} style={{ "--i": i } as CSSProperties} className="piehire-chip">
            <Chip icon={s.icon}>{s.title}</Chip>
          </li>
        ))}
      </ul>
    </VisualFrame>
  );
}
