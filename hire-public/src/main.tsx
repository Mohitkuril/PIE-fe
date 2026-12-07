import "./App.css";
import { renderStandalone } from "@pie/standalone";
import * as pages from "./views";

// Standalone entry for working on this micro frontend alone. Inside PIE the root app loads ./views.
renderStandalone(pages);
