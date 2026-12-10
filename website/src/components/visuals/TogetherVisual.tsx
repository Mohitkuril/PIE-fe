import { FileText, Gauge, UserCog, Users } from "lucide-react";
import { Chip, VisualFrame } from "./shared";

const SHARED = [
  { icon: UserCog, label: "One login" },
  { icon: Users, label: "One team" },
  { icon: Gauge, label: "One workspace" },
];

/** PIE and Hire side by side, joined by what they share, each with its own credit wallets. */
export function TogetherVisual() {
  return (
    <VisualFrame>
      <div className="grid gap-4 sm:grid-cols-[1fr_auto_1fr] sm:items-center sm:gap-5">
        <div className="rounded-lg border border-border bg-background p-4 text-center">
          <p className="font-display text-2xl font-semibold text-foreground">PIE</p>
          <p className="mt-1 text-xs text-muted-foreground">CV evaluation</p>
          <div className="mt-4 flex items-center justify-center gap-1.5 border-t border-border pt-3 text-[11px] text-muted-foreground">
            <FileText className="size-3.5 text-primary" /> PIE Report credits
          </div>
        </div>

        <ul className="flex flex-wrap justify-center gap-2 sm:flex-col sm:items-center">
          {SHARED.map((s) => (
            <li key={s.label} className="flex items-center gap-2">
              <span className="hidden h-px w-3 bg-border sm:block sm:w-6" />
              <Chip icon={s.icon} tone="primary">{s.label}</Chip>
              <span className="hidden h-px w-3 bg-border sm:block sm:w-6" />
            </li>
          ))}
        </ul>

        <div className="rounded-lg border border-border bg-background p-4 text-center">
          <p className="font-display text-2xl font-semibold text-foreground">Hire</p>
          <p className="mt-1 text-xs text-muted-foreground">AI interviews</p>
          <div className="mt-4 flex items-center justify-center gap-1.5 border-t border-border pt-3 text-[11px] text-muted-foreground">
            <FileText className="size-3.5 text-primary" /> Screening · Interview credits
          </div>
        </div>
      </div>
      <p className="mt-5 text-center text-xs text-muted-foreground">Separate wallets: each product's balance is shown on its own.</p>
    </VisualFrame>
  );
}
