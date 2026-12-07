// Exposed to the root app as "intelligence/pages" (types in root/src/declaration.d.ts).
import { withHireWorkspace } from "@pie/hire/utils/with-hire";
import IntelligenceView from "./Intelligence";
import IntelligenceSettingsView from "./IntelligenceSettings";

export const Intelligence = withHireWorkspace(IntelligenceView);
export const IntelligenceSettings = withHireWorkspace(IntelligenceSettingsView);
