import { ArrowRight, Brain, CalendarClock, FileSearch, Check, Clock, Plus, Edit2, Trash2, Layers } from "lucide-react";
import { toast } from "sonner";
import { useState } from "react";
import { BlockSkeleton, Button, collectErrors, ConfirmModal, EmptyState, ErrorState, Field, focusFirstError, InkPanel, MetricGrid, Page, PageHeader, requiredError, SectionCard, Textarea } from "@pie/ui";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  creditsApi, planRequestsApi, superAdminApi, normalizePlanCredits, visibleWallets, CREDIT_TYPE_LABEL, PLAN_CREDIT_FIELD, PRODUCT_SCOPE_LABEL, SCOPE_CREDIT_TYPES,
  type ProductScope, type SubscriptionPayload,
} from "@pie/api-client";
import { hasFeature, useAuth } from "@pie/auth";
import { useNavigate } from "react-router-dom";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@pie/ui";
import { Input } from "@pie/ui";
import { Label } from "@pie/ui";
import type { SubscriptionPlan } from "@pie/api-client";
import { PlanRequestsPanel } from "./PlanRequestsPanel";
import { scopeSentence } from "./plan-requests";

const SCOPES: ProductScope[] = ["PIE", "HIRE", "BOTH"];

const EMPTY_FORM = {
  name: "",
  price: 0,
  description: "",
  features: "",
  is_popular: false,
  product_scope: "BOTH" as ProductScope,
  pie_report_credits: 0,
  ai_screening_credits: 0,
  ai_interview_credits: 0,
};

const scopeBadgeClass: Record<ProductScope, string> = {
  PIE: "bg-primary/10 text-primary",
  HIRE: "bg-success/10 text-success",
  BOTH: "bg-secondary text-foreground",
};

export default function SubscriptionPlans() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const isSuperAdmin = user?.role === "super_admin";
  const isAdmin = user?.role === "admin";

  const navigate = useNavigate();
  // A company admin sees which plan they are on and what is left in each wallet.
  const wallets$ = useQuery({
    queryKey: ["credit-wallets"],
    queryFn: () => creditsApi.getWallets(),
    enabled: !isSuperAdmin,
  });
  const currentPlan = wallets$.data?.plan ?? null;

  // An Admin can ask for a plan; the Super Admin approves it (assigns it) later.
  const myRequest$ = useQuery({
    queryKey: ["plan-request-mine"],
    queryFn: () => planRequestsApi.getMine(),
    enabled: isAdmin,
  });
  const pendingRequest = myRequest$.data?.data ?? null;
  const [planToRequest, setPlanToRequest] = useState<SubscriptionPlan | null>(null);
  const requestMutation = useMutation({
    mutationFn: (planId: number) => planRequestsApi.request(planId),
    onSuccess: (res) => {
      toast.success(res.message || "Plan request sent");
      queryClient.invalidateQueries({ queryKey: ["plan-request-mine"] });
    },
    onError: (error: Error) => toast.error(error.message || "Failed to send the plan request"),
    onSettled: () => setPlanToRequest(null),
  });
  const wallets = visibleWallets(wallets$.data?.wallets, (code) => hasFeature(user, code));
  
  // Modal states
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [planErrors, setPlanErrors] = useState<Record<string, string | undefined>>({});

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["subscriptions"],
    queryFn: () => superAdminApi.getSubscriptions(),
  });

  const plans = data?.data?.items || data?.data || data || [];

  const createMutation = useMutation({
    mutationFn: (data: SubscriptionPayload) => superAdminApi.createSubscription(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["subscriptions"] });
      toast.success("Plan created");
      setShowModal(false);
    },
    onError: (error: Error) => toast.error(error.message || "Failed to create subscription"),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number, data: SubscriptionPayload }) => superAdminApi.updateSubscription(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["subscriptions"] });
      toast.success("Plan saved");
      setShowModal(false);
    },
    onError: (error: Error) => toast.error(error.message || "Failed to update subscription"),
  });

  const [pendingDelete, setPendingDelete] = useState<{ id: number; name: string } | null>(null);
  const deleteMutation = useMutation({
    mutationFn: (id: number) => superAdminApi.deleteSubscription(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["subscriptions"] });
      toast.success("Plan deleted");
    },
    onError: (error: Error) => toast.error(error.message || "Failed to delete subscription"),
  });

  const handleOpenModal = (plan?: SubscriptionPlan) => {
    if (plan) {
      setEditingId(plan.id);
      setFormData({
        name: plan.name || "",
        price: plan.price || 0,
        description: plan.description || "",
        features: Array.isArray(plan.features) ? plan.features.join("\n") : (plan.features || ""),
        is_popular: plan.is_popular || false,
        product_scope: plan.product_scope || "BOTH",
        pie_report_credits: plan.pie_report_credits ?? 0,
        ai_screening_credits: plan.ai_screening_credits ?? 0,
        ai_interview_credits: plan.ai_interview_credits ?? 0,
      });
    } else {
      setEditingId(null);
      setFormData(EMPTY_FORM);
    }
    setPlanErrors({});
    setShowModal(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const found = collectErrors({
      name: requiredError(formData.name, "Name"),
      price: formData.price < 0 ? "Price can't be negative" : null,
    });
    setPlanErrors(found);
    if (Object.keys(found).length) {
      focusFirstError(found, "plan-");
      return;
    }
    const payload: SubscriptionPayload = normalizePlanCredits(formData.product_scope, {
      ...formData,
      features: formData.features.split("\n").map(f => f.trim()).filter(Boolean)
    });

    if (editingId) {
      updateMutation.mutate({ id: editingId, data: payload });
    } else {
      createMutation.mutate(payload);
    }
  };

  return (
    <Page>
      <PageHeader
        eyebrow={isSuperAdmin ? "Super Admin" : "PIE · Admin"}
        title="Subscription Plans"
        description={isSuperAdmin ? "Plans companies can pick, with the credits each one includes every month." : "Compare plans and the credits each one includes every month."}
        actions={isSuperAdmin && (
          <Button onClick={() => handleOpenModal()} className="gap-2">
            <Plus className="h-4 w-4" aria-hidden="true" /> Add plan
          </Button>
        )}
      />

      {!isSuperAdmin && wallets$.isSuccess && (
        <InkPanel
          eyebrow="Current plan"
          title={currentPlan ? currentPlan.name : "No plan assigned yet"}
          description={currentPlan ? `${PRODUCT_SCOPE_LABEL[currentPlan.product_scope || "BOTH"]} · balances left in each wallet` : "Your account owner or Sales can assign one."}
          actions={<Button variant="outline" className="gap-1.5" onClick={() => navigate("/admin/credits")}>Credit ledger <ArrowRight className="h-4 w-4" aria-hidden="true" /></Button>}
          labelledBy="current-plan-heading"
        >
          {wallets.length > 0 ? (
            <MetricGrid tone="ink" className="mt-6" items={wallets.map((w) => ({
              label: `${w.label} credits`,
              icon: w.credit_type === "ai_interview" ? CalendarClock : w.credit_type === "ai_screening" ? Brain : FileSearch,
              value: w.balance,
              hint: w.monthly_allowance > 0 ? `${w.monthly_allowance} per month` : undefined,
              tone: w.balance <= 0 ? ("warn" as const) : undefined,
            }))} />
          ) : <div className="h-6" />}
        </InkPanel>
      )}

      {isSuperAdmin && <PlanRequestsPanel />}

      {isLoading ? (
        <BlockSkeleton count={3} className="lg:grid-cols-3 [&>*]:h-80" />
      ) : isError ? (
        <SectionCard><ErrorState title="Couldn't load subscription plans" error={error} onRetry={() => refetch()} /></SectionCard>
      ) : !Array.isArray(plans) || plans.length === 0 ? (
        <SectionCard>
          <EmptyState
            icon={Layers}
            title="No plans yet"
            description={isSuperAdmin ? "Add the first plan so companies can subscribe." : "Plans will show here once they're set up."}
            action={isSuperAdmin && <Button size="sm" onClick={() => handleOpenModal()}>Add plan</Button>}
          />
        </SectionCard>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {plans.map((plan: SubscriptionPlan) => {
            const isCurrent = !!currentPlan && plan.id === currentPlan.id;
            const isRequested = !!pendingRequest && pendingRequest.plan_id === plan.id;
            return (
              <article
                key={plan.id || plan.name}
                className={`relative flex flex-col rounded-card border bg-card p-(--panel-gutter) shadow-card ${isCurrent ? "border-primary ring-1 ring-primary/20" : "border-border"}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        data-testid="plan-scope-badge"
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${scopeBadgeClass[plan.product_scope || "BOTH"]}`}
                      >
                        {PRODUCT_SCOPE_LABEL[plan.product_scope || "BOTH"]}
                      </span>
                      {plan.is_popular && <span className="label-mono text-primary">Most popular</span>}
                      {isCurrent && <span className="label-mono text-foreground">Your plan</span>}
                    </div>
                    <h2 className="mt-3 font-display text-2xl font-semibold text-foreground">{plan.name}</h2>
                  </div>
                  {isSuperAdmin && (
                    <div className="flex shrink-0 gap-1">
                      <Button variant="ghost" size="icon" aria-label={`Edit ${plan.name} plan`} className="h-8 w-8 text-muted-foreground hover:text-foreground" onClick={() => handleOpenModal(plan)}>
                        <Edit2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </Button>
                      <Button variant="ghost" size="icon" aria-label={`Delete ${plan.name} plan`} className="h-8 w-8 text-muted-foreground hover:text-destructive-text" onClick={() => setPendingDelete({ id: plan.id, name: plan.name })}>
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </Button>
                    </div>
                  )}
                </div>

                <div className="mt-4">
                  <span className="font-display text-[40px] font-semibold leading-none tracking-tight tabular-nums text-foreground">${plan.price}</span>
                  <span className="text-sm text-muted-foreground"> / month</span>
                </div>
                {plan.description && <p className="mt-3 text-sm text-muted-foreground">{plan.description}</p>}

                <dl className="mt-5 divide-y divide-border/70 border-y border-border" data-testid="plan-credits">
                  {SCOPE_CREDIT_TYPES[plan.product_scope || "BOTH"].map((t) => (
                    <div key={t} className="flex items-center justify-between py-2.5 text-sm">
                      <dt className="text-muted-foreground">{CREDIT_TYPE_LABEL[t]}</dt>
                      <dd className="font-mono font-semibold text-foreground">{plan[PLAN_CREDIT_FIELD[t]] ?? 0}/mo</dd>
                    </div>
                  ))}
                </dl>

                {Array.isArray(plan.features) && plan.features.length > 0 && (
                  <ul className="mt-5 space-y-2">
                    {plan.features.map((f: string, i: number) => (
                      <li key={i} className="flex items-start gap-2 text-sm">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden="true" />
                        <span className="text-foreground">{f}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {isAdmin && !isCurrent && plan.id !== undefined && (
                  <div className="mt-auto pt-6">
                    {isRequested ? (
                      <Button variant="outline" className="w-full gap-2" disabled>
                        <Clock className="h-4 w-4" aria-hidden="true" /> Requested, awaiting approval
                      </Button>
                    ) : (
                      <Button className="w-full" onClick={() => setPlanToRequest(plan)} disabled={requestMutation.isPending}>
                        Request this plan
                      </Button>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      <Dialog open={showModal} onOpenChange={(open) => { setShowModal(open); if (!open) setPlanErrors({}); }}>
        <DialogContent aria-describedby={undefined} className="sm:max-w-[480px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingId ? "Edit plan" : "Add plan"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} noValidate className="grid gap-4 py-4">
            <Field id="plan-name" label="Name" error={planErrors.name} required>
              <select
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="flex h-10 w-full rounded-lg border border-input bg-card px-3 py-2 text-sm ring-offset-background focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <option value="" disabled>Select a plan</option>
                <option value="Starter">Starter</option>
                <option value="Professional">Professional</option>
                <option value="Enterprise">Enterprise</option>
              </select>
            </Field>
            <Field id="plan-price" label="Price per month ($)" error={planErrors.price}>
              <Input
                type="number"
                min={0}
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
                placeholder="0"
              />
            </Field>
            <div className="grid gap-2">
              <Label id="product-scope-label">Product</Label>
              <div role="radiogroup" aria-labelledby="product-scope-label" className="inline-flex rounded-lg border border-border p-0.5 bg-secondary/30">
                {SCOPES.map((scope) => (
                  <button
                    key={scope}
                    type="button"
                    role="radio"
                    aria-checked={formData.product_scope === scope}
                    onClick={() => setFormData({ ...formData, product_scope: scope })}
                    className={`flex-1 rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                      formData.product_scope === scope ? "bg-primary text-primary-foreground shadow-xs" : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {PRODUCT_SCOPE_LABEL[scope]}
                  </button>
                ))}
              </div>
            </div>
            <div className={`grid gap-3 ${SCOPE_CREDIT_TYPES[formData.product_scope].length > 1 ? "sm:grid-cols-2" : "grid-cols-1"}`} data-testid="plan-credit-inputs">
              {SCOPE_CREDIT_TYPES[formData.product_scope].map((t) => {
                const field = PLAN_CREDIT_FIELD[t];
                return (
                  <div key={t} className="grid gap-2">
                    <Label htmlFor={field}>{CREDIT_TYPE_LABEL[t]} credits / month</Label>
                    <Input
                      id={field}
                      type="number"
                      min={0}
                      value={formData[field]}
                      onChange={(e) => setFormData({ ...formData, [field]: Math.max(0, Number(e.target.value) || 0) })}
                    />
                  </div>
                );
              })}
            </div>
            <Field id="plan-description" label="Description" hint="One short line shown under the price">
              <Input
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Brief description of the plan"
              />
            </Field>
            <Field id="plan-features" label="Features" hint="One per line">
              <Textarea
                className="min-h-[100px]"
                value={formData.features}
                onChange={(e) => setFormData({ ...formData, features: e.target.value })}
                placeholder={"Feature 1\nFeature 2\nFeature 3"}
              />
            </Field>
            <div className="flex items-center space-x-2 mt-2">
              <input
                type="checkbox"
                id="is_popular"
                className="h-4 w-4 cursor-pointer rounded border-input accent-primary"
                checked={formData.is_popular}
                onChange={(e) => setFormData({ ...formData, is_popular: e.target.checked })}
              />
              <Label htmlFor="is_popular" className="text-sm font-medium leading-none cursor-pointer">
                Mark as most popular
              </Label>
            </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setShowModal(false)}>Cancel</Button>
            <Button type="submit" loading={createMutation.isPending || updateMutation.isPending}>
              {editingId ? "Save changes" : "Create plan"}
            </Button>
          </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      <ConfirmModal
        isOpen={!!planToRequest}
        onClose={() => setPlanToRequest(null)}
        onConfirm={() => planToRequest?.id !== undefined && requestMutation.mutate(planToRequest.id)}
        isLoading={requestMutation.isPending}
        isDestructive={false}
        title={`Request the ${planToRequest?.name ?? ""} plan?`}
        description={`This plan covers ${scopeSentence(planToRequest?.product_scope)}. The PIE team reviews your request and assigns the plan to your company. Your credits and access stay the same until then.`}
        confirmText="Send request"
      />
      <ConfirmModal
        isOpen={!!pendingDelete}
        onClose={() => setPendingDelete(null)}
        onConfirm={() => pendingDelete && deleteMutation.mutate(pendingDelete.id, { onSettled: () => setPendingDelete(null) })}
        isLoading={deleteMutation.isPending}
        title={`Delete the ${pendingDelete?.name ?? ""} plan?`}
        description="Companies can no longer pick this plan. This can't be undone."
        confirmText="Delete plan"
      />
    </Page>
  );
}
