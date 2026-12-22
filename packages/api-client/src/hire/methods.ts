/* eslint-disable @typescript-eslint/no-explicit-any -- adapter is intentionally wide for ported Hire screens */
/**
 * PIE Hire operations. Every `fn*` method POSTs to pie-backend
 * `POST ${VITE_API_BASE_URL}/hire/rpc/{fnName}` with the same payload the screens already send.
 */
import { api } from "../auth";
import { wrapFn, type FnInput } from "./call";
import { hireRpc } from "./client";

export const fnApplicationAssessmentInvite = wrapFn(async (d?: any) => hireRpc("fnApplicationAssessmentInvite", d ?? {}));
export const fnApplicationDetail = wrapFn(async (d?: any) => hireRpc("fnApplicationDetail", d ?? {}));
export const fnApplicationHandover = wrapFn(async (d?: any) => hireRpc("fnApplicationHandover", d ?? {}));
export const fnApplicationReport = wrapFn(async (d?: any) => hireRpc("fnApplicationReport", d ?? {}));
export const fnApplicationRound = wrapFn(async (d?: any) => hireRpc("fnApplicationRound", d ?? {}));
export const fnApplicationSchedule = wrapFn(async (d?: any) => hireRpc("fnApplicationSchedule", d ?? {}));
export const fnApplications = wrapFn(async (d?: any) => hireRpc("fnApplications", d ?? {}));
export const fnApplyToRole = wrapFn(async (d?: any) => hireRpc("fnApplyToRole", d ?? {}));
export const fnAtsDashboard = wrapFn(async (d?: any) => hireRpc("fnAtsDashboard", d ?? {}));
export const fnBhApplications = wrapFn(async (d?: any) => hireRpc("fnBhApplications", d ?? {}));
export const fnBhApprove = wrapFn(async (d?: any) => hireRpc("fnBhApprove", d ?? {}));
export const fnBhAudit = wrapFn(async (d?: any) => hireRpc("fnBhAudit", d ?? {}));
export const fnBhCandidate = wrapFn(async (d?: any) => hireRpc("fnBhCandidate", d ?? {}));
export const fnBhCandidateLink = wrapFn(async (d?: any) => hireRpc("fnBhCandidateLink", d ?? {}));
export const fnBhCandidateResponse = wrapFn(async (d?: any) => hireRpc("fnBhCandidateResponse", d ?? {}));
export const fnBhCommercial = wrapFn(async (d?: any) => hireRpc("fnBhCommercial", d ?? {}));
export const fnBhConsent = wrapFn(async (d?: any) => hireRpc("fnBhConsent", d ?? {}));
export const fnBhCreateApi = wrapFn(async (d?: any) => hireRpc("fnBhCreateApi", d ?? {}));
export const fnBhEvidence = wrapFn(async (d?: any) => hireRpc("fnBhEvidence", d ?? {}));
export const fnBhFollowup = wrapFn(async (d?: any) => hireRpc("fnBhFollowup", d ?? {}));
export const fnBhGenerate = wrapFn(async (d?: any) => hireRpc("fnBhGenerate", d ?? {}));
export const fnBhIndex = wrapFn(async (d?: any) => hireRpc("fnBhIndex", d ?? {}));
export const fnBhIntegrations = wrapFn(async (d?: any) => hireRpc("fnBhIntegrations", d ?? {}));
export const fnBhList = wrapFn(async (d?: any) => hireRpc("fnBhList", d ?? {}));
export const fnBhRediscover = wrapFn(async (d?: any) => hireRpc("fnBhRediscover", d ?? {}));
export const fnBhResumeAi = wrapFn(async (d?: any) => hireRpc("fnBhResumeAi", d ?? {}));
export const fnBhRevokeApi = wrapFn(async (d?: any) => hireRpc("fnBhRevokeApi", d ?? {}));
export const fnBhSave = wrapFn(async (d?: any) => hireRpc("fnBhSave", d ?? {}));
export const fnBhSaveSettings = wrapFn(async (d?: any) => hireRpc("fnBhSaveSettings", d ?? {}));
export const fnBhScoreTalent = wrapFn(async (d?: any) => hireRpc("fnBhScoreTalent", d ?? {}));
export const fnBhSettings = wrapFn(async (d?: any) => hireRpc("fnBhSettings", d ?? {}));
export const fnBhWebhook = wrapFn(async (d?: any) => hireRpc("fnBhWebhook", d ?? {}));
export const fnBulkImport = wrapFn(async (d?: any) => hireRpc("fnBulkImport", d ?? {}));
export const fnC2hAccess = wrapFn(async (d?: any) => hireRpc("fnC2hAccess", d ?? {}));
export const fnC2hAddChecklist = wrapFn(async (d?: any) => hireRpc("fnC2hAddChecklist", d ?? {}));
export const fnC2hAddTerms = wrapFn(async (d?: any) => hireRpc("fnC2hAddTerms", d ?? {}));
export const fnC2hAdjust = wrapFn(async (d?: any) => hireRpc("fnC2hAdjust", d ?? {}));
export const fnC2hAdvance = wrapFn(async (d?: any) => hireRpc("fnC2hAdvance", d ?? {}));
export const fnC2hAttendance = wrapFn(async (d?: any) => hireRpc("fnC2hAttendance", d ?? {}));
export const fnC2hAttendanceStatus = wrapFn(async (d?: any) => hireRpc("fnC2hAttendanceStatus", d ?? {}));
export const fnC2hBillingPreview = wrapFn(async (d?: any) => hireRpc("fnC2hBillingPreview", d ?? {}));
export const fnC2hCalculate = wrapFn(async (d?: any) => hireRpc("fnC2hCalculate", d ?? {}));
export const fnC2hConvert = wrapFn(async (d?: any) => hireRpc("fnC2hConvert", d ?? {}));
export const fnC2hCreateInvoice = wrapFn(async (d?: any) => hireRpc("fnC2hCreateInvoice", d ?? {}));
export const fnC2hDashboard = wrapFn(async (d?: any) => hireRpc("fnC2hDashboard", d ?? {}));
export const fnC2hInvoiceStatus = wrapFn(async (d?: any) => hireRpc("fnC2hInvoiceStatus", d ?? {}));
export const fnC2hInvoices = wrapFn(async (d?: any) => hireRpc("fnC2hInvoices", d ?? {}));
export const fnC2hMarkPaid = wrapFn(async (d?: any) => hireRpc("fnC2hMarkPaid", d ?? {}));
export const fnC2hMe = wrapFn(async (d?: any) => hireRpc("fnC2hMe", d ?? {}));
export const fnC2hProfit = wrapFn(async (d?: any) => hireRpc("fnC2hProfit", d ?? {}));
export const fnC2hReceipt = wrapFn(async (d?: any) => hireRpc("fnC2hReceipt", d ?? {}));
export const fnC2hRun = wrapFn(async (d?: any) => hireRpc("fnC2hRun", d ?? {}));
export const fnC2hRuns = wrapFn(async (d?: any) => hireRpc("fnC2hRuns", d ?? {}));
export const fnC2hSaveAttendance = wrapFn(async (d?: any) => hireRpc("fnC2hSaveAttendance", d ?? {}));
export const fnC2hSaveSensitive = wrapFn(async (d?: any) => hireRpc("fnC2hSaveSensitive", d ?? {}));
export const fnC2hSaveWorker = wrapFn(async (d?: any) => hireRpc("fnC2hSaveWorker", d ?? {}));
export const fnC2hSetAccess = wrapFn(async (d?: any) => hireRpc("fnC2hSetAccess", d ?? {}));
export const fnC2hSetChecklist = wrapFn(async (d?: any) => hireRpc("fnC2hSetChecklist", d ?? {}));
export const fnC2hWorker = wrapFn(async (d?: any) => hireRpc("fnC2hWorker", d ?? {}));
export const fnC2hWorkers = wrapFn(async (d?: any) => hireRpc("fnC2hWorkers", d ?? {}));
export const fnCheckCandidateAccess = wrapFn(async (d?: any) => hireRpc("fnCheckCandidateAccess", d ?? {}));
export const fnCheckCvDuplicates = wrapFn(async (d?: any) => hireRpc("fnCheckCvDuplicates", d ?? {}));
export const fnClientLogin = wrapFn(async (d?: any) => hireRpc("fnClientLogin", d ?? {}));
export const fnClientProfile = wrapFn(async (d?: any) => hireRpc("fnClientProfile", d ?? {}));
export const fnClientSubmit = wrapFn(async (d?: any) => hireRpc("fnClientSubmit", d ?? {}));
export const fnClientWorkspace = wrapFn(async (d?: any) => hireRpc("fnClientWorkspace", d ?? {}));
export const fnCompareReports = wrapFn(async (d?: any) => hireRpc("fnCompareReports", d ?? {}));
export const fnCreateClientAccount = wrapFn(async (d?: any) => hireRpc("fnCreateClientAccount", d ?? {}));
export const fnCreateInterview = wrapFn(async (d?: any) => hireRpc("fnCreateInterview", d ?? {}));
export const fnCreateJob = wrapFn(async (d?: any) => hireRpc("fnCreateJob", d ?? {}));
export const fnCreateOrganization = wrapFn(async (d?: any) => hireRpc("fnCreateOrganization", d ?? {}));
export const fnCreateRecruiter = wrapFn(async (d?: any) => hireRpc("fnCreateRecruiter", d ?? {}));
export const fnDeleteCandidate = wrapFn(async (d?: any) => hireRpc("fnDeleteCandidate", d ?? {}));
export const fnDeleteClient = wrapFn(async (d?: any) => hireRpc("fnDeleteClient", d ?? {}));
export const fnDeleteJob = wrapFn(async (d?: any) => hireRpc("fnDeleteJob", d ?? {}));
export const fnDeleteRole = wrapFn(async (d?: any) => hireRpc("fnDeleteRole", d ?? {}));
export const fnFinalizeAttempt = wrapFn(async (d?: any) => hireRpc("fnFinalizeAttempt", d ?? {}));
export const fnForensicsAccuracy = wrapFn(async (d?: any) => hireRpc("fnForensicsAccuracy", d ?? {}));
export const fnGenerateInterviewFromJob = wrapFn(async (d?: any) => hireRpc("fnGenerateInterviewFromJob", d ?? {}));
export const fnGetCandidate = wrapFn(async (d?: any) => hireRpc("fnGetCandidate", d ?? {}));
export const fnGetCandidateBrief = wrapFn(async (d?: any) => hireRpc("fnGetCandidateBrief", d ?? {}));
export const fnGetInterviewByLink = wrapFn(async (d?: any) => hireRpc("fnGetInterviewByLink", d ?? {}));
export const fnGetMyOrganization = wrapFn(async (d?: any) => hireRpc("fnGetMyOrganization", d ?? {}));
export const fnGetObservations = wrapFn(async (d?: any) => hireRpc("fnGetObservations", d ?? {}));
export const fnGetPlatformConfig = wrapFn(async (d?: any) => hireRpc("fnGetPlatformConfig", d ?? {}));
export const fnGetReport = wrapFn(async (d?: any) => hireRpc("fnGetReport", d ?? {}));
export const fnIngestObservations = wrapFn(async (d?: any) => hireRpc("fnIngestObservations", d ?? {}, AbortSignal.timeout(15000)));
export const fnIntelligenceAccess = wrapFn(async (d?: any) => hireRpc("fnIntelligenceAccess", d ?? {}));
export const fnIntelligenceHandoff = wrapFn(async (d?: any) => hireRpc("fnIntelligenceHandoff", d ?? {}));
export type IntelligenceFilters = {
  id?: string; candidate?: string; job?: string; client?: string; recruiter?: string;
  stage?: string; status?: string; q?: string; sort?: string; direction?: string;
  page?: number; size?: number;
};
export function fnIntelligenceRead({ data, signal }: {
  data: { token?: string; filters: IntelligenceFilters };
  signal?: AbortSignal;
}) {
  return hireRpc("fnIntelligenceRead", data, signal);
}
export const fnIntelligenceToggle = wrapFn(async (d?: any) => hireRpc("fnIntelligenceToggle", d ?? {}));
export const fnLinkJobScreening = wrapFn(async (d?: any) => hireRpc("fnLinkJobScreening", d ?? {}));
export const fnListAuditLog = wrapFn(async (d?: any) => hireRpc("fnListAuditLog", d ?? {}));
export const fnListBilling = wrapFn(async (d?: any) => hireRpc("fnListBilling", d ?? {}));
export const fnListCandidates = wrapFn(async (d?: any) => hireRpc("fnListCandidates", d ?? {}));
export const fnListClients = wrapFn(async (d?: any) => hireRpc("fnListClients", d ?? {}));
export const fnListInterviews = wrapFn(async (d?: any) => hireRpc("fnListInterviews", d ?? {}));
export const fnListJobScreenings = wrapFn(async (d?: any) => hireRpc("fnListJobScreenings", d ?? {}));
export const fnListJobs = wrapFn(async (d?: any) => hireRpc("fnListJobs", d ?? {}));
export const fnListManagers = wrapFn(async (d?: any) => hireRpc("fnListManagers", d ?? {}));
export const fnListOrganizations = wrapFn(async (d?: any) => hireRpc("fnListOrganizations", d ?? {}));
export const fnListRecruiters = wrapFn(async (d?: any) => hireRpc("fnListRecruiters", d ?? {}));
export const fnListReports = wrapFn(async (d?: any) => hireRpc("fnListReports", d ?? {}));
export const fnListRoles = wrapFn(async (d?: any) => hireRpc("fnListRoles", d ?? {}));
export const fnListScheduled = wrapFn(async (d?: any) => hireRpc("fnListScheduled", d ?? {}));
export const fnLogEmails = wrapFn(async (d?: any) => hireRpc("fnLogEmails", d ?? {}));
export const fnLogVoiceEvent = wrapFn(async (d?: any) => hireRpc("fnLogVoiceEvent", d ?? {}));
export const fnMoveStage = wrapFn(async (d?: any) => hireRpc("fnMoveStage", d ?? {}));
export const fnObservationEvidence = wrapFn(async (d?: any) => hireRpc("fnObservationEvidence", d ?? {}));
export const fnPlatformAnalytics = wrapFn(async (d?: any) => hireRpc("fnPlatformAnalytics", d ?? {}));
export const fnPromoteReport = wrapFn(async (d?: any) => hireRpc("fnPromoteReport", d ?? {}));
export const fnPublicRole = wrapFn(async (d?: any) => hireRpc("fnPublicRole", d ?? {}));
export const fnRecrawlCompany = wrapFn(async (d?: any) => hireRpc("fnRecrawlCompany", d ?? {}));
export const fnRegenerateQuestionSet = wrapFn(async (d?: any) => hireRpc("fnRegenerateQuestionSet", d ?? {}));
export const fnReportCandidate = wrapFn(async (d?: any) => hireRpc("fnReportCandidate", d ?? {}));
export const fnResumeAttempt = wrapFn(async (d?: any) => hireRpc("fnResumeAttempt", d ?? {}));
export const fnReviewCandidate = wrapFn(async (d?: any) => hireRpc("fnReviewCandidate", d ?? {}));
export const fnReviewClientSubmission = wrapFn(async (d?: any) => hireRpc("fnReviewClientSubmission", d ?? {}));
export const fnReviewObservation = wrapFn(async (d?: any) => hireRpc("fnReviewObservation", d ?? {}));
export const fnSaveCandidate = wrapFn(async (d?: any) => hireRpc("fnSaveCandidate", d ?? {}));
export const fnSaveClient = wrapFn(async (d?: any) => hireRpc("fnSaveClient", d ?? {}));
export const fnSaveClientProfile = wrapFn(async (d?: any) => hireRpc("fnSaveClientProfile", d ?? {}));
export const fnSaveCompanyProfile = wrapFn(async (d?: any) => hireRpc("fnSaveCompanyProfile", d ?? {}));
export const fnSaveEngineSettings = wrapFn(async (d?: any) => hireRpc("fnSaveEngineSettings", d ?? {}));
export const fnSaveOffer = wrapFn(async (d?: any) => hireRpc("fnSaveOffer", d ?? {}));
export const fnSaveOutcome = wrapFn(async (d?: any) => hireRpc("fnSaveOutcome", d ?? {}));
export const fnSavePassingBar = wrapFn(async (d?: any) => hireRpc("fnSavePassingBar", d ?? {}));
export const fnSavePlatformConfig = wrapFn(async (d?: any) => hireRpc("fnSavePlatformConfig", d ?? {}));
export const fnSaveProctorPolicy = wrapFn(async (d?: any) => hireRpc("fnSaveProctorPolicy", d ?? {}));
export const fnSaveRole = wrapFn(async (d?: any) => hireRpc("fnSaveRole", d ?? {}));
export const fnScheduleInterview = wrapFn(async (d?: any) => hireRpc("fnScheduleInterview", d ?? {}));
export const fnScreenCv = wrapFn(async (d?: any) => hireRpc("fnScreenCv", d ?? {}));
export const fnScreenSavedCandidate = wrapFn(async (d?: any) => hireRpc("fnScreenSavedCandidate", d ?? {}));
export const fnSearchTalent = wrapFn(async (d?: any) => hireRpc("fnSearchTalent", d ?? {}));
export const fnSendAiInterview = wrapFn(async (d?: any) => hireRpc("fnSendAiInterview", d ?? {}));
export const fnSetBusinessModel = wrapFn(async (d?: any) => hireRpc("fnSetBusinessModel", d ?? {}));
export const fnSetFollowUp = wrapFn(async (d?: any) => hireRpc("fnSetFollowUp", d ?? {}));
export const fnSetInterviewOpen = wrapFn(async (d?: any) => hireRpc("fnSetInterviewOpen", d ?? {}));
export const fnSetJobStatus = wrapFn(async (d?: any) => hireRpc("fnSetJobStatus", d ?? {}));
export const fnSetOrganizationActive = wrapFn(async (d?: any) => hireRpc("fnSetOrganizationActive", d ?? {}));
export const fnSetRecruiterActive = wrapFn(async (d?: any) => hireRpc("fnSetRecruiterActive", d ?? {}));
export const fnSetScheduledStatus = wrapFn(async (d?: any) => hireRpc("fnSetScheduledStatus", d ?? {}));
export const fnSpeakQuestion = wrapFn(async (d?: any) => hireRpc("fnSpeakQuestion", d ?? {}));
export const fnStartAttempt = wrapFn(async (d?: any) => hireRpc("fnStartAttempt", d ?? {}));
export const fnSubmitTurn = wrapFn(async (d?: any) => hireRpc("fnSubmitTurn", d ?? {}));
export const fnTerminateAttempt = wrapFn(async (d?: any) => hireRpc("fnTerminateAttempt", d ?? {}));
export const fnTranscribeAnswer = wrapFn(async (d?: any) => hireRpc("fnTranscribeAnswer", d ?? {}));
export const fnUpdateApplication = wrapFn(async (d?: any) => hireRpc("fnUpdateApplication", d ?? {}));
export const fnUpdateBilling = wrapFn(async (d?: any) => hireRpc("fnUpdateBilling", d ?? {}));
export const fnUpdateInterviewPlan = wrapFn(async (d?: any) => hireRpc("fnUpdateInterviewPlan", d ?? {}));
export const fnUpdateJob = wrapFn(async (d?: any) => hireRpc("fnUpdateJob", d ?? {}));
export const fnUploadJobCv = wrapFn(async (d?: any) => hireRpc("fnUploadJobCv", d ?? {}));
export const fnVerifyPlacement = wrapFn(async (d?: any) => hireRpc("fnVerifyPlacement", d ?? {}));
export const fnVoiceDiagnostics = wrapFn(async (d?: any) => hireRpc("fnVoiceDiagnostics", d ?? {}));

// Auth shims: PIE owns the staff session. Keep the old names so ported screens compile.
export const login = wrapFn(async () => {
  throw new Error("Use the PIE login at /. Hire shares that session.");
});
export const me = wrapFn(async () => {
  try {
    const res = await api.auth.getMe();
    return res?.data?.user ?? res?.user ?? res;
  } catch {
    return null;
  }
});
export const logout = wrapFn(async () => {
  try {
    await api.auth.logout();
  } catch {
    /* ignore */
  }
  if (typeof window !== "undefined") {
    localStorage.removeItem("plutus_session");
  }
  return { ok: true };
});

export type { FnInput };
