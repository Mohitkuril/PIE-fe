/* eslint-disable @typescript-eslint/no-explicit-any -- adapter is intentionally wide for ported Hire screens */
/** Normalize TanStack `fnX({ data })` calls and ignore the old Hire session token. */

export type FnInput<T = any> = { data: T } | T | undefined;

export function unwrapData<T = any>(arg: FnInput<T>): T {
  if (arg && typeof arg === "object" && "data" in (arg as object)) {
    return (arg as { data: T }).data;
  }
  return (arg ?? ({} as T)) as T;
}

/** Intentionally wide: ported Hire screens pass `{ data: { token, ... } }` and expect rich row types. */
export function wrapFn<T = any, R = any>(impl: (data: T) => Promise<R>): (arg?: FnInput<any>) => Promise<any> {
  return (arg?: FnInput<any>) => impl(unwrapData(arg as FnInput<T>)) as Promise<any>;
}
