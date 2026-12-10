import { useState, type ComponentType, type KeyboardEvent } from "react";
import { cn } from "@pie/ui";
import { Reveal } from "./motion";

export type ExplorerItem = { name: string; detail: string; icon?: ComponentType<{ className?: string }> };

/**
 * A list of items on the left and the selected one on the right. Built as an ARIA tablist: arrow keys,
 * Home and End move between items. `id` keeps the ids of several explorers on one page apart.
 */
export function Explorer({ id, label, unit, items }: { id: string; label: string; unit: string; items: readonly ExplorerItem[] }) {
  const [active, setActive] = useState(0);
  const current = items[active]!;
  const last = items.length - 1;

  function onKey(e: KeyboardEvent<HTMLButtonElement>) {
    const next = e.key === "ArrowDown" || e.key === "ArrowRight" ? (active === last ? 0 : active + 1)
      : e.key === "ArrowUp" || e.key === "ArrowLeft" ? (active === 0 ? last : active - 1)
      : e.key === "Home" ? 0 : e.key === "End" ? last : null;
    if (next === null) return;
    e.preventDefault();
    setActive(next);
    document.getElementById(`${id}-tab-${next}`)?.focus();
  }

  return (
    <Reveal className="grid overflow-hidden rounded-card border border-border bg-card lg:grid-cols-[minmax(280px,380px)_1fr]">
      <div role="tablist" aria-label={label} aria-orientation="vertical" className="flex flex-col border-b border-border lg:border-b-0 lg:border-r">
        {items.map((d, i) => (
          <button
            key={d.name}
            id={`${id}-tab-${i}`}
            role="tab"
            type="button"
            aria-selected={i === active}
            aria-controls={`${id}-panel`}
            tabIndex={i === active ? 0 : -1}
            onClick={() => setActive(i)}
            onKeyDown={onKey}
            className={cn(
              "flex min-h-12 items-center gap-4 border-b border-border/70 px-6 py-3.5 text-left text-sm transition-colors duration-150 last:border-b-0 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary",
              i === active ? "bg-secondary/70 font-semibold text-foreground" : "text-muted-foreground hover:bg-accent hover:text-foreground",
            )}
          >
            <span className={cn("label-mono", i === active ? "text-foreground" : "text-muted-foreground")}>{String(i + 1).padStart(2, "0")}</span>
            {d.name}
          </button>
        ))}
      </div>
      <div id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-tab-${active}`} className="flex flex-col justify-between gap-10 p-8 sm:p-10">
        <div key={active} className="piehire-fade">
          {current.icon && <current.icon className="size-7 text-primary" aria-hidden="true" />}
          <p className={cn("label-mono text-muted-foreground", current.icon && "mt-6")}>{unit} {active + 1} of {items.length}</p>
          <p className="mt-2 font-display text-3xl font-semibold text-foreground">{current.name}</p>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground">{current.detail}</p>
        </div>
        <div className="flex gap-1.5" aria-hidden="true">
          {items.map((d, i) => (
            <span key={d.name} className={cn("h-1.5 flex-1 rounded-full transition-colors duration-150", i === active ? "bg-primary" : "bg-border")} />
          ))}
        </div>
      </div>
    </Reveal>
  );
}
