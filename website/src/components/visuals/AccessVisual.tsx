import { Building2, KeyRound, UserCog, Users } from "lucide-react";
import { Chip, VisualFrame } from "./shared";

/** Access layers: one organisation boundary with the Admin and the Recruiters inside it. */
export function AccessVisual() {
  return (
    <VisualFrame>
      <div className="rounded-lg border-2 border-dashed border-primary/40 p-4 sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <span className="flex items-center gap-2 text-sm font-semibold text-foreground"><Building2 className="size-4 text-primary" /> Organisation boundary</span>
          <Chip icon={KeyRound}>OTP sign-in</Chip>
        </div>

        <div className="mt-4 rounded-lg border border-border bg-background p-4">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-full bg-primary/10"><Users className="size-5 text-primary" /></span>
            <div>
              <p className="font-display text-base font-semibold text-foreground">Admin</p>
              <p className="text-xs text-muted-foreground">Sees the whole organisation</p>
            </div>
          </div>

          <div className="mt-4 flex items-center gap-3 border-t border-border pt-4">
            <span className="flex size-10 items-center justify-center rounded-full bg-secondary"><UserCog className="size-5 text-primary" /></span>
            <div>
              <p className="font-display text-base font-semibold text-foreground">Recruiter</p>
              <p className="text-xs text-muted-foreground">Sees only their own candidates</p>
            </div>
          </div>
        </div>
      </div>
    </VisualFrame>
  );
}
