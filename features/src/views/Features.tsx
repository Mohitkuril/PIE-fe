import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Layers, Loader2, Plus, Save, ToggleRight, Undo2, Users } from "lucide-react";
import { toast } from "sonner";
import { superAdminApi } from "@pie/api-client";
import type { AdminFeatureAssignment, ProductFeature } from "@pie/api-client";
import { Badge, Button, filterRows, nextSort, SearchInput, SortableHead, sortRows, type SortState, Checkbox, collectErrors, EmptyState, ErrorState, Field, focusFirstError, InkPanel, Input, Label, MetricGrid, Page, PageHeader, requiredError, SectionCard, Switch, Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableSkeleton } from "@pie/ui";

const FEATURES_KEY = ["super-admin-features"];
const ADMINS_KEY = ["super-admin-feature-admins"];

function sameIds(a: number[], b: number[]): boolean {
  if (a.length !== b.length) return false;
  const set = new Set(a);
  return b.every((id) => set.has(id));
}

/**
 * Super Admin > Features: create product features (backend assigns the id and a stable code) and
 * choose which Admins get each one. An Admin only sees, and can only call, the features assigned here.
 */
export default function FeaturesPage() {
  const queryClient = useQueryClient();
  const [name, setName] = useState("");
  const [nameError, setNameError] = useState<string | undefined>();
  const [active, setActive] = useState(true);
  // Unsaved checkbox edits per Admin id.
  const [drafts, setDrafts] = useState<Record<number, number[]>>({});

  const featuresQuery = useQuery({ queryKey: FEATURES_KEY, queryFn: superAdminApi.getFeatures });
  const adminsQuery = useQuery({ queryKey: ADMINS_KEY, queryFn: superAdminApi.getFeatureAdmins });
  const features: ProductFeature[] = useMemo(() => featuresQuery.data ?? [], [featuresQuery.data]);
  const admins: AdminFeatureAssignment[] = adminsQuery.data ?? [];
  const [adminSearch, setAdminSearch] = useState("");
  const [adminSort, setAdminSort] = useState<SortState>(null);
  const shownAdmins = sortRows(
    filterRows(admins, adminSearch, (a) => [a.admin_name, a.email, a.company_name]),
    adminSort,
    (a, key) => (key === "company" ? a.company_name : a.admin_name || a.email),
  );
  const onAdminSort = (key: string) => setAdminSort((cur) => nextSort(cur, key));

  const createMutation = useMutation({
    mutationFn: () => superAdminApi.createFeature({ name: name.trim(), is_active: active }),
    onSuccess: (feature) => {
      toast.success(`Feature "${feature.name}" created with ID ${feature.id}`);
      setName("");
      setNameError(undefined);
      setActive(true);
      queryClient.invalidateQueries({ queryKey: FEATURES_KEY });
    },
    onError: (err: Error) => toast.error(err.message || "Failed to create feature"),
  });

  const toggleMutation = useMutation({
    mutationFn: (feature: ProductFeature) => superAdminApi.updateFeature(feature.id, { is_active: !feature.is_active }),
    onSuccess: (feature) => {
      toast.success(`${feature.name} is now ${feature.is_active ? "active" : "inactive"}`);
      queryClient.invalidateQueries({ queryKey: FEATURES_KEY });
      queryClient.invalidateQueries({ queryKey: ADMINS_KEY });
    },
    onError: (err: Error) => toast.error(err.message || "Failed to update feature"),
  });

  const assignMutation = useMutation({
    mutationFn: ({ adminId, featureIds }: { adminId: number; featureIds: number[] }) =>
      superAdminApi.assignFeatures(adminId, featureIds),
    onSuccess: (row) => {
      toast.success(`Features saved for ${row.admin_name || row.email}`);
      setDrafts((prev) => {
        const next = { ...prev };
        delete next[row.id];
        return next;
      });
      queryClient.invalidateQueries({ queryKey: ADMINS_KEY });
    },
    onError: (err: Error) => toast.error(err.message || "Failed to save features"),
  });

  const selectedFor = (admin: AdminFeatureAssignment) => drafts[admin.id] ?? admin.feature_ids;
  const dirtyAdmins = admins.filter((a) => drafts[a.id] && !sameIds(drafts[a.id], a.feature_ids));
  const [savingAll, setSavingAll] = useState(false);

  // Saves every admin with unsaved ticks, one request each; failures stay as drafts.
  const saveAll = async () => {
    setSavingAll(true);
    for (const admin of dirtyAdmins) {
      await assignMutation.mutateAsync({ adminId: admin.id, featureIds: drafts[admin.id] }).catch(() => undefined);
    }
    setSavingAll(false);
  };

  const toggleAssignment = (admin: AdminFeatureAssignment, featureId: number, checked: boolean) => {
    const current = selectedFor(admin);
    const next = checked ? Array.from(new Set([...current, featureId])) : current.filter((id) => id !== featureId);
    setDrafts((prev) => ({ ...prev, [admin.id]: next }));
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const found = collectErrors({ name: requiredError(name, "Feature name") });
    setNameError(found.name);
    if (found.name) {
      focusFirstError(found, "feature-");
      return;
    }
    createMutation.mutate();
  };

  const activeCount = features.filter((f) => f.is_active).length;
  const loading = featuresQuery.isLoading || adminsQuery.isLoading;

  return (
    <Page>
      <PageHeader
        eyebrow="Super Admin"
        title="Features"
        description="Create product features and choose which Admins can use them. An Admin only sees the features assigned here."
      />

      <InkPanel
        eyebrow="Feature access"
        title={loading ? "Loading features…" : `${activeCount} of ${features.length} features active`}
        description="Company users inherit their Admin's features."
        labelledBy="features-heading"
      >
        <MetricGrid tone="ink" loading={loading} className="mt-6" items={[
          { label: "Features", icon: Layers, value: features.length },
          { label: "Active", icon: ToggleRight, value: activeCount },
          { label: "Admins", icon: Users, value: admins.length },
          { label: "Unsaved changes", icon: Save, value: dirtyAdmins.length, tone: dirtyAdmins.length ? "warn" : undefined },
        ]} />
      </InkPanel>

      <SectionCard title="Features" description="The backend assigns the feature ID and a stable code (for example PIE or HIRE).">
        <form onSubmit={handleCreate} noValidate className="flex flex-col gap-4 border-b border-border px-6 py-5 md:flex-row md:items-end">
          <Field id="feature-name" label="New feature name" error={nameError} required className="flex-1">
            <Input
              placeholder="Feature name"
              value={name}
              maxLength={120}
              onChange={(e) => { setName(e.target.value); setNameError(undefined); }}
            />
          </Field>
          <div className="flex h-10 items-center gap-3">
            <Switch id="feature-active" checked={active} onCheckedChange={setActive} />
            <Label htmlFor="feature-active">Active</Label>
          </div>
          <Button type="submit" loading={createMutation.isPending} className="gap-2">
            {!createMutation.isPending && <Plus className="h-4 w-4" />}
            Create feature
          </Button>
        </form>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-20">ID</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Code</TableHead>
              <TableHead className="w-32 text-right">Active</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {featuresQuery.isLoading ? (
              <TableRow><TableCell colSpan={4} className="p-0"><TableSkeleton rows={3} columns={4} /></TableCell></TableRow>
            ) : featuresQuery.isError ? (
              <TableRow><TableCell colSpan={4}><ErrorState title="Couldn't load features" error={featuresQuery.error} onRetry={() => featuresQuery.refetch()} /></TableCell></TableRow>
            ) : features.length === 0 ? (
              <TableRow><TableCell colSpan={4}><EmptyState icon={ToggleRight} title="No features yet." description="Create the first feature above." /></TableCell></TableRow>
            ) : features.map((feature) => (
              <TableRow key={feature.id}>
                <TableCell className="font-mono text-xs">{feature.id}</TableCell>
                <TableCell className="font-medium">{feature.name}</TableCell>
                <TableCell><Badge variant="secondary" className="font-mono text-[10px]">{feature.code}</Badge></TableCell>
                <TableCell className="text-right">
                  <Switch
                    checked={feature.is_active}
                    disabled={toggleMutation.isPending}
                    onCheckedChange={() => toggleMutation.mutate(feature)}
                    aria-label={`Toggle ${feature.name}`}
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </SectionCard>

      <SectionCard
        title="Access by admin"
        description="Tick the features each Admin has, then save. Struck-through codes are inactive features."
        actions={dirtyAdmins.length > 0 && (
          <div className="flex gap-2">
            <Button size="sm" variant="outline" className="gap-1.5" disabled={savingAll} onClick={() => setDrafts({})}>
              <Undo2 className="h-3.5 w-3.5" aria-hidden="true" /> Discard
            </Button>
            <Button size="sm" className="gap-1.5" loading={savingAll} onClick={saveAll}>
              {!savingAll && <Save className="h-3.5 w-3.5" aria-hidden="true" />} Save all ({dirtyAdmins.length})
            </Button>
          </div>
        )}
      >
          {admins.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-6 py-4">
              <SearchInput value={adminSearch} onChange={setAdminSearch} label="Search admins" placeholder="Search admin, email or company…" />
              <p className="label-mono text-muted-foreground" aria-live="polite">{shownAdmins.length} of {admins.length} admins</p>
            </div>
          )}
            <Table containerClassName="max-h-[60vh]">
              <TableHeader>
                <TableRow>
                  <SortableHead label="Admin" sortKey="admin" sort={adminSort} onSort={onAdminSort} />
                  <SortableHead label="Company" sortKey="company" sort={adminSort} onSort={onAdminSort} />
                  {features.map((f) => (
                    <TableHead key={f.id} className="text-center">
                      <span className={f.is_active ? "" : "text-muted-foreground line-through"}>{f.code}</span>
                    </TableHead>
                  ))}
                  <TableHead className="w-28 text-right"><span className="sr-only">Save</span></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {adminsQuery.isLoading ? (
                  <TableRow><TableCell colSpan={features.length + 3} className="p-0"><TableSkeleton rows={4} columns={Math.min(features.length + 3, 6)} /></TableCell></TableRow>
                ) : adminsQuery.isError ? (
                  <TableRow><TableCell colSpan={features.length + 3}><ErrorState title="Couldn't load admins" error={adminsQuery.error} onRetry={() => adminsQuery.refetch()} /></TableCell></TableRow>
                ) : admins.length === 0 ? (
                  <TableRow><TableCell colSpan={features.length + 3}><EmptyState icon={Users} title="No admins yet" description="Admins you add on the Admins page show here." /></TableCell></TableRow>
                ) : shownAdmins.length === 0 ? (
                  <TableRow><TableCell colSpan={features.length + 3}><EmptyState title="No admins match your search" action={<Button size="sm" variant="outline" onClick={() => setAdminSearch("")}>Clear search</Button>} /></TableCell></TableRow>
                ) : shownAdmins.map((admin) => {
                  const selected = selectedFor(admin);
                  const dirty = !sameIds(selected, admin.feature_ids);
                  const saving = assignMutation.isPending && assignMutation.variables?.adminId === admin.id;
                  return (
                    <TableRow key={admin.id}>
                      <TableCell>
                        <div className="font-medium text-foreground">{admin.admin_name || "-"}</div>
                        <div className="text-xs text-muted-foreground">{admin.email}</div>
                      </TableCell>
                      <TableCell className="text-sm">
                        {admin.company_name || "-"}
                        {admin.is_blocked && <Badge variant="destructive" className="ml-2 text-[10px]">Blocked</Badge>}
                      </TableCell>
                      {features.map((f) => (
                        <TableCell key={f.id} className="text-center">
                          <Checkbox
                            checked={selected.includes(f.id)}
                            onCheckedChange={(checked) => toggleAssignment(admin, f.id, checked === true)}
                            aria-label={`${f.name} for ${admin.email}`}
                          />
                        </TableCell>
                      ))}
                      <TableCell className="text-right">
                        <Button
                          size="sm"
                          variant={dirty ? "default" : "outline"}
                          disabled={!dirty || saving || savingAll}
                          onClick={() => assignMutation.mutate({ adminId: admin.id, featureIds: selected })}
                          className="gap-1.5"
                        >
                          {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" /> : <Save className="h-3.5 w-3.5" aria-hidden="true" />}
                          {dirty ? "Save" : "Saved"}
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
      </SectionCard>
    </Page>
  );
}
