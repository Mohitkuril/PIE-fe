import { lazy, Suspense, type ComponentType } from "react";
import * as pages from "./views";

const OldWebsite = lazy(() => import("./old-website/OldWebsite"));

function preview(Page: ComponentType) {
  return function Preview() {
    return (
      <Suspense fallback={<p role="status" className="p-8">Loading website…</p>}>
        <Page />
      </Suspense>
    );
  };
}

// renderStandalone mounts each key at /<key>/*, including the archive's nested Hire pages.
export const standalonePages = {
  ...pages,
  old: preview(OldWebsite),
  new: pages.WebsiteHome,
  new2: preview(pages.new2),
};
