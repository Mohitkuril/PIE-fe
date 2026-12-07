// PIE <-> PIE Hire cross-flow on the ATS screens: PIE screening score badge and "Compare in PIE".
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { GitCompare, Loader2 } from "lucide-react";
import { buildCompareUrl, candidatePoolApi } from "@pie/api-client";
import type { HirePieScreening } from "@pie/api-client";
import { useCanUsePie } from "./use-pie-access";
import { Button } from "@pie/ui";

function tone(score: number | null | undefined) {
  if (score == null) return "border-border text-muted-foreground";
  if (score >= 75) return "border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-300";
  if (score >= 50) return "border-amber-500/40 bg-amber-500/10 text-amber-600 dark:text-amber-300";
  return "border-red-500/40 bg-red-500/10 text-red-600 dark:text-red-300";
}

/** Small "PIE 82" chip for a Hire candidate whose CV was screened in PIE. Renders nothing without a screening. */
export function PieScoreBadge({ screening, className = "" }: { screening?: HirePieScreening | null; className?: string }) {
  if (!screening) return null;
  const title = [`PIE screening${screening.job_title ? ` · ${screening.job_title}` : ""}`, screening.recommendation].filter(Boolean).join(" · ");
  return (
    <span title={title} data-testid="pie-score-badge"
      className={`inline-flex items-center gap-1 rounded-full border px-1.5 py-0.5 text-[10px] font-semibold ${tone(screening.score)} ${className}`}>
      PIE {screening.score ?? "—"}
    </span>
  );
}

/** Opens PIE Compare with the role's (shortlisted) candidates pre-selected. Hidden without the PIE feature. */
export function CompareInPieButton({ roleId, candidateIds, size = "sm" }: { roleId: string; candidateIds?: string[]; size?: "sm" | "default" }) {
  const navigate = useNavigate();
  const { canPie, prefix } = useCanUsePie();
  const [busy, setBusy] = useState(false);
  if (!canPie || !roleId) return null;

  async function open() {
    setBusy(true);
    try {
      const ids = candidateIds && candidateIds.length >= 2 ? candidateIds : undefined;
      let res = await candidatePoolApi.compareFromAts(roleId, { candidateIds: ids, shortlistedOnly: !ids });
      if (!ids && res.analysis_ids.length < 2) res = await candidatePoolApi.compareFromAts(roleId);
      if (res.analysis_ids.length < 2) {
        const missing = res.candidates.filter((c) => !c.included).slice(0, 3).map((c) => `${c.full_name}: ${c.skip_reason}`);
        toast.warning("Need at least 2 candidates screened in PIE for the same JD to compare.", { description: missing.join(" · ") || undefined });
        return;
      }
      const skipped = res.candidates.filter((c) => !c.included).length;
      if (skipped) toast.info(`${res.analysis_ids.length} candidates pre-selected; ${skipped} skipped (no PIE screening, other JD or over ${res.max}).`);
      navigate(buildCompareUrl(prefix, res.analysis_ids, res.job_description_id));
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not prepare comparison");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Button compact variant="outline" size={size} onClick={open} disabled={busy} data-testid="compare-in-pie">
      {busy ? <Loader2 className="animate-spin" /> : <GitCompare />}Compare in PIE
    </Button>
  );
}
