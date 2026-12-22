import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ArrowRight, BadgeCheck, Building2, ClipboardList, ShieldAlert, Sliders, Users, Video } from "lucide-react";
import { AppShell, ScoreBar } from "@pie/hire/components/ui-kit";
import { BlockSkeleton, Button, EmptyState, ErrorState, InkPanel, MetricGrid, SearchInput } from "@pie/ui";
import { readSession } from "@pie/hire/utils/session-client";
import {
  DEFAULT_FORENSICS_SENSITIVITY,
  SENSITIVITY_FIELDS,
  type ForensicsSensitivity,
} from "@pie/hire/utils/forensics";
import {
  fnPlatformAnalytics,
  fnGetPlatformConfig,
  fnSavePlatformConfig,
  fnForensicsAccuracy,
  fnListOrganizations,
  fnSetBusinessModel,
} from "@pie/api-client";
import type { BusinessModel } from "@/types/org-types";
import { Link, useNavigate } from "react-router-dom";
import { PIE_MANAGED_LINKS } from "@pie/hire/utils/pie-managed";


function ManagedInPie({ isSuper }: { isSuper: boolean }) {
  const links = isSuper ? PIE_MANAGED_LINKS.super_admin : PIE_MANAGED_LINKS.admin;
  return (
    <div className="panel p-4 sm:p-6" data-testid="managed-in-pie">
      <h3 className="text-base font-semibold text-foreground">
        {isSuper ? "Organisations and access" : "Team and access"}
      </h3>
      <p className="mt-1 text-xs text-muted-foreground">
        People sign in to Hire with their PIE account, so team members, roles and organisations are managed in PIE.
      </p>
      <div className="mt-4 grid gap-2">
        {links.map((l) => (
          <Link
            key={l.to}
            to={l.to}
            className="flex items-center justify-between gap-3 rounded-lg border border-border bg-secondary/25 px-4 py-3 text-sm text-foreground transition hover:border-primary/50"
          >
            <span>
              <span className="font-semibold">{l.label}</span>
              <span className="block text-xs text-muted-foreground">{l.hint}</span>
            </span>
            <ArrowRight className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          </Link>
        ))}
      </div>
    </div>
  );
}

function AdminConsole() {
  const navigate = useNavigate();
  const [token, setToken] = useState("");
  const [role, setRole] = useState<"super_admin" | "admin">("super_admin");

  useEffect(() => {
    const s = readSession();
    if (!s) navigate("/");
    else if (s.user.role === "recruiter") navigate("/hire/dashboard");
    else {
      setRole(s.user.role === "admin" ? "admin" : "super_admin");
      setToken(s.token);
    }
  }, [navigate]);

  const isSuper = role === "super_admin";

  const analytics = useQuery({
    queryKey: ["analytics", token],
    enabled: !!token,
    queryFn: () => fnPlatformAnalytics({ data: { token } }),
  });

  const a = analytics.data;

  return (
    <AppShell
      subtitle={isSuper ? "Super Admin Console" : "Manager Console — my team"}
      actions={
        !isSuper && (
          <Button asChild variant="outline" compact>
            <Link to="/hire/dashboard">Interview console <ArrowRight aria-hidden="true" /></Link>
          </Button>
        )
      }
    >
      {analytics.error ? (
        <ErrorState className="panel" title="Couldn't load platform numbers" error={analytics.error} onRetry={() => void analytics.refetch()} />
      ) : !token || analytics.isLoading ? (
        <BlockSkeleton count={5} className="md:grid-cols-5 lg:grid-cols-5" />
      ) : (
      <InkPanel title={isSuper ? "Platform numbers" : "Team numbers"}>
        <MetricGrid tone="ink" className="mt-6"
          items={[
            { icon: Users, label: isSuper ? "Recruiters" : "Team recruiters", value: a?.totals.recruiters, hint: isSuper ? `${a?.totals.managers ?? "—"} managers` : "Reporting to you" },
            { icon: Video, label: "AI interviews", value: a?.totals.interviews },
            { icon: ClipboardList, label: "Assessments run", value: a?.totals.attempts },
            { icon: BadgeCheck, label: "Completed", value: a?.totals.completed, hint: "Reports generated" },
            { icon: ShieldAlert, label: "Authenticity flags", value: a?.totals.flagged, hint: "Score below 70", tone: a?.totals.flagged ? "warn" : undefined },
          ]}
        />
      </InkPanel>
      )}

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <div className="panel p-4 sm:p-6">
          <h3 className="text-base font-semibold text-foreground">
            {isSuper ? "Platform AI performance" : "Team AI performance"}
          </h3>
          <div className="mt-5 space-y-4">
            <ScoreBar label="Avg technical score" value={a?.averages.technical ?? 0} />
            <ScoreBar label="Avg communication" value={a?.averages.communication ?? 0} />
            <ScoreBar label="Avg confidence index" value={a?.averages.confidence ?? 0} />
            <ScoreBar label="Avg authenticity" value={a?.averages.authenticity ?? 0} />
            <ScoreBar label="Avg offer-drop probability" value={a?.averages.offerDrop ?? 0} />
          </div>
        </div>

        <div className="panel p-4 sm:p-6">
          <h3 className="text-base font-semibold text-foreground">Outcome distribution</h3>
          <div className="mt-5 space-y-5 text-xs">
            {analytics.isLoading && <p className="text-muted-foreground" role="status">Loading distribution…</p>}
            <Split title="Recommendation" items={a?.recommendationSplit ?? []} />
            <Split title="Interview mode" items={a?.modeSplit ?? []} />
            <Split title="Role type" items={a?.roleSplit ?? []} />
          </div>
        </div>

        <ManagedInPie isSuper={isSuper} />
      </div>

      {isSuper && <WorkspaceClassification token={token} />}

      {isSuper && <ForensicsControls token={token} />}
    </AppShell>
  );
}

/** Super Admin: classify each company's Hire workspace (organisations themselves follow their PIE company). */
function WorkspaceClassification({ token }: { token: string }) {
  const qc = useQueryClient();
  const orgs = useQuery({
    queryKey: ["organizations", token],
    enabled: !!token,
    queryFn: () => fnListOrganizations({ data: { token } }),
  });

  const setModel = useMutation({
    mutationFn: (v: { orgId: string; model: BusinessModel }) => fnSetBusinessModel({ data: { token, ...v } }),
    onSuccess: () => {
      toast.success("Workspace classification updated");
      qc.invalidateQueries({ queryKey: ["organizations"] });
      qc.invalidateQueries({ queryKey: ["my-org"] });
    },
    onError: () => toast.error("Couldn't update the workspace classification"),
  });

  const [search, setSearch] = useState("");
  const all = orgs.data ?? [];
  const q = search.trim().toLowerCase();
  const list = q ? all.filter((o) => o.name.toLowerCase().includes(q)) : all;

  return (
    <section className="mt-10" data-testid="workspace-classification">
      <h2 className="text-lg font-semibold tracking-tight">Workspace classification</h2>
      <p className="mt-1 text-xs text-muted-foreground">
        Direct Company workspaces recruit for themselves; Recruitment Consultancy workspaces get client management,
        submissions, placements and commercials. Organisations are created, blocked and unblocked with their PIE company in Admins.
      </p>
      {all.length > 5 && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
          <SearchInput value={search} onChange={setSearch} label="Search workspaces" placeholder="Search by company name" compact />
          <p className="text-xs text-muted-foreground" aria-live="polite">{list.length} of {all.length} workspaces</p>
        </div>
      )}
      <div className="mt-4 grid gap-3">
        {orgs.isLoading && <BlockSkeleton count={2} className="sm:grid-cols-1 lg:grid-cols-1" />}
        {orgs.error && <ErrorState className="panel" title="Couldn't load workspaces" error={orgs.error} onRetry={() => void orgs.refetch()} />}
        {list.map((o) => (
          <div key={o.id} className="panel flex flex-wrap items-center justify-between gap-3 p-4">
            <div>
              <p className="font-semibold text-foreground">{o.name}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {o.member_count ?? 0} {(o.member_count ?? 0) === 1 ? "member" : "members"} · {o.plan} plan
                {o.is_active ? "" : " · Suspended"}
              </p>
            </div>
            <select
              aria-label={`Classification for ${o.name}`}
              value={o.business_model}
              disabled={setModel.isPending}
              onChange={(e) => setModel.mutate({ orgId: o.id, model: e.target.value as BusinessModel })}
              className="h-9 rounded-lg border border-border bg-secondary/40 px-2 text-sm text-foreground"
            >
              <option value="recruitment_consultancy">Recruitment Consultancy</option>
              <option value="direct_company">Direct Company</option>
            </select>
          </div>
        ))}
        {!orgs.isLoading && !orgs.error && !all.length && (
          <EmptyState className="panel" icon={Building2} title="No workspaces yet" description="A workspace appears here when a company is created in PIE." />
        )}
        {!orgs.isLoading && !orgs.error && all.length > 0 && !list.length && (
          <EmptyState className="panel" icon={Building2} title="No workspace matches" description="Check the spelling or clear the search." action={<Button variant="outline" onClick={() => setSearch("")}>Clear search</Button>} />
        )}
      </div>
    </section>
  );
}

function Split({ title, items }: { title: string; items: Array<{ label: string; value: number }> }) {
  const total = items.reduce((s, i) => s + i.value, 0) || 1;
  return (
    <div>
      <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">{title}</p>
      <div className="space-y-2">
        {!items.length && <p className="text-muted-foreground">No data yet.</p>}
        {items.map((i) => (
          <div key={i.label} className="flex items-center gap-3">
            <span className="w-32 shrink-0 capitalize text-muted-foreground">
              {i.label.replace("_", "-")}
            </span>
            <div role="meter" aria-label={`${title}: ${i.label}`} aria-valuemin={0} aria-valuemax={total} aria-valuenow={i.value} className="h-2 flex-1 overflow-hidden rounded-full bg-secondary">
              <div className="h-full bg-primary" style={{ width: `${(i.value / total) * 100}%` }} />
            </div>
            <span className="w-8 text-right font-mono tabular-nums text-foreground">{i.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
/** Super-user only: tune the authoring-forensics detector and review its hit rate. */
function ForensicsControls({ token }: { token: string }) {
  const qc = useQueryClient();
  const [draft, setDraft] = useState<ForensicsSensitivity | null>(null);

  const config = useQuery({
    queryKey: ["platform-config", token],
    enabled: !!token,
    queryFn: () => fnGetPlatformConfig({ data: { token } }),
  });
  const accuracy = useQuery({
    queryKey: ["forensics-accuracy", token],
    enabled: !!token,
    queryFn: () => fnForensicsAccuracy({ data: { token, days: 90 } }),
  });

  useEffect(() => {
    if (config.data && !draft) {
      setDraft({ ...DEFAULT_FORENSICS_SENSITIVITY, ...(config.data.forensics_sensitivity ?? {}) });
    }
  }, [config.data, draft]);

  const save = useMutation({
    mutationFn: () =>
      fnSavePlatformConfig({
        data: {
          token,
          scoring_weights: config.data!.scoring_weights,
          cheat_thresholds: config.data!.cheat_thresholds,
          default_passing_bar: config.data!.default_passing_bar,
          forensics_sensitivity: draft!,
        },
      }),
    onSuccess: () => {
      toast.success("Forensics sensitivity saved. It applies to every new assessment.");
      qc.invalidateQueries({ queryKey: ["platform-config"] });
    },
    onError: () => toast.error("Couldn't save the forensics thresholds"),
  });

  const acc = accuracy.data;
  const saved = config.data ? { ...DEFAULT_FORENSICS_SENSITIVITY, ...(config.data.forensics_sensitivity ?? {}) } : null;
  const dirty = !!draft && !!saved && JSON.stringify(draft) !== JSON.stringify(saved);

  return (
    <section className="mt-6 grid gap-6 lg:grid-cols-2">
      <div className="panel p-4 sm:p-6">
        <div className="flex items-center gap-2">
          <Sliders className="size-4 text-primary" aria-hidden="true" />
          <h3 className="text-base font-semibold text-foreground">Forensics sensitivity</h3>
        </div>
        <p className="mt-1 text-xs text-muted-foreground">
          Controls how aggressively the engine flags second-device answers: idle-then-dump, metronomic
          transcription, off-screen typing and injected text. Lower thresholds catch more, but raise false
          positives.
        </p>
        <div className="mt-5 space-y-4">
          {draft &&
            SENSITIVITY_FIELDS.map((f) => (
              <div key={f.key}>
                <div className="flex items-center justify-between gap-3 text-xs">
                  <label htmlFor={`forensics-${f.key}`} className="text-muted-foreground">{f.label}</label>
                  <span className="font-mono tabular-nums text-foreground">
                    {draft[f.key]} <span className="text-muted-foreground">{f.hint}</span>
                  </span>
                </div>
                <input
                  id={`forensics-${f.key}`}
                  type="range"
                  min={f.min}
                  max={f.max}
                  step={f.step}
                  value={draft[f.key]}
                  onChange={(e) => setDraft({ ...draft, [f.key]: Number(e.target.value) })}
                  className="mt-2 w-full accent-[hsl(var(--primary))]"
                />
              </div>
            ))}
          {!draft && config.error && <ErrorState title="Couldn't load the current thresholds" error={config.error} onRetry={() => void config.refetch()} className="py-6" />}
          {!draft && !config.error && <p className="text-xs text-muted-foreground" role="status">Loading current thresholds…</p>}
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <Button write disabled={!draft || !dirty} loading={save.isPending} onClick={() => save.mutate()}>
            Save thresholds
          </Button>
          <Button type="button" variant="outline" disabled={!draft} onClick={() => setDraft({ ...DEFAULT_FORENSICS_SENSITIVITY })}>
            Reset to defaults
          </Button>
          {dirty && <span className="text-xs text-muted-foreground" role="status">Unsaved changes</span>}
        </div>
      </div>

      <div className="panel p-4 sm:p-6">
        <div className="flex items-center gap-2">
          <ShieldAlert className="size-4 text-primary" aria-hidden="true" />
          <h3 className="text-base font-semibold text-foreground">Detector accuracy, last {acc?.window_days ?? 90} days</h3>
        </div>
        <p className="mt-1 text-xs text-muted-foreground">
          Flagged candidates the client later rejected or dropped count as true positives; flagged candidates
          the client cleared count as false positives. Log client outcomes on reports to sharpen this.
        </p>
        {accuracy.error && <ErrorState title="Couldn't load detector accuracy" error={accuracy.error} onRetry={() => void accuracy.refetch()} className="py-6" />}
        <div className="mt-5 grid grid-cols-2 gap-3 text-center sm:grid-cols-4">
          <Metric label="Assessments" value={acc?.assessments ?? 0} />
          <Metric label="Flagged" value={acc?.flagged ?? 0} />
          <Metric label="True positive" value={`${acc?.tp_rate ?? 0}%`} />
          <Metric label="False positive" value={`${acc?.fp_rate ?? 0}%`} />
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          {acc?.true_positives ?? 0} confirmed · {acc?.false_positives ?? 0} disputed ·{" "}
          {acc?.unlabelled ?? 0} awaiting client outcome · {acc?.missed_after_clean ?? 0} rejected despite a
          clean session
        </p>
        <div className="mt-5 space-y-2">
          {(acc?.signals ?? []).map((s) => (
            <div key={s.key} className="rounded-lg border border-border bg-secondary/25 p-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-foreground">{s.short}</span>
                <span className="font-mono text-muted-foreground">
                  {s.flagged} flagged · {s.labelled} labelled
                </span>
              </div>
              <div className="mt-2 flex h-1.5 overflow-hidden rounded-full bg-secondary">
                <div className="h-full bg-chart-4" style={{ width: `${s.tp_rate}%` }} />
                <div className="h-full bg-primary" style={{ width: `${s.fp_rate}%` }} />
              </div>
              <div className="mt-1 flex justify-between text-[11px] text-muted-foreground">
                <span>{s.tp_rate}% true positive</span>
                <span>{s.fp_rate}% false positive</span>
              </div>
            </div>
          ))}
          {!(acc?.signals ?? []).length && (
            <p className="text-xs text-muted-foreground">
              No flagged assessments in this window yet. Flags appear here once candidates are reviewed.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

function Metric({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-xl border border-border bg-secondary/30 p-3">
      <p className="font-display text-2xl font-semibold tabular-nums text-primary">{value}</p>
      <p className="mt-1 text-xs text-muted-foreground">{label}</p>
    </div>
  );
}

export default AdminConsole;
