import { createElement, lazy, useMemo, type ComponentType } from "react";

/**
 * Lazily load one named page from a remote module, e.g. remotePage(() => import("job-descriptions/pages"), "JobsPage").
 * The returned component creates a fresh `lazy()` import on each mount so a Retry in `RemotePage`
 * can re-fetch a remote that failed to load, instead of reusing a rejected promise.
 */
export function remotePage<M extends Record<string, unknown>>(load: () => Promise<M>, name: keyof M & string) {
  function RemoteSection(props: Record<string, unknown>) {
    const Comp = useMemo(
      () =>
        lazy(async () => {
          const mod = await load();
          // @originjs/vite-plugin-federation hands a dynamic import() of a remote back wrapped as
          // { default: <module namespace> } when the module has no default export.
          const exports = (name in mod ? mod : ((mod as { default?: M }).default ?? mod)) as M;
          const page = exports[name] as ComponentType | undefined;
          if (!page) throw new Error(`Remote module does not export "${name}"`);
          return { default: page };
        }),
      [], // `load` and `name` belong to the enclosing remotePage() call and never change
    );
    return createElement(Comp, props);
  }
  RemoteSection.displayName = `RemotePage(${name})`;
  return RemoteSection;
}
