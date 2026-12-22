import { useEffect, useState, type ReactNode } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@pie/auth";
import { LogOut, Menu, PanelLeftClose, PanelLeftOpen } from "lucide-react";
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
  const [compact, setCompact] = useState(false);
  const { logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Close the phone/tablet menu after a navigation.
  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  const handleLogout = async () => {
    await logout();
    navigate("/", { replace: true });
  };

  const sidebar = (desktop: boolean) => (
    <SidebarBody
      compact={desktop && compact}
      toggle={desktop ? () => setCompact(value => !value) : undefined}
      subtitle={subtitle}
      sections={sections}
      initials={initials}
      onLogout={() => setConfirmLogout(true)}
    />
  );

  return (
    <div className="flex h-dvh overflow-hidden bg-background">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-md focus:bg-card focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:shadow-lg"
      >
        Skip to main content
      </a>

      <aside className={`hidden shrink-0 flex-col border-r border-sidebar-border bg-sidebar lg:flex ${compact ? "w-[76px]" : "w-64"}`}>
        {sidebar(true)}
      </aside>

      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        {/* Phone and tablet: a top bar with a menu button instead of the fixed sidebar. */}
        <header className="flex h-16 shrink-0 items-center gap-2.5 border-b border-border bg-sidebar px-4 lg:hidden">
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={menuOpen}
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-md text-foreground transition-colors hover:bg-secondary"
          >
            <Menu className="h-5 w-5" />
          </button>
          <PieLogoIcon className="size-8" />
          <span className="mr-auto font-display text-[22px] font-bold tracking-[-.05em]">PieHire</span>
          <ThemeToggle />
        </header>

        <main id="main-content" tabIndex={-1} className="min-h-0 min-w-0 flex-1 overflow-y-auto focus:outline-none">
          {children}
        </main>
      </div>

      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent side="left" className="flex w-72 max-w-[85vw] flex-col gap-0 bg-sidebar p-0">
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          {sidebar(false)}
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
          <DialogFooter className="sm:flex-nowrap">
            <Button variant="outline" className="w-full" onClick={() => setConfirmLogout(false)} autoFocus>Cancel</Button>
            <Button variant="destructive" className="w-full" onClick={handleLogout}>Logout</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

/** Brand header, grouped nav and the user card. Shown in the sidebar and the phone menu. */
function SidebarBody({ subtitle, sections, initials, onLogout, compact, toggle }: {
  compact: boolean;
  toggle?: () => void;
  subtitle: ReactNode;
  sections: NavSection[];
  initials: string;
  onLogout: () => void;
}) {
  const { user } = useAuth();
  return (
    <>
      <div className={`flex shrink-0 items-center gap-2.5 border-b border-border py-5 ${compact ? "flex-col px-2" : "px-5"}`}>
        <PieLogoIcon className="size-9" iconClassName="size-6" />
        <div className={compact ? "sr-only" : "min-w-0 flex-1"}>
          <span className="font-display text-[24px] font-bold leading-none tracking-[-.05em]">PieHire</span>
          <div className="mt-1">{subtitle}</div>
        </div>
        {toggle && (
          <button type="button" onClick={toggle} aria-expanded={!compact}
            aria-label={compact ? "Expand sidebar" : "Collapse sidebar"}
            title={compact ? "Expand sidebar" : "Collapse sidebar"}
            className="grid size-9 shrink-0 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground">
            {compact ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
          </button>
        )}
      </div>

      <GroupedSidebarNav sections={sections} compact={compact} />

      <div className={`flex shrink-0 items-center justify-between gap-1 border-t border-border py-4 ${compact ? "flex-col" : "pl-5 pr-2"}`}>
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-full border border-primary/15 bg-primary/10 text-sm font-bold uppercase text-primary" aria-hidden="true">
            {initials}
          </div>
          <div className={compact ? "sr-only" : "min-w-0 text-xs"}>
            <p title={user?.name} className="truncate text-sm font-semibold text-foreground">{user?.name}</p>
            <p title={user?.email} className="truncate text-muted-foreground">{user?.email}</p>
          </div>
        </div>
        <div className={`flex shrink-0 items-center ${compact ? "flex-col" : ""}`}>
          <ThemeToggle />
          <button
            type="button"
            onClick={onLogout}
            className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive-text focus-visible:outline-2 focus-visible:outline-ring"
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

const SUBTITLE = "truncate font-mono text-[10px] font-medium uppercase tracking-wider text-muted-foreground";

/** The small caption under the PIE logo (company name, "User Workspace", ...). */
export function ShellCaption({ children }: { children: ReactNode }) {
  return <p className={SUBTITLE}>{children}</p>;
}
