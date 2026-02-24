import { Outlet, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import {
  LayoutDashboard, Users, CreditCard, Settings, LogOut,
  Shield, BarChart3, Building2, Brain
} from "lucide-react";

const navItems = [
  { title: "Dashboard", path: "/super-admin", icon: LayoutDashboard },
  { title: "Admins", path: "/super-admin/admins", icon: Users },
  { title: "Companies", path: "/super-admin/companies", icon: Building2 },
  { title: "Subscriptions", path: "/super-admin/subscriptions", icon: CreditCard },
  { title: "Analytics", path: "/super-admin/analytics", icon: BarChart3 },
  { title: "Settings", path: "/super-admin/settings", icon: Settings },
];

export default function SuperAdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <div className="min-h-screen flex bg-background">
      <aside className="w-56 bg-card border-r border-border flex flex-col shrink-0">
        <div className="p-4 border-b border-border">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-gradient-gold flex items-center justify-center">
              <Brain className="h-4 w-4 text-primary-foreground" />
            </div>
            <div>
              <span className="font-bold text-gradient-gold text-sm">PIE</span>
              <div className="flex items-center gap-1 mt-0.5">
                <Shield className="h-2.5 w-2.5 text-primary" />
                <span className="text-[9px] text-primary font-semibold uppercase tracking-wider">Super Admin</span>
              </div>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-0.5">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-all
                  ${isActive
                    ? "bg-primary/10 text-primary font-medium"
                    : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                  }`}
              >
                <item.icon className="h-4 w-4" />
                {item.title}
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-border">
          <div className="flex items-center gap-2 mb-3 px-1">
            <div className="h-7 w-7 rounded-full bg-gradient-gold flex items-center justify-center text-primary-foreground text-[10px] font-bold">
              SA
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

      <main className="flex-1 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
}
