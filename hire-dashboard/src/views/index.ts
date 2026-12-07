// Exposed to the root app as "hire-dashboard/pages" (types in root/src/declaration.d.ts).
import { withHireWorkspace } from "@pie/hire/utils/with-hire";
import HireDashboardView from "./Dashboard";
import HireReportsView from "./Reports";

export const HireDashboard = withHireWorkspace(HireDashboardView);
export const HireReports = withHireWorkspace(HireReportsView);
