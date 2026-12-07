// Exposed to the root app as "c2h/pages" (types in root/src/declaration.d.ts).
import { withHireWorkspace } from "@pie/hire/utils/with-hire";
import C2hView from "./C2h";

export const C2h = withHireWorkspace(C2hView);
