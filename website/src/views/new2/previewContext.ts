import { createContext } from "react";

export const defaults = { pie: 1, hire: 0, workspace: 0 };
export const Views = createContext({
  selected: defaults,
  select: (_group: keyof typeof defaults, _index: number) => {},
});
