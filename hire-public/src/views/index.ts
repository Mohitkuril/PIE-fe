// Exposed to the root app as "hire-public/pages" (types in root/src/declaration.d.ts).
import { withHireProviders } from "@pie/hire/utils/with-hire";
import { lazy } from "react";

const HireApplyPageView = lazy(() => import("./Apply"));
const HireAssessmentPageView = lazy(() => import("./Assessment"));
const HireClientAccessView = lazy(() => import("./ClientAccess"));

export const HireApplyPage = withHireProviders(HireApplyPageView);
export const HireAssessmentPage = withHireProviders(HireAssessmentPageView);
export const HireClientAccess = withHireProviders(HireClientAccessView);
