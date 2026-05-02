import { useState } from "react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import {
  LayoutDashboard, FileText, Upload, BarChart3, Settings, LogOut,
  Brain, CreditCard, Users, GitCompare, UserCog, Mail
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";

const navItems = [
  { title: "Dashboard", path: "/admin", icon: LayoutDashboard },
  { title: "Job Descriptions", path: "/admin/jobs", icon: FileText },
  { title: "CV Analysis", path: "/admin/analysis", icon: Upload },
  { title: "Reports", path: "/admin/reports", icon: BarChart3 },
  { title: "Credit Management", path: "/admin/credits", icon: CreditCard },
  { title: "Compare", path: "/admin/compare", icon: GitCompare },
  { title: "Candidates", path: "/admin/candidates", icon: Users },
  { title: "Team Management", path: "/admin/team-management", icon: UserCog },
  { title: "Invitations", path: "/admin/invitations", icon: Mail },
  { title: "Settings", path: "/admin/settings", icon: Settings },
];

export default function AdminLayout() {
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const roleAwareNavItems = user?.role === "admin"
    ? [...navItems.slice(0, navItems.length - 1), { title: "Subscription", path: "/admin/subscription", icon: CreditCard }, navItems[navItems.length - 1]]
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
                {user?.company || "Admin"}
              </p>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-0.5">
          {roleAwareNavItems.map((item) => {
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
              <p className="text-lg font-bold text-foreground">{user?.creditBalance ?? 0}</p>
              <span className="text-sm font-medium text-muted-foreground">credits</span>
            </div>
          </div>
        </div>

        <div className="p-4 border-t border-border flex items-center justify-between bg-secondary/10">
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-8 w-8 rounded-full bg-secondary border border-border flex-shrink-0 flex items-center justify-center text-foreground text-xs font-bold">
              {user?.name?.charAt(0) || "A"}
            </div>
            <div className="text-xs min-w-0">
              <p className="font-medium text-foreground truncate">{user?.name}</p>
              <p className="text-muted-foreground truncate">{user?.email}</p>
            </div>
          </div>
          <button
            onClick={() => setShowLogoutModal(true)}
            className="flex-shrink-0 h-8 w-8 flex items-center justify-center rounded-md text-destructive hover:bg-destructive/10 transition-all"
            title="Logout"
          >
            <LogOut className="h-4 w-4" />
          </button>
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
