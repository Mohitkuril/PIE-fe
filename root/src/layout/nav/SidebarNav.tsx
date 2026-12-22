import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { cn } from "@pie/ui";
import type { SidebarItem } from "../../store/hireNav";

/** One sidebar link. The current page gets a red tint, a red bar and a red icon, in light and dark themes. */
export function NavButton({ item, isActive, compact = false }: { item: SidebarItem; isActive: boolean; compact?: boolean }) {
  const navigate = useNavigate();
  const ref = useRef<HTMLButtonElement>(null);
  // Keep the highlighted item in view when the sidebar list is taller than the screen.
  useEffect(() => {
    if (isActive) ref.current?.scrollIntoView?.({ block: "nearest" });
  }, [isActive]);
  return (
    <button
      ref={ref}
      type="button"
      onClick={() => navigate(item.path)}
      aria-current={isActive ? "page" : undefined}
      title={item.title}
      className={cn(
        "relative flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-left lg:min-h-10 text-sm transition-colors duration-150",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        compact && "justify-center",
        isActive
          ? "bg-primary/10 font-semibold text-foreground before:absolute before:inset-y-1.5 before:left-0 before:w-[3px] before:rounded-full before:bg-primary"
          : "font-medium text-muted-foreground hover:bg-secondary hover:text-foreground",
      )}
    >
      <item.icon className={cn("size-[18px] shrink-0", isActive && "text-primary")} aria-hidden="true" />
      <span className={compact ? "sr-only" : "min-w-0 truncate"}>{item.title}</span>
    </button>
  );
}
