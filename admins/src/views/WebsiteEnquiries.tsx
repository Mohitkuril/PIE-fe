import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, Mail } from "lucide-react";
import { toast } from "sonner";
import { contactApi, type WebsiteEnquiry } from "@pie/api-client";
import { Badge, Button, EmptyState, ErrorState, Page, PageHeader, SectionCard, TableSkeleton } from "@pie/ui";

const PAGE_SIZE = 20;

const formatDate = (value: string | null) =>
  value ? new Date(value).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "—";

export default function WebsiteEnquiriesPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["website-enquiries", page, PAGE_SIZE],
    queryFn: () => contactApi.listEnquiries(page, PAGE_SIZE),
  });

  const handledMutation = useMutation({
    mutationFn: (id: number) => contactApi.markHandled(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["website-enquiries"] });
      toast.success("Enquiry marked as handled");
    },
    onError: (err: Error) => toast.error(err.message || "Failed to mark the enquiry as handled"),
  });

  const items: WebsiteEnquiry[] = data?.data?.items || [];
  const total: number = data?.data?.total || 0;
  const totalPages = Math.ceil(total / PAGE_SIZE);

  return (
    <Page>
      <PageHeader
        eyebrow="Super Admin"
        title="Website Enquiries"
        description="Enquiries sent from the contact form on the PieHire website, newest first."
      />
      <SectionCard>
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Company</th>
                <th>Message</th>
                <th>Date</th>
                <th>Status</th>
                <th><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={8} className="!p-0"><TableSkeleton rows={6} columns={8} /></td></tr>
              ) : isError ? (
                <tr><td colSpan={8}><ErrorState title="Couldn't load website enquiries" error={error} onRetry={() => refetch()} /></td></tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={8}>
                    <EmptyState icon={Mail} title="No website enquiries yet" description="Enquiries from the website contact form will show here." />
                  </td>
                </tr>
              ) : (
                items.map((e) => (
                  <tr key={e.id}>
                    <td className="text-sm font-medium text-foreground">{e.name}</td>
                    <td className="text-sm"><a className="text-primary hover:underline" href={`mailto:${e.email}`}>{e.email}</a></td>
                    <td className="text-sm text-muted-foreground">{e.phone || "—"}</td>
                    <td className="text-sm text-foreground">{e.company || "—"}</td>
                    <td className="max-w-xs whitespace-pre-wrap text-sm text-muted-foreground">{e.message || "—"}</td>
                    <td className="whitespace-nowrap font-mono text-xs text-muted-foreground">{formatDate(e.created_at)}</td>
                    <td><Badge variant={e.status === "handled" ? "success" : "warning"}>{e.status === "handled" ? "Handled" : "New"}</Badge></td>
                    <td className="text-right">
                      {e.status !== "handled" && (
                        <Button size="sm" variant="outline" onClick={() => handledMutation.mutate(e.id)}
                          loading={handledMutation.isPending && handledMutation.variables === e.id}>
                          Mark handled
                        </Button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        {!isLoading && !isError && totalPages > 1 && (
          <div className="flex items-center justify-end gap-2 border-t border-border px-(--panel-gutter) py-3 text-xs text-muted-foreground">
            <Button variant="outline" size="icon" aria-label="Previous page" className="h-8 w-8" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}>
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </Button>
            <span className="font-mono">Page {page} of {totalPages}</span>
            <Button variant="outline" size="icon" aria-label="Next page" className="h-8 w-8" onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page >= totalPages}>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        )}
      </SectionCard>
    </Page>
  );
}
