import { Brain, CalendarClock, FileSearch, Wallet, History, ShoppingCart, ChevronLeft, ChevronRight, Receipt } from "lucide-react";
import { useState } from "react";
import { hasFeature, useAuth } from "@pie/auth";
import {
  Button, EmptyState, ErrorState, InkPanel, MetricGrid, Page, PageHeader, rangeText, SectionCard, SEGMENT_LIST, segmentClass,
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableSkeleton, Tabs, TabsContent, TabsList, TabsTrigger,
} from "@pie/ui";
import { useQuery } from "@tanstack/react-query";
import { adminApi, creditsApi, visibleWallets, CREDIT_TYPE_LABEL, PRODUCT_SCOPE_LABEL, type CreditType } from "@pie/api-client";
import { useNavigate } from "react-router-dom";
import type { CreditPurchase } from "@pie/api-client";

const PAGE_SIZE = 20;

const ACTION_LABEL: Record<string, string> = {
  opening_balance: "Opening balance",
  cv_analysis: "CV analysis",
  ai_screening: "AI screening",
  ai_interview_start: "AI interview",
  refund: "Refund",
  top_up: "Top-up",
  plan_grant: "Plan credits",
  allowance_set: "Allowance set",
  user_allocation: "Allocated to user",
  user_allocation_reclaim: "Reclaimed from user",
};

const actionLabel = (a: string) => ACTION_LABEL[a] ?? a.replace(/_/g, " ");

export default function CreditManagementPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const canManageTeam = user?.role === "admin";
  const [creditType, setCreditType] = useState<CreditType | "">("");
  const [page, setPage] = useState(1);

  const wallets$ = useQuery({
    queryKey: ["credit-wallets"],
    queryFn: () => creditsApi.getWallets(),
  });

  const ledger$ = useQuery({
    queryKey: ["credit-ledger", creditType, page],
    queryFn: () => creditsApi.getLedger(page, PAGE_SIZE, creditType),
  });

  const purchases$ = useQuery({
    queryKey: ["admin-credit-purchases", 1, 20],
    queryFn: () => adminApi.getCreditPurchases(1, 20),
  });

  const walletData = wallets$.data;
  const purchasesData = purchases$.data;
  const purchaseHistory: CreditPurchase[] = purchasesData?.data?.items || purchasesData?.data || purchasesData || [];
  const wallets = visibleWallets(walletData?.wallets, (code) => hasFeature(user, code));
  const allocation = walletData?.user_allocation?.balance;
  const items = ledger$.data?.items ?? [];
  const total = ledger$.data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const empty = wallets.filter((w) => w.balance <= 0);
  const scope = PRODUCT_SCOPE_LABEL[walletData?.plan?.product_scope || "PIE"];

  return (
    <Page>
      <PageHeader
        eyebrow="PIE · Admin"
        title="Credit Management"
        description="Balances, usage and purchases for your account."
        actions={canManageTeam && (
          <Button onClick={() => navigate("/admin/subscription")} className="gap-2">
            <ShoppingCart className="h-4 w-4" aria-hidden="true" /> Buy credits
          </Button>
        )}
      />

      <section aria-label="Credit balances" data-testid="wallet-cards">
        {wallets$.isLoading ? (
          <div className="h-56 animate-pulse rounded-card bg-ink/90" />
        ) : wallets$.isError ? (
          <SectionCard><ErrorState title="Couldn't load credit balances" error={wallets$.error} onRetry={() => wallets$.refetch()} /></SectionCard>
        ) : wallets.length === 0 ? (
          <SectionCard><EmptyState icon={Wallet} title="No credit types are enabled" description="Ask your account owner to enable PIE or Hire on your plan." /></SectionCard>
        ) : (
          <InkPanel
            eyebrow={walletData?.plan ? `Plan · ${walletData.plan.name} · ${scope}` : "Wallet"}
            title={empty.length ? `${empty.map((w) => w.label).join(" and ")} ${empty.length === 1 ? "is" : "are"} out of credits` : "Your balances"}
            description="PIE Reports are used per CV analysis, AI Screening per Hire CV screening, and AI Interview per assessment start. Top-ups are managed by Sales."
            labelledBy="wallet-heading"
          >
            <MetricGrid
              tone="ink"
              className="mt-6"
              items={[
                ...wallets.map((w) => ({
                  label: `${w.label} credits`,
                  icon: w.credit_type === "ai_interview" ? CalendarClock : w.credit_type === "ai_screening" ? Brain : FileSearch,
                  value: w.balance,
                  hint: w.balance <= 0 ? "out of credits" : w.monthly_allowance > 0 ? `${w.monthly_allowance} per month from your plan` : "balance",
                  tone: w.balance <= 0 ? ("warn" as const) : undefined,
                  testId: `wallet-${w.credit_type}`,
                })),
                ...(allocation !== undefined ? [{ label: "Your allocation", icon: Wallet, value: allocation, hint: "PIE Report credits assigned to you" }] : []),
              ]}
            />
          </InkPanel>
        )}
      </section>

      <SectionCard className="p-(--panel-gutter)">
        <Tabs defaultValue="credit-history">
          <TabsList className="mb-4 [&>button]:px-2 [&>button]:text-xs sm:[&>button]:px-4 sm:[&>button]:text-sm">
            <TabsTrigger value="credit-history" className="gap-1.5">
              <History className="h-3.5 w-3.5" aria-hidden="true" />
              Credit ledger
            </TabsTrigger>
            <TabsTrigger value="purchase-history" className="gap-1.5">
              <ShoppingCart className="h-3.5 w-3.5" aria-hidden="true" />
              Purchase history
            </TabsTrigger>
          </TabsList>

          <TabsContent value="credit-history" className="space-y-3">
            <div className={SEGMENT_LIST} role="group" aria-label="Filter by credit type">
              {[{ value: "" as CreditType | "", label: "All types" }, ...wallets.map((w) => ({ value: w.credit_type as CreditType | "", label: CREDIT_TYPE_LABEL[w.credit_type] }))].map((o) => (
                <button
                  key={o.value || "all"}
                  type="button"
                  aria-pressed={creditType === o.value}
                  className={segmentClass(creditType === o.value)}
                  onClick={() => { setCreditType(o.value); setPage(1); }}
                >
                  {o.label}
                </button>
              ))}
            </div>
            <div className="overflow-hidden rounded-lg border border-border">
              {ledger$.isLoading ? (
                <TableSkeleton rows={5} columns={6} />
              ) : ledger$.isError ? (
                <ErrorState title="Couldn't load the credit ledger" error={ledger$.error} onRetry={() => ledger$.refetch()} />
              ) : items.length === 0 ? (
                <EmptyState icon={History} title={creditType ? "No activity for this credit type" : "No credit activity yet"} description="Credits used and added will show here." />
              ) : (
                <Table className="min-w-[720px]" containerClassName="max-h-[60vh]" data-testid="ledger-table">
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Credit type</TableHead>
                      <TableHead>Action</TableHead>
                      <TableHead className="text-right">Change</TableHead>
                      <TableHead className="text-right">Balance after</TableHead>
                      <TableHead>Note</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {items.map((e) => (
                      <TableRow key={e.id}>
                        <TableCell className="whitespace-nowrap font-mono text-xs text-muted-foreground">{e.created_at ? new Date(e.created_at).toLocaleString() : "—"}</TableCell>
                        <TableCell className="text-foreground">{CREDIT_TYPE_LABEL[e.credit_type] ?? e.credit_type}</TableCell>
                        <TableCell className="text-muted-foreground">{actionLabel(e.action_type)}</TableCell>
                        <TableCell className={`text-right font-mono font-semibold ${e.delta > 0 ? "text-success" : e.delta < 0 ? "text-destructive-text" : "text-muted-foreground"}`}>
                          {e.delta > 0 ? `+${e.delta}` : e.delta}
                        </TableCell>
                        <TableCell className="text-right text-foreground">{e.balance_after}</TableCell>
                        <TableCell className="text-muted-foreground">{e.note || "—"}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </div>
            {total > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                <span aria-live="polite">{rangeText(page, PAGE_SIZE, total, "entries")}</span>
                {totalPages > 1 && (
                  <div className="flex items-center gap-2">
                    <Button size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} aria-label="Previous page">
                      <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    </Button>
                    <span>Page {page} of {totalPages}</span>
                    <Button size="sm" variant="outline" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)} aria-label="Next page">
                      <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Button>
                  </div>
                )}
              </div>
            )}
          </TabsContent>

          <TabsContent value="purchase-history">
            <div className="overflow-hidden rounded-lg border border-border">
              {purchases$.isLoading ? (
                <TableSkeleton rows={4} columns={4} />
              ) : purchases$.isError ? (
                <ErrorState title="Couldn't load purchases" error={purchases$.error} onRetry={() => purchases$.refetch()} />
              ) : purchaseHistory.length === 0 ? (
                <EmptyState icon={Receipt} title="No purchases yet" description={canManageTeam ? "Credit purchases and plan payments will show here." : "Your account owner's purchases will show here."} />
              ) : (
                <Table className="min-w-[680px]">
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Plan</TableHead>
                      <TableHead className="text-right">Credits</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {purchaseHistory.map((purchase) => (
                      <TableRow key={purchase.id}>
                        <TableCell className="text-foreground">
                          {purchase.date || purchase.created_at ? new Date(purchase.date || purchase.created_at).toLocaleDateString() : "—"}
                        </TableCell>
                        <TableCell className="text-foreground">{purchase.description || purchase.plan || purchase.plan_name || "Custom"}</TableCell>
                        <TableCell className="text-right font-semibold text-foreground">{purchase.credits ?? purchase.amount}</TableCell>
                        <TableCell className="text-right text-foreground">{purchase.price || purchase.cost ? `$${purchase.price || purchase.cost}` : "—"}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </SectionCard>
    </Page>
  );
}
