import { useId, useState } from "react";
import { toast } from "sonner";
import { Copy, Mail, MessageCircle, Send, Share2 } from "lucide-react";

import { Button } from "@pie/ui";
import { candidateLink } from "@pie/hire/utils/public-url";

function url(linkToken: string) {
  return candidateLink(linkToken);
}

/** Share a candidate assessment link straight to the candidate (email / WhatsApp / device share). */
export function ShareLink({
  linkToken,
  title,
  jd,
}: {
  linkToken: string;
  title: string;
  jd?: { company?: string; location?: string; skills?: string; responsibilities?: string[] } | undefined;
}) {
  const panelId = useId();
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  const jdBlock = jd
    ? [
        "",
        "About the role:",
        [jd.company, jd.location].filter(Boolean).join(" · "),
        jd.skills ? `Key skills: ${jd.skills}` : "",
        ...(jd.responsibilities ?? []).slice(0, 4).map((r) => `• ${r}`),
        "",
        "The full job description is shown on the assessment page before you begin.",
      ]
        .filter(Boolean)
        .join("\n")
    : "";

  const message = (link: string) =>
    `Hi,\n\nYou've been invited to the AI first-round assessment for "${title}" on PIE HIRE.\n${jdBlock}\nStart here: ${link}\n\nPlease use a laptop in a quiet room — camera, microphone and screen share are required and the session is proctored.\n\nGood luck!`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(url(linkToken));
      toast.success("Candidate assessment link copied");
    } catch {
      toast.error("Couldn't copy the link. Select it above and copy it by hand.");
    }
  }

  function sendEmail() {
    const link = url(linkToken);
    const href = `mailto:${encodeURIComponent(email.trim())}?subject=${encodeURIComponent(
      `Your AI assessment invite — ${title}`,
    )}&body=${encodeURIComponent(message(link))}`;
    window.location.href = href;
  }

  function sendWhatsApp() {
    const digits = phone.replace(/[^\d]/g, "");
    const link = url(linkToken);
    const href = digits
      ? `https://wa.me/${digits}?text=${encodeURIComponent(message(link))}`
      : `https://wa.me/?text=${encodeURIComponent(message(link))}`;
    window.open(href, "_blank", "noopener,noreferrer");
  }

  async function nativeShare() {
    const link = url(linkToken);
    if (navigator.share) {
      try {
        await navigator.share({ title, text: message(link), url: link });
      } catch {
        /* dismissed */
      }
    } else {
      void copy();
    }
  }

  return (
    <div className="w-full">
      <div className="flex flex-wrap items-center gap-2">
        <Button type="button" variant="outline" size="sm" compact onClick={() => void copy()}>
          <Copy aria-hidden="true" /> Copy link
        </Button>
        <Button type="button" variant="secondary" size="sm" compact aria-expanded={open} aria-controls={panelId} onClick={() => setOpen((v) => !v)}>
          <Share2 aria-hidden="true" /> Send to candidate
        </Button>
      </div>

      {open && (
        <div id={panelId} className="mt-3 grid gap-3 rounded-lg border border-border bg-secondary/20 p-3 md:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor={`${panelId}-email`} className="text-xs font-medium text-foreground">Candidate email</label>
            <div className="flex items-center gap-2">
              <input
                id={`${panelId}-email`}
                type="email"
                autoComplete="off"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="candidate@email.com"
                className="h-9 w-full rounded-lg border border-border bg-background/60 px-3 text-sm text-foreground outline-none focus:border-primary/60"
              />
              <Button type="button" size="sm" compact className="shrink-0" onClick={sendEmail} disabled={!email.includes("@")}>
                <Mail aria-hidden="true" /> Email
              </Button>
            </div>
          </div>
          <div className="space-y-1.5">
            <label htmlFor={`${panelId}-phone`} className="text-xs font-medium text-foreground">WhatsApp number</label>
            <div className="flex items-center gap-2">
              <input
                id={`${panelId}-phone`}
                type="tel"
                autoComplete="off"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="With country code, e.g. 919876543210"
                className="h-9 w-full rounded-lg border border-border bg-background/60 px-3 text-sm text-foreground outline-none focus:border-primary/60"
              />
              <Button type="button" variant="secondary" size="sm" compact className="shrink-0" onClick={sendWhatsApp}>
                <MessageCircle aria-hidden="true" /> WhatsApp
              </Button>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 md:col-span-2">
            <p className="text-xs text-muted-foreground">
              The invite includes the proctoring requirements so candidates start prepared. Email and WhatsApp open in your own app, nothing is sent until you press send there.
            </p>
            <Button type="button" variant="ghost" size="sm" compact onClick={() => void nativeShare()}>
              <Send aria-hidden="true" /> More apps
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
