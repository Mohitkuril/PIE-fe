import { useLocation } from "react-router-dom";
import { activeNavPath, type NavSection } from "../../store/navConfig";
import { NavButton } from "./SidebarNav";

/**
 * Flat, grouped sidebar: a small section header per module group and a subtle divider between groups.
 * No accordion and no lock icons; sections the account cannot use are simply not passed in.
 */
export function GroupedSidebarNav({ sections }: { sections: NavSection[] }) {
  const location = useLocation();
  const active = activeNavPath(location.pathname, sections);

  return (
    <nav aria-label="Main navigation" className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-3">
      {sections.map((section, index) => (
        <div
          key={section.id}
          data-testid={`nav-section-${section.id}`}
          className={index === 0 ? "" : "mt-2 border-t border-border/60 pt-2"}
        >
          <p className="label-mono px-3 pb-1.5 pt-1 text-[10px] text-muted-foreground">{section.title}</p>
          <div className="space-y-0.5">
            {section.items.map((item) => (
              <NavButton key={item.path} item={item} isActive={active === item.path} />
            ))}
          </div>
        </div>
      ))}
    </nav>
  );
}
