import { createRoot } from "react-dom/client";
import "./App.css";
import App from "./App";

// Standalone entry for working on this remote alone. In production it is loaded by the root app.
createRoot(document.getElementById("root")!).render(<App />);
