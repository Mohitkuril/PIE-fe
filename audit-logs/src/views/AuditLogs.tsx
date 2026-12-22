import { Fragment, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ChevronDown, ChevronLeft, ChevronRight, ClipboardList, Search, X } from "lucide-react";
import { superAdminApi } from "@pie/api-client";
import { detailsText, formatAuditTime, shortAction } from "./audit-logs";
import { Badge, Button, cn, EmptyState, ErrorState, Input, Label, Page, PageHeader, SectionCard, SEGMENT_LIST, segmentClass, Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableSkeleton } from "@pie/ui";

const PAGE_SIZE = 20;
const SELECT = "flex h-10 w-full min-w-0 rounded-md border border-input bg-card px-3 text-sm";
const RESULTS = [{ value: "all", label: "All" }, { value: "true", label: "Succeeded" }, { value: "false", label: "Failed" }] as const;
/** Quick date ranges; the API filters by UTC calendar dates, inclusive. */
const RANGES = [{ days: 0, label: "Today" }, { days: 6, label: "7 days" }, { days: 29, label: "30 days" }];
const utcDate = (daysAgo: number) => new Date(Date.now() - daysAgo * 86_400_000).toISOString().slice(0, 10);
const ACTION_OPTIONS = [
  { value: "", label: "All actions" },
  { value: "auth.", label: "Sign-in events" },
  { value: "auth.login.success", label: "Login success" },
  { value: "auth.login.failed", label: "Login failed" },
  { value: "auth.logout", label: "Logout" },
  { value: "auth.profile.update", label: "Profile update" },
  { value: "auth.refresh.reuse_detected", label: "Refresh-token reuse" },
  { value: "super_admin.", label: "Super Admin actions" },
  { value: "super_admin.features.assign", label: "Feature assignment" },
  { value: "super_admin.credits.grant", label: "Credit grant" },
  { value: "super_admin.credits.allowance", label: "Credit allowance" },
  { value: "super_admin.plan.assign", label: "Plan assignment" },
  { value: "admin.plan.request", label: "Plan requests (from Admins)" },
  { value: "super_admin.company.block", label: "Company blocked" },
  { value: "super_admin.company.unblock", label: "Company unblocked" },
];

export default function AuditLogsPage() {
  const [page, setPage] = useState(1);
  const [action, setAction] = useState("");
  const [actor, setActor] = useState("");
  const [appliedActor, setAppliedActor] = useState("");
  const [since, setSince] = useState("");
  const [until, setUntil] = useState("");
  const [success, setSuccess] = useState<"all" | "true" | "false">("all");
  const [openRow, setOpenRow] = useState<number | null>(null);

  const query = useQuery({
    queryKey: ["super-admin-audit-logs", page, action, appliedActor, since, until, success],
    queryFn: () =>
      superAdminApi.getAuditLogs({
        page,
        page_size: PAGE_SIZE,
        action: action || undefined,
        actor_email: appliedActor || undefined,
        since: since || undefined,
        until: until || undefined,
        success: success === "all" ? undefined : success === "true",
      }),
  });

  const data = query.data;
  const total = data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const rows = data?.items ?? [];

  const applyActor = () => {
    setPage(1);
    setAppliedActor(actor.trim().toLowerCase());
  };

  const setRange = (from: string, to: string) => {
    setSince(from);
    setUntil(to);
    setPage(1);
  };
  const filtered = Boolean(action || appliedActor || actor || since || until || success !== "all");

  const resetFilters = () => {
    setAction("");
    setActor("");
    setAppliedActor("");
    setSince("");
    setUntil("");
    setSuccess("all");
    setPage(1);
  };

  return (
    <Page>
      <PageHeader
        eyebrow="Super Admin"
        title="Audit logs"
        description="Sign-in events, Super Admin actions and Admin plan requests, newest first. Times are shown in India Standard Time."
      />

      <SectionCard
        title="Filters"
        description="Action, actor email, result and date range (UTC calendar dates, inclusive)."
        actions={filtered && (
          <Button type="button" size="sm" variant="outline" onClick={resetFilters} className="gap-1.5">
            <X className="h-3.5 w-3.5" aria-hidden="true" /> Reset
          </Button>
        )}
      >
        <div className="grid grid-cols-1 gap-4 px-(--panel-gutter) py-5 md:grid-cols-2 xl:grid-cols-4">
          <div className="grid min-w-0 content-start gap-2">
            <Label htmlFor="audit-action">Action</Label>
            <select id="audit-action" className={SELECT} value={action} onChange={(e) => { setAction(e.target.value); setPage(1); }}>
              {ACTION_OPTIONS.map((opt) => (
                <option key={opt.value || "all"} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>
          <div className="grid min-w-0 content-start gap-2 xl:col-span-2">
            <Label htmlFor="audit-actor">Actor email</Label>
            <div className="flex flex-wrap gap-2">
              <div className="relative min-w-0 flex-[1_1_13rem]">
                <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                <Input
                  id="audit-actor"
                  className="pl-9"
                  value={actor}
                  placeholder="name@company.com"
                  onChange={(e) => setActor(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") applyActor(); }}
                />
              </div>
              <Button type="button" variant="outline" className="grow" onClick={applyActor}>Apply actor filter</Button>
            </div>
          </div>
          <div className="grid min-w-0 content-start gap-2">
            <span className="text-sm leading-none font-medium" id="audit-result-label">Result</span>
            <div className={cn(SEGMENT_LIST, "flex w-full [&>button]:h-8 [&>button]:grow [&>button]:px-2 [&>button]:text-xs")} role="group" aria-labelledby="audit-result-label">
              {RESULTS.map((r) => (
                <button key={r.value} type="button" aria-pressed={success === r.value} className={segmentClass(success === r.value)}
                  onClick={() => { setSuccess(r.value); setPage(1); }}>
                  {r.label}
                </button>
              ))}
            </div>
          </div>
          <div className="grid min-w-0 content-start gap-2">
            <Label htmlFor="audit-since">From date</Label>
            <Input id="audit-since" type="date" value={since} onChange={(e) => { setSince(e.target.value); setPage(1); }} />
          </div>
          <div className="grid min-w-0 content-start gap-2">
            <Label htmlFor="audit-until">To date</Label>
            <Input id="audit-until" type="date" value={until} onChange={(e) => { setUntil(e.target.value); setPage(1); }} />
          </div>
          <div className="grid min-w-0 content-start gap-2 xl:col-span-2">
            <span className="text-sm leading-none font-medium" id="audit-range-label">Quick range</span>
            <div className={cn(SEGMENT_LIST, "flex w-full [&>button]:h-8 [&>button]:grow [&>button]:px-2 [&>button]:text-xs")} role="group" aria-labelledby="audit-range-label">
              <button type="button" aria-pressed={!since && !until} className={segmentClass(!since && !until)} onClick={() => setRange("", "")}>Any time</button>
              {RANGES.map((r) => {
                const on = since === utcDate(r.days) && until === utcDate(0);
                return (
                  <button key={r.label} type="button" aria-pressed={on} className={segmentClass(on)} onClick={() => setRange(utcDate(r.days), utcDate(0))}>
                    {r.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </SectionCard>

      <SectionCard
        title="Events"
        actions={<span className="label-mono text-muted-foreground" aria-live="polite">{total} total</span>}
      >
        {query.isLoading ? (
          <TableSkeleton rows={8} columns={5} />
        ) : query.isError ? (
          <ErrorState title="Couldn't load audit logs" error={query.error} onRetry={() => query.refetch()} />
        ) : rows.length === 0 ? (
          <EmptyState icon={ClipboardList} title="No audit events match these filters." action={filtered ? <Button size="sm" variant="outline" onClick={resetFilters}>Reset filters</Button> : undefined} />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>When (IST)</TableHead>
                <TableHead>Action</TableHead>
                <TableHead>Actor</TableHead>
                <TableHead>Target</TableHead>
                <TableHead>Result</TableHead>
                <TableHead>Details</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row) => {
                const details = detailsText(row.details);
                const open = openRow === row.id;
                return (
                  <Fragment key={row.id}>
                    <TableRow>
                      <TableCell className="whitespace-nowrap font-mono text-xs">{formatAuditTime(row.created_at)}</TableCell>
                      <TableCell>
                        <div className="text-sm font-medium">{shortAction(row.action)}</div>
                        <div className="font-mono text-[11px] text-muted-foreground">{row.action}</div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">{row.actor_email || "—"}</div>
                        <div className="text-[11px] text-muted-foreground">{row.actor_type || ""}</div>
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-sm">
                        {row.target_type ? `${row.target_type} #${row.target_id ?? ""}`.trim() : "—"}
                        {row.company_id != null && row.target_type !== "company" && (
                          <div className="text-[11px] text-muted-foreground">company {row.company_id}</div>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge variant={row.success ? "outline" : "destructive"}>{row.success ? "ok" : "failed"}</Badge>
                      </TableCell>
                      <TableCell className="max-w-xs text-xs text-muted-foreground">
                        {details ? (
                          <button type="button" aria-expanded={open} onClick={() => setOpenRow(open ? null : row.id)}
                            className="flex w-full cursor-pointer items-center gap-1.5 text-left hover:text-foreground">
                            <span className="truncate font-mono">{details}</span>
                            <ChevronDown className={cn("h-3.5 w-3.5 shrink-0 transition-transform", open && "rotate-180")} aria-hidden="true" />
                          </button>
                        ) : "—"}
                      </TableCell>
                    </TableRow>
                    {open && (
                      <TableRow className="bg-secondary/40 hover:bg-secondary/40">
                        <TableCell colSpan={6}>
                          <pre className="max-h-64 overflow-auto whitespace-pre-wrap break-all font-mono text-xs text-foreground">{JSON.stringify(row.details, null, 2)}</pre>
                        </TableCell>
                      </TableRow>
                    )}
                  </Fragment>
                );
              })}
            </TableBody>
          </Table>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-(--panel-gutter) py-4 text-sm text-muted-foreground">
          <span>
            Showing <span className="font-medium text-foreground">{rows.length}</span> of{" "}
            <span className="font-medium text-foreground">{total}</span> events
          </span>
          <div className="flex items-center gap-2">
            <Button type="button" variant="outline" size="sm" disabled={page === 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>
              <ChevronLeft className="h-4 w-4" /> Previous
            </Button>
            <span className="font-mono text-xs">Page {page} of {totalPages}</span>
            <Button type="button" variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
              Next <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </SectionCard>
    </Page>
  );
}
