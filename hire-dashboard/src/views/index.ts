// Exposed to the root app as "hire-dashboard/pages" (types in root/src/declaration.d.ts).
import { withHireWorkspace } from "@pie/hire/utils/with-hire";
import { lazy } from "react";

const HireDashboardView = lazy(() => import("./Dashboard"));
const HireReportsView = lazy(() => import("./Reports"));

export const HireDashboard = withHireWorkspace(HireDashboardView);
export const HireReports = withHireWorkspace(HireReportsView);
