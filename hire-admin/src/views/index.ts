// Exposed to the root app as "hire-admin/pages" (types in root/src/declaration.d.ts).
import { withHireWorkspace } from "@pie/hire/utils/with-hire";
import HireAdminView from "./Admin";

export const HireAdmin = withHireWorkspace(HireAdminView);
