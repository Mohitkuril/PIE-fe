import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { fnLogEmails } from "@pie/api-client";
import { EMAIL_TEMPLATES } from "@pie/hire/utils/ats-shared";
import { handleApiError } from "@pie/hire/utils/api-error";
import { btnPrimary, Field, inputCls, Modal } from "@pie/hire/components/ats-ui";

type RoleLite = { id: string; title: string; jd_text?: string };

export function EmailComposer({ token, candidateIds, roles, defaultKind = "jd", defaultRoleId = "", onClose }: {
  token: string; candidateIds: string[]; roles: RoleLite[]; defaultKind?: string; defaultRoleId?: string; onClose: () => void;
}) {
  const qc = useQueryClient();
  const [kind, setKind] = useState(defaultKind);
  const [roleId, setRoleId] = useState(defaultRoleId || roles[0]?.id || "");
  const fill = (k: string, rid: string) => {
    const t = EMAIL_TEMPLATES[k] ?? EMAIL_TEMPLATES["follow_up"]!;
    const role = roles.find((r) => r.id === rid);
    const r = (s: string) => s.replace(/\{role\}/g, role?.title ?? "the role").replace(/\{jd\}/g, role?.jd_text || "(No JD saved on this role)");
    return { subject: r(t.subject), body: r(t.body) };
  };
  const [msg, setMsg] = useState(() => fill(defaultKind, defaultRoleId || roles[0]?.id || ""));
  const send = useMutation({
    mutationFn: () => fnLogEmails({ data: { token, candidate_ids: candidateIds, kind, ...msg } }),
    onSuccess: (r) => {
      if (!r.recipients.length) { toast.error("None of the selected candidates have an email address"); return; }
      const body = msg.body.replace(/\{name\}/g, "there");
      window.open(`mailto:?bcc=${encodeURIComponent(r.recipients.join(","))}&subject=${encodeURIComponent(msg.subject)}&body=${encodeURIComponent(body)}`, "_blank");
      toast.success(`Saved to ${r.recipients.length} timeline(s) — your mail app is opening to send`);
      qc.invalidateQueries({ queryKey: ["ats-cand"] });
      onClose();
    },
    onError: (e) => handleApiError(e, "Could not prepare email"),
  });
  return (
    <Modal title={`Email ${candidateIds.length} candidate(s)`} onClose={onClose} wide>
      <div className="space-y-3">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Template">
            <select className={inputCls} value={kind} onChange={(e) => { setKind(e.target.value); setMsg(fill(e.target.value, roleId)); }}>
              <option value="jd">Send JD</option><option value="invite">Interview invite</option><option value="rejection">Rejection</option><option value="follow_up">Follow-up</option>
            </select>
          </Field>
          <Field label="Role">
            <select className={inputCls} value={roleId} onChange={(e) => { setRoleId(e.target.value); setMsg(fill(kind, e.target.value)); }}>
              <option value="">—</option>{roles.map((r) => <option key={r.id} value={r.id}>{r.title}</option>)}
            </select>
          </Field>
        </div>
        <Field label="Subject"><input className={inputCls} value={msg.subject} onChange={(e) => setMsg({ ...msg, subject: e.target.value })} /></Field>
        <Field label="Message ({name} = first name)"><textarea rows={10} className={inputCls} value={msg.body} onChange={(e) => setMsg({ ...msg, body: e.target.value })} /></Field>
        <button className={`${btnPrimary} w-full`} disabled={send.isPending} onClick={() => send.mutate()}>Save & open in mail app</button>
      </div>
    </Modal>
  );
}
