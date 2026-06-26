import { useState, useEffect } from "react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useQuery } from "@tanstack/react-query";
import { adminApi } from "@/api/admin";
import {
  LayoutDashboard, FileText, Upload, BarChart3, Settings, LogOut,
  Brain, Users, GitCompare, UserCog, CreditCard
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { ThemeToggle } from "@/components/ThemeToggle";

const navItems = [
  { title: "Dashboard", path: "/user", icon: LayoutDashboard },
  { title: "Job Descriptions", path: "/user/jobs", icon: FileText },
  { title: "CV Analysis", path: "/user/analysis", icon: Upload },

  { title: "Compare", path: "/user/compare", icon: GitCompare },
  { title: "Candidates", path: "/user/candidates", icon: Users },
  { title: "Settings", path: "/user/settings", icon: Settings },
];

export default function UserLayout() {
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const { data: balanceData, isLoading: isLoadingBalance } = useQuery({
    queryKey: ["admin-credit-balance"],
    queryFn: adminApi.getCreditBalance,
  });

  const extractedBalance = balanceData?.data?.current_balance ?? balanceData?.data?.balance ?? (typeof balanceData?.data === 'number' || typeof balanceData?.data === 'string' ? balanceData.data : undefined) ?? balanceData?.balance;
  const liveBalance = extractedBalance !== undefined ? extractedBalance : (user?.creditBalance ?? 0);

  const originalRole = user?.originalRole?.toUpperCase() || "";
  const isViewer = originalRole === "VIEWER";
  const isAnalyzer = originalRole === "ANALYZER";

  useEffect(() => {
    if (isViewer) {
      if (
        location.pathname.startsWith("/user/compare") ||
        location.pathname.startsWith("/user/team-management") ||
        location.pathname.startsWith("/user/credits")
      ) {
        navigate("/user", { replace: true });
      }
    } else if (isAnalyzer) {
      if (
        location.pathname.startsWith("/user/team-management") ||
        location.pathname.startsWith("/user/credits")
      ) {
        navigate("/user", { replace: true });
      }
    }
  }, [user, location.pathname, navigate, isViewer, isAnalyzer]);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const allowedNavItems = isViewer
    ? navItems.filter((item) => item.path !== "/user/compare")
    : navItems;

  return (
    <div className="min-h-screen bg-background">
      <main className="ml-56 h-screen overflow-y-auto">
        <Outlet />
      </main>
      <aside className="fixed top-0 left-0 w-56 h-screen bg-card border-r border-border flex flex-col">
        <div className="p-4 border-b border-border">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
              <Brain className="h-4 w-4 text-primary-foreground" />
            </div>
            <div>
              <span className="font-bold text-foreground text-sm">PIE</span>
              <p className="text-[9px] text-muted-foreground font-medium uppercase tracking-wider mt-0.5">
                User Workspace
              </p>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-0.5">
          {allowedNavItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-all
                  ${isActive
                    ? "bg-primary text-primary-foreground font-medium"
                    : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                  }`}
              >
                <item.icon className="h-4 w-4" />
                {item.title}
              </button>
            );
          })}
        </nav>

        <div className="px-4 pb-4">
          <div className="rounded-xl border border-border bg-card p-3 shadow-sm flex flex-col gap-0.5">
            <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">Credit Balance</p>
            <div className="flex items-baseline gap-1">
              <p className="text-lg font-bold text-foreground">
                {isLoadingBalance ? "..." : liveBalance}
              </p>
              <span className="text-sm font-medium text-muted-foreground">credits</span>
            </div>
          </div>
        </div>

        <div className="p-4 border-t border-border flex items-center justify-between bg-secondary/10">
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-8 w-8 rounded-full bg-secondary border border-border flex-shrink-0 flex items-center justify-center text-foreground text-xs font-bold">
              {user?.name?.charAt(0) || "U"}
            </div>
            <div className="text-xs min-w-0">
              <p className="font-medium text-foreground truncate">{user?.name}</p>
              <p className="text-muted-foreground truncate">{user?.email}</p>
            </div>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <ThemeToggle />
            <button
              onClick={() => setShowLogoutModal(true)}
              className="flex-shrink-0 h-8 w-8 flex items-center justify-center rounded-md text-destructive hover:bg-destructive/10 transition-all"
              title="Logout"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      <Dialog open={showLogoutModal} onOpenChange={setShowLogoutModal}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle className="text-center text-xl">Confirm Logout</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col items-center justify-center py-4">
            <div className="h-16 w-16 rounded-full bg-destructive/10 flex items-center justify-center mb-4">
              <LogOut className="h-8 w-8 text-destructive" />
            </div>
            <p className="text-center text-sm text-muted-foreground">
              Are you sure you want to log out? You will need to sign in again to access your dashboard.
            </p>
          </div>
          <DialogFooter className="flex gap-2 sm:gap-0">
            <Button variant="outline" className="w-full" onClick={() => setShowLogoutModal(false)}>
              Cancel
            </Button>
            <Button variant="destructive" className="w-full" onClick={handleLogout}>
              Logout
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
