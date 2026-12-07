import { useState } from "react";
import { Inbox } from "lucide-react";
import { toast } from "sonner";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button, ConfirmModal, ErrorState, SectionCard } from "@pie/ui";
import { creditsApi, planRequestsApi, type PendingPlanRequest } from "@pie/api-client";
import { formatRequestedAt, scopeSentence } from "./plan-requests";

/** Super Admin: plan requests waiting for approval. Approving uses the normal "assign plan" action. */
export function PlanRequestsPanel() {
  const queryClient = useQueryClient();
  const [toAssign, setToAssign] = useState<PendingPlanRequest | null>(null);
  const requests$ = useQuery({ queryKey: ["plan-requests-pending"], queryFn: () => planRequestsApi.listPending() });

  const assign = useMutation({
    mutationFn: (req: PendingPlanRequest) => creditsApi.assignPlan(req.company_id, req.plan_id as number),
    onSuccess: (res) => {
      toast.success(res.message || "Plan assigned");
      queryClient.invalidateQueries({ queryKey: ["plan-requests-pending"] });
    },
    onError: (error: Error) => toast.error(error.message || "Failed to assign the plan"),
    onSettled: () => setToAssign(null),
  });

  const items = requests$.data?.data.items ?? [];
  if (requests$.isLoading) return null;
  if (requests$.isError) {
    return <SectionCard><ErrorState title="Couldn't load plan requests" error={requests$.error} onRetry={() => requests$.refetch()} /></SectionCard>;
  }
  if (items.length === 0) return null;

  return (
    <SectionCard
      title="Plan requests"
      description="Companies asking for a plan. Nothing changes for them until you assign it."
      actions={<span className="label-mono text-muted-foreground" aria-live="polite">{items.length} waiting</span>}
    >
      <ul className="divide-y divide-border/70" aria-label="Plan requests waiting for approval">
        {items.map((req) => (
          <li key={`${req.company_id}-${req.plan_id}`} className="flex flex-wrap items-center justify-between gap-3 px-6 py-4">
            <div className="min-w-0">
              <p className="flex items-center gap-2 text-sm font-medium text-foreground">
                <Inbox className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                <span className="truncate">{req.company_name || req.company_email || `Company ${req.company_id}`}</span>
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                Wants <span className="font-medium text-foreground">{req.plan_name}</span> ({scopeSentence(req.product_scope)}) · asked by {req.requested_by || "an admin"} · {formatRequestedAt(req.requested_at)}
              </p>
            </div>
            <Button size="sm" disabled={req.plan_id === null || assign.isPending} onClick={() => setToAssign(req)}>
              Assign {req.plan_name}
            </Button>
          </li>
        ))}
      </ul>
      <ConfirmModal
        isOpen={!!toAssign}
        onClose={() => setToAssign(null)}
        onConfirm={() => toAssign && assign.mutate(toAssign)}
        isLoading={assign.isPending}
        isDestructive={false}
        title={`Assign ${toAssign?.plan_name ?? "this plan"} to ${toAssign?.company_name ?? "this company"}?`}
        description={`This adds the plan's monthly credits and sets the company's access to ${scopeSentence(toAssign?.product_scope)}.`}
        confirmText="Assign plan"
      />
    </SectionCard>
  );
}
