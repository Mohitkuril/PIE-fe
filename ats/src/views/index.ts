// Exposed to the root app as "ats/pages" (types in root/src/declaration.d.ts).
import { withHireWorkspace } from "@pie/hire/utils/with-hire";
import AtsIndexView from "./Ats";
import AtsCandidateView from "./Candidate";
import AtsClientView from "./Client";

export const AtsIndex = withHireWorkspace(AtsIndexView);
export const AtsCandidate = withHireWorkspace(AtsCandidateView);
export const AtsClient = withHireWorkspace(AtsClientView);
