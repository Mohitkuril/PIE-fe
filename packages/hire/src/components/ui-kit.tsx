import { PieChart, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { PlatformShell } from "./platform-shell";

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex size-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
        <PieChart className="size-6" strokeWidth={1.75} />
      </div>
      {!compact && (
        <div className="leading-tight">
          <p className="font-display text-2xl font-bold text-foreground">
            Pie <span className="text-primary">Hire</span>
          </p>
          <p className="text-[13px] text-muted-foreground">
            Intelligence Engine
          </p>
        </div>
      )}
    </div>
  );
}

const ROLE_META: Record<string, { label: string; className: string }> = {
  super_admin: {
    label: "Super Admin",
    className: "border-primary/60 bg-primary/15 text-primary",
  },
  admin: {
    label: "Admin",
    className: "border-amber-500/60 bg-amber-500/15 text-amber-500",
  },
  recruiter: {
    label: "Recruiter",
    className: "border-sky-500/60 bg-sky-500/15 text-sky-500",
  },
};

export function RoleBadge({ role }: { role: string }) {
  const meta = ROLE_META[role] ?? { label: "Recruiter", className: "border-chart-3/40 bg-chart-3/10 text-chart-3" };
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-semibold ${meta.className}`}
    >
      {meta.label}
    </span>
  );
}

/**
 * Frame for an authenticated PIE Hire screen. `subtitle` names the area; `title` (defaults to the area name),
 * `description`, `back` and `actions` fill the shared PIE page header, so a screen never adds a second h1.
 */
export function AppShell({
  children,
  subtitle,
  title,
  description,
  back,
  actions,
  tabs,
}: {
  children: ReactNode;
  subtitle: string;
  title?: ReactNode;
  description?: ReactNode;
  back?: { label: string; to: string };
  actions?: ReactNode;
  tabs?: ReactNode;
}) {
  // Sidebar, account and logout come from PIE's layout in the root app; this only titles the page.
  const area = subtitle === "Recruiter Console" ? "AI Interviews" : subtitle === "Super Admin Console" ? "Overview" : subtitle;
  return <PlatformShell title={title ?? area} description={description} back={back} actions={actions} tabs={tabs}>{children}</PlatformShell>;
}

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  active = false,
  onClick,
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon: LucideIcon;
  active?: boolean;
  onClick?: () => void;
}) {
  const body = (
    <>
      <span className="flex items-start justify-between gap-2">
        <span className="label-mono text-muted-foreground">{label}</span>
        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary text-foreground">
          <Icon className="size-4" aria-hidden="true" />
        </span>
      </span>
      <span className="mt-3 block font-display text-[32px] font-semibold leading-none tabular-nums text-foreground">{value}</span>
      {onClick ? (
        <span className="mt-2 block text-xs text-muted-foreground">{active ? "Filtering. Click to clear" : (hint ?? "Click to filter")}</span>
      ) : (
        hint && <span className="mt-2 block text-xs text-muted-foreground">{hint}</span>
      )}
    </>
  );
  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-pressed={active}
        className={`panel block w-full cursor-pointer p-5 text-left hover:border-foreground/25 ${active ? "border-primary ring-1 ring-primary/40" : ""}`}
      >
        {body}
      </button>
    );
  }
  return <div className="panel p-5">{body}</div>;
}

export function ScoreBar({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between text-xs">
        <span className="label-mono text-muted-foreground">{label}</span>
        <span className="font-mono font-semibold tabular-nums text-foreground">{value}</span>
      </div>
      <div role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.max(0, Math.min(100, value))} className="h-2 overflow-hidden rounded-full bg-secondary">
        <div
          className="h-full rounded-full bg-primary transition-all duration-700"
          style={{ width: `${Math.max(2, Math.min(100, value))}%` }}
        />
      </div>
    </div>
  );
}

export function RecommendationBadge({ value }: { value: string }) {
  const tone =
    value === "Strong Hire"
      ? "border-chart-4/50 text-chart-4 bg-chart-4/10"
      : value === "Risky Hire"
        ? "border-chart-2/50 text-chart-2 bg-chart-2/10"
        : "border-primary/50 text-primary bg-primary/10";
  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${tone}`}
    >
      {value}
    </span>
  );
}

export function AiProcessing({ label }: { label: string }) {
  return (
    <div role="status" aria-live="polite" className="panel scan-line flex flex-col items-center gap-4 p-10 text-center">
      <div className="flex gap-2">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="ai-pulse size-2.5 rounded-full bg-primary"
            style={{ animationDelay: `${i * 0.18}s` }}
          />
        ))}
      </div>
      <p className="font-display text-base font-semibold text-foreground">{label}</p>
      <p className="text-xs text-muted-foreground">PIE HIRE is analysing the response stream…</p>
    </div>
  );
}
