// Exposed to the root app as "enhancement-api/pages" (types in root/src/declaration.d.ts).
import { withHireWorkspace } from "@pie/hire/utils/with-hire";
import EnhancementApiView from "./EnhancementApi";

export const EnhancementApi = withHireWorkspace(EnhancementApiView);
