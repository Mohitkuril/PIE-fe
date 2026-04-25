import { Outlet, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import {
  LayoutDashboard, FileText, Upload, BarChart3, Settings, LogOut,
  Brain, CreditCard, Users, GitCompare, UserCog
} from "lucide-react";
import { Button } from "@/components/ui/button";

const navItems = [
  { title: "Dashboard", path: "/admin", icon: LayoutDashboard },
  { title: "Job Descriptions", path: "/admin/jobs", icon: FileText },
  { title: "CV Analysis", path: "/admin/analysis", icon: Upload },
  { title: "Reports", path: "/admin/reports", icon: BarChart3 },
  { title: "Credit Management", path: "/admin/credits", icon: CreditCard },
  { title: "Compare", path: "/admin/compare", icon: GitCompare },
  { title: "Candidates", path: "/admin/candidates", icon: Users },
  { title: "Team Management", path: "/admin/team-management", icon: UserCog },
  { title: "Settings", path: "/admin/settings", icon: Settings },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const roleAwareNavItems = user?.role === "admin"
    ? [...navItems.slice(0, 8), { title: "Subscription", path: "/admin/subscription", icon: CreditCard }, navItems[8]]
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

        <div className="px-3 pb-3">
          <div className="rounded-lg border border-border bg-secondary/40 p-2.5">
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Credit Balance</p>
            <p className="text-sm font-semibold text-foreground">{user?.creditBalance ?? 0} credits</p>
            <p className="text-[10px] text-muted-foreground mt-1">
              {user?.role === "admin" ? "Includes team pool for assigned users" : "Allocated by your admin"}
            </p>
          </div>
        </div>

        <div className="p-3 border-t border-border">
          <div className="flex items-center gap-2 mb-3 px-1">
            <div className="h-7 w-7 rounded-full bg-secondary flex items-center justify-center text-foreground text-[10px] font-bold">
              {user?.name?.charAt(0) || "A"}
            </div>
            <div className="text-xs min-w-0">
              <p className="font-medium text-foreground truncate">{user?.name}</p>
              <p className="text-muted-foreground truncate">{user?.email}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-destructive hover:bg-destructive/10 transition-all"
          >
            <LogOut className="h-3.5 w-3.5" />
            Logout
          </button>
        </div>
      </aside>
    </div>
  );
}
