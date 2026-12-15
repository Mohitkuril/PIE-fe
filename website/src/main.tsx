import "./App.css";
import { renderStandalone } from "@pie/standalone";
import { standalonePages } from "./standalone-pages";

// Standalone entry for working on this micro frontend alone. Inside PIE the root app loads ./views.
renderStandalone(standalonePages);
