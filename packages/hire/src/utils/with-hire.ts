import { createElement, type ComponentType } from "react";
import { HireProviders, HireWorkspace } from "../components/hire-page";

function wrap<P extends object>(Comp: ComponentType<P>, label: string, workspace: boolean) {
  function Wrapped(props: P) {
    const page = createElement(Comp, props);
    return createElement(HireProviders, null, workspace ? createElement(HireWorkspace, null, page) : page);
  }
  Wrapped.displayName = `${label}(${Comp.displayName || Comp.name || "Component"})`;
  return Wrapped;
}

/** A public Hire page (apply, assessment, client access, Hire site): Hire styles only. */
export function withHireProviders<P extends object>(Comp: ComponentType<P>) {
  return wrap(Comp, "withHireProviders", false);
}

/** A signed-in Hire workspace screen, as exposed by each Hire micro frontend. */
export function withHireWorkspace<P extends object>(Comp: ComponentType<P>) {
  return wrap(Comp, "withHireWorkspace", true);
}
