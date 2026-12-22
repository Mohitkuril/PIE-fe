import { Users, ChevronLeft, ChevronRight } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { adminApi } from "@pie/api-client";
import HiringClassificationBadge from "@pie/ui/charts/HiringClassificationBadge";
import { Badge, Button, EmptyState, ErrorState, initials, Page, PageHeader, rangeText, SearchInput, TableSkeleton, Tabs, TabsContent, TabsList, TabsTrigger, useDebouncedValue } from "@pie/ui";
import type { AnalysisRecord } from "@pie/api-client";
import { hasFeature, useAuth } from "@pie/auth";
import CandidatePool from "./CandidatePool";

/** PIE screening history: every CV analysis (the original Candidates table). */
export function ScreeningHistoryTab() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const pathPrefix = pathname.startsWith("/admin") ? "/admin" : "/user";

  const [page, setPage] = useState(1);
  const [pageSize] = useState(20);
  const [search, setSearch] = useState("");

  const debouncedSearch = useDebouncedValue(search.trim());
  const querySearch = debouncedSearch || undefined;

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["admin-analyses", page, pageSize, querySearch],
    queryFn: () => adminApi.getAnalyses(page, pageSize, querySearch),
  });

  const analysesResponse = data?.data || data || {};
  const analysesList = analysesResponse.items || analysesResponse.results || analysesResponse.analyses || [];
  const count = analysesResponse.total ?? analysesResponse.count ?? analysesList.length ?? 0;
  const totalPages = Math.ceil(count / pageSize) || 1;

  const list = Array.isArray(analysesList) ? analysesList : [];

  return (
    <div className="@container">

      <div className="mb-4">
        <SearchInput
          className="sm:max-w-none"
          label="Search screening history"
          placeholder="Search by name, email or job…"
          value={search}
          onChange={(v) => { setSearch(v); setPage(1); }}
        />
      </div>

      <div className="overflow-x-auto rounded-card border border-border bg-card shadow-card">
        <table className="data-table @max-3xl:block @max-3xl:[&_tbody]:block @max-3xl:[&_tr:has(td[colspan])]:block @max-3xl:[&_td]:block">
          <thead className="@max-3xl:sr-only">
            <tr>
              <th>Candidate</th>
              <th>Role</th>
              <th className="text-right">Score</th>
              <th>Decision</th>
              <th className="text-right">Success %</th>
              <th className="text-right">Authenticity</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan={6}><TableSkeleton rows={6} columns={6} /></td>
              </tr>
            ) : isError ? (
              <tr>
                <td colSpan={6}><ErrorState title="Couldn't load candidates" error={error} onRetry={() => refetch()} /></td>
              </tr>
            ) : list.length === 0 ? (
              <tr>
                <td colSpan={6}>
                  <EmptyState icon={Users} title="No candidates found." description={search ? "Try a different search." : "Screened candidates will appear here after an analysis."} />
                </td>
              </tr>
            ) : (
              list.map((c: AnalysisRecord) => {
                const status = c.status || "SUCCESS";
                const isFailed = status === "FAILED";
                const isPending = status === "PENDING" || status === "PROCESSING";

                let name = c.candidate_name || c.candidate;
                if (!name && c.resume_file_name) {
                  const base = c.resume_file_name.split("_")[0];
                  name = base.replace(/\.(pdf|docx|doc|txt)$/i, "");
                }
                if (!name) name = "N/A";

                const email = c.candidate_email || c.email || "";
                const jd = c.job_title || c.jd || "N/A";
                const overallScore = c.score ?? c.overall_score ?? c.overallScore ?? 0;
                
                let rawJsonObj = c.raw_json;
                if (typeof rawJsonObj === "string") {
                  try {
                    rawJsonObj = JSON.parse(rawJsonObj);
                  } catch (e) {
                    console.error("Failed to parse raw_json string", e);
                    rawJsonObj = {};
                  }
                }
                if (!rawJsonObj) rawJsonObj = {};

                const optData = c.optional_data || {};
                const overviewObj = {
                  ...(optData.overview || {}),
                  ...(rawJsonObj?.Overview || {}),
                  ...(rawJsonObj?.overview || {}),
                };
                const authObj = {
                  ...(optData.authenticity_engine || {}),
                  ...(optData.authenticityEngine || {}),
                  ...(rawJsonObj?.["Authenticity Engine"] || {}),
                  ...(rawJsonObj?.authenticityEngine || {}),
                  ...(rawJsonObj?.authenticity_engine || {}),
                };

                const successProbability = c.success_probability 
                  ?? c.success_pct
                  ?? overviewObj.predictive_metrics?.success_probability 
                  ?? c.hiringDecision?.successProbability;

                const authenticityScore = c.authenticity_score 
                  ?? authObj.truthfulness_score 
                  ?? overviewObj.engine_scores?.authenticity_score 
                  ?? c.authenticity?.truthfulness 
                  ?? c.truthfulness;

                const id = c.id || c.analysis_id || c.resume_id;

                let statusBadge = null;
                if (isFailed) {
                  statusBadge = (
                    <Badge variant="destructive">Failed</Badge>
                  );
                } else if (isPending) {
                  statusBadge = (
                    <Badge variant="warning">Processing</Badge>
                  );
                } else {
                  const rawDecision = c.decision 
                    || rawJsonObj?.global_context?.overall_recommendation_label 
                    || c.hiringDecision?.classification 
                    || "N/A";
                  statusBadge = <HiringClassificationBadge classification={rawDecision} />;
                }

                const displayScore = isFailed || isPending ? "-" : `${overallScore}`;
                const displaySuccess = isFailed || isPending 
                  ? "-" 
                  : (successProbability !== undefined && successProbability !== null) 
                    ? `${successProbability}%` 
                    : "N/A";
                const displayAuth = isFailed || isPending 
                  ? "-" 
                  : (authenticityScore !== undefined && authenticityScore !== null) 
                    ? `${authenticityScore}%` 
                    : "N/A";

                return (
                  <tr
                    key={id}
                    onClick={() => {
                      if (!isFailed && !isPending) {
                        const jdId = c.job_description_id || c.job_description?.id;
                        navigate(`${pathPrefix}/report/${id}${jdId ? '/' + jdId : ''}`);
                      }
                    }}
                    onKeyDown={(e) => {
                      if ((e.key === "Enter" || e.key === " ") && !isFailed && !isPending) {
                        e.preventDefault();
                        const jdId = c.job_description_id || c.job_description?.id;
                        navigate(`${pathPrefix}/report/${id}${jdId ? '/' + jdId : ''}`);
                      }
                    }}
                    tabIndex={isFailed || isPending ? undefined : 0}
                    aria-disabled={isFailed || isPending || undefined}
                    className={`focus-visible:bg-secondary/60 [overflow-wrap:anywhere] @max-3xl:grid @max-3xl:grid-cols-3 @max-3xl:gap-3 @max-3xl:border-b @max-3xl:border-border @max-3xl:p-4 @max-3xl:last:border-0 @max-3xl:[&>td]:border-0 @max-3xl:[&>td]:p-0 ${
                      isFailed || isPending ? "cursor-not-allowed opacity-75" : "cursor-pointer"
                    }`}
                  >
                    <td className="col-span-full">
                      <div className="flex items-center gap-3">
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-ink font-mono text-xs font-semibold text-ink-foreground" aria-hidden="true">
                          {initials(name)}
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-foreground">{name}</p>
                          {email ? (
                            <p className="text-xs text-muted-foreground">{email}</p>
                          ) : (
                            c.resume_file_name && <p className="text-xs text-muted-foreground">{c.resume_file_name}</p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="col-span-full text-sm text-muted-foreground @max-3xl:-mt-2 @max-3xl:ml-12">{jd}</td>
                    <td className="text-right @max-3xl:text-left">
                      <span aria-hidden="true" className="mb-1 block text-xs text-muted-foreground @3xl:hidden">Score</span>
                      {isFailed || isPending ? (
                        <span className="text-sm text-muted-foreground">-</span>
                      ) : (
                        <span className={`font-mono text-sm font-semibold ${
                          overallScore >= 80 ? "text-success" : overallScore >= 65 ? "text-foreground" : "text-destructive-text"
                        }`}>{displayScore}</span>
                      )}
                    </td>
                    <td className="col-span-full @max-3xl:row-start-3">
                      {statusBadge}
                    </td>
                    <td className="text-right @max-3xl:text-left">
                      <span aria-hidden="true" className="mb-1 block text-xs text-muted-foreground @3xl:hidden">Success</span>
                      {isFailed || isPending ? (
                        <span className="text-sm text-muted-foreground">-</span>
                      ) : (
                        <span className={`font-mono text-sm font-semibold ${
                          successProbability === undefined || successProbability === null
                            ? "text-muted-foreground font-normal"
                            : "text-foreground"
                        }`}>{displaySuccess}</span>
                      )}
                    </td>
                    <td className="text-right @max-3xl:text-left">
                      <span aria-hidden="true" className="mb-1 block text-xs text-muted-foreground @3xl:hidden">Authenticity</span>
                      {isFailed || isPending ? (
                        <span className="text-sm text-muted-foreground">-</span>
                      ) : (
                        <span className={`font-mono text-sm font-semibold ${
                          authenticityScore === undefined || authenticityScore === null
                            ? "text-muted-foreground font-normal"
                            : authenticityScore >= 80 
                              ? "text-success" 
                              : authenticityScore >= 60 
                                ? "text-warning" 
                                : "text-destructive-text"
                        }`}>{displayAuth}</span>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {!isLoading && !isError && count > 0 && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs text-muted-foreground" aria-live="polite">{rangeText(page, pageSize, count, "analyses")}</p>
          {totalPages > 1 && <div className="flex items-center gap-2">
            <Button aria-label="Previous page"
              variant="outline"
              size="sm"
              onClick={() => setPage(p => Math.max(p - 1, 1))}
              disabled={page === 1}
              className="h-8 w-8 p-0"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="text-xs text-muted-foreground px-2">
              Page {page} of {totalPages}
            </span>
            <Button aria-label="Next page"
              variant="outline"
              size="sm"
              onClick={() => setPage(p => Math.min(p + 1, totalPages))}
              disabled={page === totalPages}
              className="h-8 w-8 p-0"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>}
        </div>
      )}
    </div>
  );
}

/** Unified Candidates: the common candidate pool (default) + PIE screening history. */
export default function CandidatesPage() {
  const { user } = useAuth();
  const canPie = hasFeature(user, "PIE");
  const [tab, setTab] = useState("pool");
  return (
    <Page>
      <PageHeader eyebrow="Talent" title="Candidates" description="One pool for PIE screening and PIE Hire. Add a candidate once and use them everywhere." />
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList aria-label="Candidate views" className="mb-4 max-w-full justify-start overflow-x-auto [&>button]:px-3 sm:[&>button]:px-4">
          <TabsTrigger value="pool" data-testid="tab-pool">Candidate Pool</TabsTrigger>
          {canPie && <TabsTrigger value="history" data-testid="tab-history">Screening History</TabsTrigger>}
        </TabsList>
        <TabsContent value="pool">
          <CandidatePool />
        </TabsContent>
        {canPie && (
          <TabsContent value="history">
            <ScreeningHistoryTab />
          </TabsContent>
        )}
      </Tabs>
    </Page>
  );
}
