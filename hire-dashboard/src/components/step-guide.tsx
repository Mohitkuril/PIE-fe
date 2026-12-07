import { ArrowRight, Check } from "lucide-react";

export type CheckItem = { label: string; done: boolean; status: string; onClick: () => void };

/** Setup tracker: three numbered steps; a done step shows a tick, the others say what still needs doing. */
export function StepChecklist({ items }: { items: CheckItem[] }) {
  const done = items.filter((i) => i.done).length;
  return (
    <section aria-labelledby="setup-progress" className="panel mt-6 p-5 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="setup-progress" className="font-display text-lg font-semibold text-foreground">Your progress</h2>
        <p className="font-mono text-xs text-muted-foreground">
          {done === items.length ? "All checks complete" : `${done} of ${items.length} done`}
        </p>
      </div>
      <ol className="mt-4 grid gap-3 md:grid-cols-3">
        {items.map((i, index) => (
          <li key={i.label}>
            <button
              type="button"
              onClick={i.onClick}
              className="group flex h-full w-full cursor-pointer items-start gap-3 rounded-lg border border-border bg-background/60 p-3 text-left transition-colors duration-150 hover:border-foreground/25"
            >
              <span
                className={`flex size-7 shrink-0 items-center justify-center rounded-full font-mono text-xs font-semibold ${i.done ? "bg-success/12 text-success" : "bg-secondary text-foreground"}`}
                aria-hidden="true"
              >
                {i.done ? <Check className="size-3.5" /> : String(index + 1).padStart(2, "0")}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-foreground">{i.label}</span>
                <span className={`mt-0.5 block text-xs ${i.done ? "text-muted-foreground" : "text-destructive-text"}`}>{i.status}</span>
              </span>
              <ArrowRight className="mt-1 size-3.5 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" aria-hidden="true" />
            </button>
          </li>
        ))}
      </ol>
    </section>
  );
}
