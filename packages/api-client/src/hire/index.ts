/**
 * PIE Hire adapter.
 *
 * Every Hire screen talks to pie-backend through this package
 * (`POST ${VITE_API_BASE_URL}/hire/rpc/{fnName}` plus `/hire/public/*`).
 * Staff calls use the shared PIE JWT. Candidate assessments send cookies
 * (`credentials: 'include'`) and `X-Attempt-Key`. The client portal sends
 * `X-Hire-Client-Token`. CV screening (`fnScreenCv` and related) runs on
 * pie-backend's shared analysis engine — the frontend never calls Gemini.
 */
export { HIRE_ENV_KEYS, hireApiBaseUrl, hirePublicOrigin } from "./env";
export { HireConfigError, HireApiError, extractHireErrorDetail, extractHireErrorCode } from "./errors";
export {
  hireAuthMode,
  hireFetch,
  hireRpc,
  hireJson,
  hireUrl,
  rememberHireAttemptKey,
  readHireAttemptKey,
  rememberHireClientToken,
  readHireClientToken,
  HIRE_CLIENT_TOKEN_KEY,
} from "./client";
export {
  hirePublicUrl,
  postHireAssessmentTranscribe,
  postHireEnhancementTranscribe,
  postHireAssessmentRetention,
  getHirePublicEnhancements,
  postHirePublicEnhancements,
} from "./public";
export * from "./types";
export * from "./methods";
