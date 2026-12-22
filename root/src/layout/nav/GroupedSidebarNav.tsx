import { useLocation } from "react-router-dom";
import { activeNavPath, type NavSection } from "../../store/navConfig";
import { NavButton } from "./SidebarNav";

/**
 * Flat, grouped sidebar: a small section header per module group and a subtle divider between groups.
 * No accordion and no lock icons; sections the account cannot use are simply not passed in.
 */
export function GroupedSidebarNav({ sections, compact = false }: { sections: NavSection[]; compact?: boolean }) {
  const location = useLocation();
  const active = activeNavPath(location.pathname, sections);

  return (
    <nav aria-label="Main navigation" className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain p-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {sections.map((section, index) => (
        <div
          key={section.id}
          data-testid={`nav-section-${section.id}`}
          className={index === 0 ? "" : "mt-3 border-t border-border/70 pt-3"}
        >
          <p className={compact ? "sr-only" : "label-mono px-3 pb-2 pt-1 text-[10px] text-muted-foreground"}>{section.title}</p>
          <div className="space-y-0.5">
            {section.items.map((item) => (
              <NavButton key={item.path} item={item} compact={compact} isActive={active === item.path} />
            ))}
          </div>
        </div>
      ))}
    </nav>
  );
}
