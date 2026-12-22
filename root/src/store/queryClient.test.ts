import { expect, it } from "vitest";
import { accessScope, createQueryClient } from "./queryClient";

it("isolates users, companies and access changes even if the role stays the same", () => {
  const user = { id: 1, role: "admin" as const, company_id: 10, email: "", name: "" };
  const scopes = [null, user, { ...user, id: 2 }, { ...user, company_id: 11 },
    { ...user, features: [] }, { ...user, permissions: { can_write: false } }];
  expect(new Set(scopes.map(accessScope)).size).toBe(scopes.length);
});

it("cancels outgoing work and never serves a previous session's rows", async () => {
  const first = createQueryClient();
  const second = createQueryClient();
  const queryKey = ["candidate-pool", 1, ""];
  first.setQueryData(queryKey, "A");
  let release!: (value: string) => void;
  const late = first.fetchQuery({ queryKey: ["dashboard-unified"], queryFn: () => new Promise<string>(resolve => { release = resolve; }) });
  first.clear();
  release("late A");
  await expect(late).rejects.toBeDefined();
  expect(first.getQueryCache().getAll()).toHaveLength(0);
  expect(await second.fetchQuery({ queryKey, queryFn: () => "B" })).toBe("B");
  expect(second.getQueryData(["dashboard-unified"])).toBeUndefined();
  second.clear();
});
