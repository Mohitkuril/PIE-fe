import type { ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { PAGE_FRAME, PageHeader } from "@pie/ui";

/**
 * Content frame for authenticated PIE Hire screens. The root app renders these screens inside
 * PIE's own Admin / Super Admin / User layout, which owns the sidebar, account, theme toggle and
 * logout, so this frame only adds the PIE page header and the shared page spacing (PAGE_FRAME).
 */
export function PlatformShell({ children, title, description, back, actions, tabs }: {
  children: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  back?: { label: string; to: string } | undefined;
  actions?: ReactNode;
  tabs?: ReactNode;
}) {
  const navigate = useNavigate();
  return <div className={`platform-shell ${PAGE_FRAME} animate-fade-in`} data-hire-shell="content">
    <header className="mb-6">
      <PageHeader eyebrow="PIE Hire" title={title} description={description} actions={actions} back={back && { label: back.label, onClick: () => navigate(back.to) }} />
    </header>
    {tabs && <div className="platform-tabs mb-6">{tabs}</div>}
    <div className="platform-main">{children}</div>
  </div>;
}
