import { useEffect, useState, type ReactNode } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@pie/auth";
import { LogOut, Menu } from "lucide-react";
import { Button, Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, PieLogoIcon, Sheet, SheetContent, SheetTitle, ThemeToggle } from "@pie/ui";
import { GroupedSidebarNav } from "./nav/GroupedSidebarNav";
import type { NavSection } from "../store/navConfig";

/**
 * The signed-in PIE workspace frame shared by the Admin, User and Super Admin layouts:
 * brand header, grouped sidebar nav, the user card with theme toggle and logout.
 */
export function WorkspaceShell({ subtitle, sections, initials, children }: {
  subtitle: ReactNode;
  sections: NavSection[];
  initials: string;
  children: ReactNode;
}) {
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Close the phone/tablet menu after a navigation.
  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const sidebar = (
    <SidebarBody
      subtitle={subtitle}
      sections={sections}
      initials={initials}
      onLogout={() => setConfirmLogout(true)}
    />
  );

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-md focus:bg-card focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:shadow-lg"
      >
        Skip to main content
      </a>

      <aside className="hidden w-60 shrink-0 flex-col border-r border-border bg-card lg:flex">{sidebar}</aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Phone and tablet: a top bar with a menu button instead of the fixed sidebar. */}
        <header className="flex h-14 shrink-0 items-center gap-3 border-b border-border bg-card px-4 lg:hidden">
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={menuOpen}
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-md text-foreground transition-colors hover:bg-secondary"
          >
            <Menu className="h-5 w-5" />
          </button>
          <PieLogoIcon className="h-7 w-7" />
          <span className="text-sm font-bold text-foreground">PIE</span>
        </header>

        <main id="main-content" tabIndex={-1} className="flex-1 overflow-y-auto focus:outline-none">
          {children}
        </main>
      </div>

      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent side="left" className="flex w-72 max-w-[85vw] flex-col gap-0 bg-card p-0">
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          {sidebar}
        </SheetContent>
      </Sheet>

      <Dialog open={confirmLogout} onOpenChange={setConfirmLogout}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle className="text-center text-xl">Confirm Logout</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col items-center justify-center py-4">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-destructive/10">
              <LogOut className="h-8 w-8 text-destructive-text" />
            </div>
            <p className="text-center text-sm text-muted-foreground">
              Are you sure you want to log out? You will need to sign in again to access your dashboard.
            </p>
          </div>
          <DialogFooter className="flex gap-2 sm:gap-0">
            <Button variant="outline" className="w-full" onClick={() => setConfirmLogout(false)} autoFocus>Cancel</Button>
            <Button variant="destructive" className="w-full" onClick={handleLogout}>Logout</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

/** Brand header, grouped nav and the user card. Shown in the sidebar and the phone menu. */
function SidebarBody({ subtitle, sections, initials, onLogout }: {
  subtitle: ReactNode;
  sections: NavSection[];
  initials: string;
  onLogout: () => void;
}) {
  const { user } = useAuth();
  return (
    <>
      <div className="shrink-0 border-b border-border p-4">
        <div className="flex items-center gap-2.5">
          <PieLogoIcon className="h-8 w-8" />
          <div>
            <span className="font-display text-base font-bold text-foreground">PIE</span>
            <div className="mt-0.5">{subtitle}</div>
          </div>
        </div>
      </div>

      <GroupedSidebarNav sections={sections} />

      <div className="flex shrink-0 items-center justify-between border-t border-border bg-secondary/10 p-4">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border bg-secondary text-xs font-bold uppercase text-foreground" aria-hidden="true">
            {initials}
          </div>
          <div className="min-w-0 text-xs">
            <p className="truncate font-medium text-foreground">{user?.name}</p>
            <p className="truncate text-muted-foreground">{user?.email}</p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <ThemeToggle />
          <button
            type="button"
            onClick={onLogout}
            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-destructive-text transition-colors hover:bg-destructive/10 focus-visible:outline-2 focus-visible:outline-ring"
            title="Logout"
            aria-label="Logout"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </>
  );
}

const SUBTITLE = "font-mono text-[10px] font-medium uppercase tracking-wider text-muted-foreground";

/** The small caption under the PIE logo (company name, "User Workspace", ...). */
export function ShellCaption({ children }: { children: ReactNode }) {
  return <p className={SUBTITLE}>{children}</p>;
}
