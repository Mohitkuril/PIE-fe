// Exposed to the root app as "candidate-enhancements/pages" (types in root/src/declaration.d.ts).
import { withHireProviders } from "@pie/hire/utils/with-hire";
import CandidateEnhancementsView from "./CandidateEnhancements";

export const CandidateEnhancements = withHireProviders(CandidateEnhancementsView);
