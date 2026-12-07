// Exposed to the root app as "enhancements/pages" (types in root/src/declaration.d.ts).
import { withHireWorkspace } from "@pie/hire/utils/with-hire";
import EnhancementsView from "./Enhancements";
import EnhancementSettingsView from "./EnhancementSettings";

export const Enhancements = withHireWorkspace(EnhancementsView);
export const EnhancementSettings = withHireWorkspace(EnhancementSettingsView);
