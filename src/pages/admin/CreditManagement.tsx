import { Wallet, History, ShoppingCart, TrendingUp, Loader2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useQuery } from "@tanstack/react-query";
import { adminApi } from "@/api/admin";
import { useNavigate } from "react-router-dom";

export default function CreditManagementPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const canManageTeam = user?.role === "admin";

  const { data: balanceData, isLoading: isLoadingBalance } = useQuery({
    queryKey: ["admin-credit-balance"],
    queryFn: adminApi.getCreditBalance,
  });

  const { data: historyData, isLoading: isLoadingHistory } = useQuery({
    queryKey: ["admin-credit-history", 1, 20],
    queryFn: () => adminApi.getCreditHistory(1, 20),
  });

  const { data: purchasesData, isLoading: isLoadingPurchases } = useQuery({
    queryKey: ["admin-credit-purchases", 1, 20],
    queryFn: () => adminApi.getCreditPurchases(1, 20),
  });

  const creditHistory = historyData?.data?.items || historyData?.data || historyData || [];
  const purchaseHistory = purchasesData?.data?.items || purchasesData?.data || purchasesData || [];

  const extractedBalance = balanceData?.data?.current_balance ?? balanceData?.data?.balance ?? (typeof balanceData?.data === 'number' || typeof balanceData?.data === 'string' ? balanceData.data : undefined) ?? balanceData?.balance;
  const currentBalance = extractedBalance !== undefined ? extractedBalance : 0;
  
  const totalPurchased = balanceData?.data?.total_purchased ?? purchaseHistory.reduce((sum: number, item: any) => sum + (Number(item.credits) || 0), 0);
  const totalUsed = balanceData?.data?.total_consumed ?? creditHistory.filter((item: any) => (Number(item.amount) || 0) < 0).reduce((sum: number, item: any) => sum + Math.abs(Number(item.amount) || 0), 0);

  return (
    <div className="p-6 lg:p-8 animate-fade-in">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Credit Management</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Track balance, usage, and purchases</p>
      </div>

      <div className="space-y-4 w-full">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <div className="rounded-lg border border-border bg-card p-4">
            <div className="flex items-center justify-between">
              <Wallet className="h-4 w-4 text-primary" />
              <Badge variant="secondary">Live</Badge>
            </div>
            <div className="mt-2 flex items-center h-7">
              {isLoadingBalance ? <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /> : <p className="text-xl font-semibold text-foreground">{currentBalance}</p>}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Current balance</p>
          </div>
          <div className="rounded-lg border border-border bg-card p-4">
            <div className="flex items-center justify-between">
              <ShoppingCart className="h-4 w-4 text-primary" />
            </div>
            <div className="mt-2 flex items-center h-7">
              {isLoadingPurchases ? <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /> : <p className="text-xl font-semibold text-foreground">{totalPurchased}</p>}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Total purchased credits</p>
          </div>
          <div className="rounded-lg border border-border bg-card p-4">
            <div className="flex items-center justify-between">
              <TrendingUp className="h-4 w-4 text-primary" />
            </div>
            <div className="mt-2 flex items-center h-7">
              {isLoadingHistory ? <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /> : <p className="text-xl font-semibold text-foreground">{totalUsed}</p>}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Credits consumed</p>
          </div>
        </div>

        <div className="p-5 rounded-lg bg-card border border-border">
          <div className="rounded-md border border-border p-3 bg-secondary/20 mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-foreground">Need more credits?</p>
              <p className="text-xs text-muted-foreground mt-0.5">Credits are used per analysis workload. Top-ups are managed by admins.</p>
            </div>
            {canManageTeam && (
              <Button size="sm" onClick={() => navigate("/admin/subscription")} className="shrink-0">
                Buy Credits
              </Button>
            )}
          </div>

          <Tabs defaultValue="credit-history">
            <TabsList className="mb-4">
              <TabsTrigger value="credit-history" className="gap-1.5">
                <History className="h-3.5 w-3.5" />
                Credit History
              </TabsTrigger>
              <TabsTrigger value="purchase-history" className="gap-1.5">
                <ShoppingCart className="h-3.5 w-3.5" />
                Purchase History
              </TabsTrigger>
            </TabsList>

            <TabsContent value="credit-history">
              <div className="rounded-lg border border-border overflow-x-auto">
                <table className="w-full min-w-[680px]">
                  <thead>
                    <tr className="border-b border-border bg-secondary/30">
                      <th className="text-left px-4 py-2.5 text-[11px] font-semibold text-muted-foreground uppercase">Date</th>
                      <th className="text-left px-4 py-2.5 text-[11px] font-semibold text-muted-foreground uppercase">Type</th>
                      <th className="text-left px-4 py-2.5 text-[11px] font-semibold text-muted-foreground uppercase">Details</th>
                      <th className="text-left px-4 py-2.5 text-[11px] font-semibold text-muted-foreground uppercase">Credits</th>
                    </tr>
                  </thead>
                  <tbody>
                    {isLoadingHistory ? (
                      <tr>
                        <td colSpan={4} className="px-4 py-8 text-center text-muted-foreground">
                          <Loader2 className="h-5 w-5 animate-spin mx-auto mb-2" />
                          <p className="text-sm">Loading history...</p>
                        </td>
                      </tr>
                    ) : creditHistory.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="px-4 py-8 text-center text-sm text-muted-foreground">
                          No credit history found.
                        </td>
                      </tr>
                    ) : (
                      creditHistory.map((entry: any) => (
                        <tr key={entry.id} className="border-b border-border last:border-0 hover:bg-muted/30">
                          <td className="px-4 py-3 text-sm text-foreground">
                            {entry.date || entry.created_at ? new Date(entry.date || entry.created_at).toLocaleDateString() : "-"}
                          </td>
                          <td className="px-4 py-3 text-sm text-muted-foreground">
                            {entry.transaction_type ? entry.transaction_type.replace('CREDIT_', '') : entry.type || "Analysis"}
                          </td>
                          <td className="px-4 py-3 text-sm text-foreground">{entry.note || entry.description || "-"}</td>
                          <td className={`px-4 py-3 text-sm font-semibold ${(Number(entry.amount) || 0) > 0 ? "text-success" : "text-foreground"}`}>
                            {(Number(entry.amount) || 0) > 0 ? `+${entry.amount}` : entry.amount}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </TabsContent>

            <TabsContent value="purchase-history">
              <div className="rounded-lg border border-border overflow-x-auto">
                <table className="w-full min-w-[680px]">
                  <thead>
                    <tr className="border-b border-border bg-secondary/30">
                      <th className="text-left px-4 py-2.5 text-[11px] font-semibold text-muted-foreground uppercase">Date</th>
                      <th className="text-left px-4 py-2.5 text-[11px] font-semibold text-muted-foreground uppercase">Plan</th>
                      <th className="text-left px-4 py-2.5 text-[11px] font-semibold text-muted-foreground uppercase">Credits</th>
                      <th className="text-left px-4 py-2.5 text-[11px] font-semibold text-muted-foreground uppercase">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {isLoadingPurchases ? (
                      <tr>
                        <td colSpan={4} className="px-4 py-8 text-center text-muted-foreground">
                          <Loader2 className="h-5 w-5 animate-spin mx-auto mb-2" />
                          <p className="text-sm">Loading purchases...</p>
                        </td>
                      </tr>
                    ) : purchaseHistory.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="px-4 py-8 text-center text-sm text-muted-foreground">
                          No purchase history found.
                        </td>
                      </tr>
                    ) : (
                      purchaseHistory.map((purchase: any) => (
                        <tr key={purchase.id} className="border-b border-border last:border-0 hover:bg-muted/30">
                          <td className="px-4 py-3 text-sm text-foreground">
                            {purchase.date || purchase.created_at ? new Date(purchase.date || purchase.created_at).toLocaleDateString() : "-"}
                          </td>
                          <td className="px-4 py-3 text-sm text-foreground">{purchase.description || purchase.plan || purchase.plan_name || "Custom"}</td>
                          <td className="px-4 py-3 text-sm font-semibold text-foreground">{purchase.credits ?? purchase.amount}</td>
                          <td className="px-4 py-3 text-sm text-foreground">{purchase.price || purchase.cost ? `$${purchase.price || purchase.cost}` : "-"}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
