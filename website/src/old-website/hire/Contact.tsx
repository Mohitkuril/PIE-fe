import { useState } from "react";
import { toast } from "sonner";
import { Mail, MapPin, Send } from "lucide-react";
import { SiteShell, SectionHead } from "../components/site-chrome";
import { Link } from "react-router-dom";



const inputCls =
  "mt-2 w-full rounded-lg border border-border bg-secondary/40 px-4 py-3 text-sm text-foreground outline-none transition focus:border-primary/60 focus:ring-2 focus:ring-primary/25";

function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", company: "", message: "" });

  function send() {
    if (!form.name.trim() || !/^\S+@\S+\.\S+$/.test(form.email)) {
      toast.error("Add your name and a valid work email");
      return;
    }
    const subject = encodeURIComponent(`PIE HIRE walkthrough — ${form.company || form.name}`);
    const body = encodeURIComponent(
      `Name: ${form.name}\nEmail: ${form.email}\nCompany: ${form.company}\n\n${form.message}`,
    );
    window.location.href = `mailto:hello@plutussolutions.in?subject=${subject}&body=${body}`;
    toast.success("Opening your mail client with the request drafted");
  }

  return (
    <SiteShell>
      <section className="mx-auto grid max-w-6xl gap-10 px-6 pb-20 pt-16 lg:grid-cols-2">
        <div>
          <SectionHead
            eyebrow="Contact"
            title="See the engine run on your own job description."
            copy="Send us a real JD and we'll show you the generated round, the live assessment experience and the Candidate Intelligence Report it produces."
          />
          <div className="mt-8 space-y-3">
            <div className="panel flex items-start gap-4 p-5">
              <Mail className="mt-0.5 size-4 shrink-0 text-primary" />
              <div>
                <p className="text-sm font-semibold text-foreground">hello@plutussolutions.in</p>
                <p className="text-xs text-muted-foreground">Product and partnership enquiries</p>
              </div>
            </div>
            <div className="panel flex items-start gap-4 p-5">
              <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
              <div>
                <p className="text-sm font-semibold text-foreground">PIE HIRE</p>
                <p className="text-xs text-muted-foreground">Serving IT and non-IT hiring teams</p>
              </div>
            </div>
          </div>
          <p className="mt-6 text-xs text-muted-foreground">
            Already onboarded?{" "}
            <Link to="/login" className="text-primary hover:underline">
              Sign in to your console
            </Link>
            .
          </p>
        </div>

        <div className="panel glow-ring h-fit p-8">
          <h2 className="font-display text-xl font-bold text-foreground">Request a walkthrough</h2>
          <div className="mt-6 space-y-4">
            <div>
              <label className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground">Name</label>
              <input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Your name"
                className={inputCls}
              />
            </div>
            <div>
              <label className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
                Work email
              </label>
              <input
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@company.com"
                className={inputCls}
              />
            </div>
            <div>
              <label className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground">Company</label>
              <input
                value={form.company}
                onChange={(e) => setForm({ ...form, company: e.target.value })}
                placeholder="Company name"
                className={inputCls}
              />
            </div>
            <div>
              <label className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
                What are you hiring for?
              </label>
              <textarea
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                rows={4}
                placeholder="Roles, volume, and whether they're technical or non-technical"
                className={`${inputCls} resize-none`}
              />
            </div>
            <button
              onClick={send}
              className="glow-ring inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground transition hover:brightness-110"
            >
              Send request <Send className="size-4" />
            </button>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}

export default ContactPage;
