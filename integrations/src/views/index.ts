// Exposed to the root app as "integrations/pages" (types in root/src/declaration.d.ts).
import { withHireWorkspace } from "@pie/hire/utils/with-hire";
import IntegrationsView from "./Integrations";

export const Integrations = withHireWorkspace(IntegrationsView);
