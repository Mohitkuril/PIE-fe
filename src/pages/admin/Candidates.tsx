import { Users, Search, Loader2, X, ChevronLeft, ChevronRight } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { adminApi } from "@/api/admin";
import HiringClassificationBadge from "@/components/charts/HiringClassificationBadge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function CandidatesPage() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const pathPrefix = pathname.startsWith("/admin") ? "/admin" : "/user";

  const [page, setPage] = useState(1);
  const [pageSize] = useState(20);
  const [search, setSearch] = useState("");

  const querySearch = search || undefined;

  const { data, isLoading, isError } = useQuery({
    queryKey: ["admin-analyses", page, pageSize, querySearch],
    queryFn: () => adminApi.getAnalyses(page, pageSize, querySearch),
  });

  const analysesResponse = data?.data || data || {};
  const analysesList = analysesResponse.items || analysesResponse.results || analysesResponse.analyses || [];
  const count = analysesResponse.total ?? analysesResponse.count ?? analysesList.length ?? 0;
  const totalPages = Math.ceil(count / pageSize) || 1;

  const list = Array.isArray(analysesList) ? analysesList : [];

  return (
    <div className="p-8 animate-fade-in">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground">Candidates</h1>
        <p className="text-muted-foreground mt-1">All analyzed candidates with hiring intelligence</p>
      </div>

      <div className="mb-6 bg-card p-1 rounded-lg border border-border/60 shadow-sm flex flex-col sm:flex-row items-center gap-2">
        <div className="flex-1 flex items-center w-full min-h-[44px]">
          <Search className="h-4 w-4 text-muted-foreground ml-3" />
          <Input 
            placeholder="Search candidates by name, email or job..." 
            value={search} 
            onChange={e => {
              setSearch(e.target.value);
              setPage(1);
            }} 
            className="border-0 shadow-none focus-visible:ring-0 bg-transparent flex-1" 
          />
          {search && (
            <Button variant="ghost" size="icon" onClick={() => { setSearch(""); setPage(1); }} className="h-8 w-8 text-muted-foreground hover:text-foreground mr-1">
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>

      <div className="rounded-xl bg-card border border-border overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left px-6 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wider">Candidate</th>
              <th className="text-left px-6 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wider">Role</th>
              <th className="text-left px-6 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wider">Score</th>
              <th className="text-left px-6 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wider">Decision</th>
              <th className="text-left px-6 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wider">Success %</th>
              <th className="text-left px-6 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wider">Authenticity</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan={6} className="px-6 py-8 text-center text-muted-foreground">
                  <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2 text-primary" />
                  Loading candidates...
                </td>
              </tr>
            ) : isError ? (
              <tr>
                <td colSpan={6} className="px-6 py-8 text-center text-destructive">
                  Failed to load candidates. Please try again.
                </td>
              </tr>
            ) : list.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-8 text-center text-muted-foreground">
                  No candidates found.
                </td>
              </tr>
            ) : (
              list.map((c: any) => {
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
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-destructive/30 bg-destructive/15 px-3 py-1 text-xs font-bold text-destructive">
                      FAILED
                    </span>
                  );
                } else if (isPending) {
                  statusBadge = (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-yellow-500/30 bg-yellow-500/15 px-3 py-1 text-xs font-bold text-yellow-600 dark:text-yellow-500">
                      PROCESSING
                    </span>
                  );
                } else {
                  const rawDecision = c.decision 
                    || rawJsonObj?.global_context?.overall_recommendation_label 
                    || c.hiringDecision?.classification 
                    || "Hire";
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
                    className={`border-b border-border last:border-0 hover:bg-secondary/50 transition-colors ${
                      isFailed || isPending ? "cursor-not-allowed opacity-75" : "cursor-pointer"
                    }`}
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-full bg-secondary flex items-center justify-center">
                          <Users className="h-4 w-4 text-primary" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-foreground">{name}</p>
                          {email ? (
                            <p className="text-xs text-muted-foreground">{email}</p>
                          ) : (
                            c.resume_file_name && <p className="text-xs text-muted-foreground">{c.resume_file_name}</p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">{jd}</td>
                    <td className="px-6 py-4">
                      {isFailed || isPending ? (
                        <span className="text-sm text-muted-foreground">-</span>
                      ) : (
                        <span className={`text-sm font-bold ${
                          overallScore >= 80 ? "text-success" : overallScore >= 65 ? "text-primary" : "text-destructive"
                        }`}>{displayScore}</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      {statusBadge}
                    </td>
                    <td className="px-6 py-4">
                      {isFailed || isPending ? (
                        <span className="text-sm text-muted-foreground">-</span>
                      ) : (
                        <span className={`text-sm font-bold ${
                          successProbability === undefined || successProbability === null
                            ? "text-muted-foreground font-normal"
                            : "text-foreground"
                        }`}>{displaySuccess}</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      {isFailed || isPending ? (
                        <span className="text-sm text-muted-foreground">-</span>
                      ) : (
                        <span className={`text-sm font-bold ${
                          authenticityScore === undefined || authenticityScore === null
                            ? "text-muted-foreground font-normal"
                            : authenticityScore >= 80 
                              ? "text-success" 
                              : authenticityScore >= 60 
                                ? "text-warning" 
                                : "text-destructive"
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
      {!isLoading && !isError && totalPages > 1 && (
        <div className="flex items-center justify-between mt-6">
          <p className="text-xs text-muted-foreground">
            Showing <span className="font-semibold text-foreground">{((page - 1) * pageSize) + 1}</span> to{" "}
            <span className="font-semibold text-foreground">{Math.min(page * pageSize, count)}</span> of{" "}
            <span className="font-semibold text-foreground">{count}</span> candidates
          </p>
          <div className="flex items-center gap-2">
            <Button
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
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage(p => Math.min(p + 1, totalPages))}
              disabled={page === totalPages}
              className="h-8 w-8 p-0"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
