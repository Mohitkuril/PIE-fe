// Exposed to the root app as "hire-public/pages" (types in root/src/declaration.d.ts).
import { withHireProviders } from "@pie/hire/utils/with-hire";
import HireApplyPageView from "./Apply";
import HireAssessmentPageView from "./Assessment";
import HireClientAccessView from "./ClientAccess";
import HireSiteView from "./site/HireSite";

export const HireApplyPage = withHireProviders(HireApplyPageView);
export const HireAssessmentPage = withHireProviders(HireAssessmentPageView);
export const HireClientAccess = withHireProviders(HireClientAccessView);
export const HireSite = withHireProviders(HireSiteView);
