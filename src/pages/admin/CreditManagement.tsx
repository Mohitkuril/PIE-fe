import { Wallet, History, ShoppingCart, TrendingUp } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";

export default function CreditManagementPage() {
  const { user } = useAuth();
  const canManageTeam = user?.role === "admin";

  const creditHistory = [
    { id: 1, date: "2026-04-24", type: "Analysis", amount: -3, note: "CV analysis - Senior Engineer" },
    { id: 2, date: "2026-04-23", type: "Top-up", amount: +100, note: "Team credit purchase" },
    { id: 3, date: "2026-04-22", type: "Analysis", amount: -2, note: "JD comparison" },
  ];

  const purchaseHistory = [
    { id: 1, date: "2026-04-23", plan: "Professional top-up", credits: 100, amount: "$49" },
    { id: 2, date: "2026-04-12", plan: "Monthly renewal", credits: 300, amount: "$149" },
  ];

  const currentBalance = user?.creditBalance ?? 0;
  const totalPurchased = purchaseHistory.reduce((sum, item) => sum + item.credits, 0);
  const totalUsed = creditHistory.filter((item) => item.amount < 0).reduce((sum, item) => sum + Math.abs(item.amount), 0);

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
            <p className="text-xl font-semibold text-foreground mt-2">{currentBalance}</p>
            <p className="text-xs text-muted-foreground">Current balance</p>
          </div>
          <div className="rounded-lg border border-border bg-card p-4">
            <div className="flex items-center justify-between">
              <ShoppingCart className="h-4 w-4 text-primary" />
            </div>
            <p className="text-xl font-semibold text-foreground mt-2">{totalPurchased}</p>
            <p className="text-xs text-muted-foreground">Total purchased credits</p>
          </div>
          <div className="rounded-lg border border-border bg-card p-4">
            <div className="flex items-center justify-between">
              <TrendingUp className="h-4 w-4 text-primary" />
            </div>
            <p className="text-xl font-semibold text-foreground mt-2">{totalUsed}</p>
            <p className="text-xs text-muted-foreground">Credits consumed</p>
          </div>
        </div>

        <div className="p-5 rounded-lg bg-card border border-border">
          <div className="rounded-md border border-border p-3 bg-secondary/20 mb-4">
            <p className="text-xs text-muted-foreground">Credits are used per analysis workload.</p>
            {canManageTeam ? (
              <Button size="sm" className="mt-3" onClick={() => toast.success("Open subscription to buy credits")}>
                Buy Credits (Subscription)
              </Button>
            ) : (
              <p className="text-xs text-muted-foreground mt-2">Top-ups are managed by your admin.</p>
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
                    {creditHistory.map((entry) => (
                      <tr key={entry.id} className="border-b border-border last:border-0 hover:bg-muted/30">
                        <td className="px-4 py-3 text-sm text-foreground">{entry.date}</td>
                        <td className="px-4 py-3 text-sm text-muted-foreground">{entry.type}</td>
                        <td className="px-4 py-3 text-sm text-foreground">{entry.note}</td>
                        <td className={`px-4 py-3 text-sm font-semibold ${entry.amount > 0 ? "text-success" : "text-foreground"}`}>
                          {entry.amount > 0 ? `+${entry.amount}` : entry.amount}
                        </td>
                      </tr>
                    ))}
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
                    {purchaseHistory.map((purchase) => (
                      <tr key={purchase.id} className="border-b border-border last:border-0 hover:bg-muted/30">
                        <td className="px-4 py-3 text-sm text-foreground">{purchase.date}</td>
                        <td className="px-4 py-3 text-sm text-foreground">{purchase.plan}</td>
                        <td className="px-4 py-3 text-sm font-semibold text-foreground">{purchase.credits}</td>
                        <td className="px-4 py-3 text-sm text-foreground">{purchase.amount}</td>
                      </tr>
                    ))}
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
