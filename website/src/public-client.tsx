import { hydrateRoot } from "react-dom/client";
import { PublicPage } from "./public-page";

hydrateRoot(document.getElementById("root")!, <PublicPage />);
