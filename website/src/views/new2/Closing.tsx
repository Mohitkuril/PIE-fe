import { useId, useState, type FormEvent } from "react";
import {
  ArrowDownRight, ArrowRight, ArrowUpRight, AudioLines, Check, CircleCheck,
  Files, Layers, Mail, Send, WalletCards,
} from "lucide-react";
import { CONTACT_EMAIL } from "@/components/site-links";
import { PLAN_OPTIONS, type PlanOption } from "../content";
import { sendEnquiry, validate, type Errors, type Form } from "../contact-mail";
import "./closing.css";

const products = {
  PIE: { icon: Files, description: "Screen and compare CVs" },
  HIRE: { icon: AudioLines, description: "Interview and assess candidates" },
  BOTH: { icon: Layers, description: "Bring screening and interviews together" },
};

function Plans() {
  const [plan, setPlan] = useState<PlanOption>(() => PLAN_OPTIONS.find(p => p.scope === "BOTH") ?? PLAN_OPTIONS[0]);

  return (
    <section id="plans" className="ph-section ph-plans" data-chapter aria-labelledby="ph-plans-title">
      <div className="ph-wrap ph-plan-layout">
        <div>
          <p className="ph-label" data-rise>Plans</p>
          <h2 className="ph-title" id="ph-plans-title" data-rise>What does your team need?</h2>
          <fieldset className="ph-options" data-rise>
            <legend className="sr-only">Compare plans</legend>
            {PLAN_OPTIONS.map(option => {
              const { icon: Icon, description } = products[option.scope];
              return (
                <label key={option.scope} className="ph-option">
                  <input
                    type="radio" name="product" value={option.scope} className="sr-only"
                    checked={plan.scope === option.scope} onChange={() => setPlan(option)}
                    aria-controls="ph-plan-details"
                  />
                  <Icon aria-hidden="true" size={24} />
                  <span><strong className="ph-display">{option.label}</strong>{description}</span>
                  <CircleCheck className="ph-option-selected" size={23} aria-hidden="true" />
                </label>
              );
            })}
          </fieldset>
        </div>
        <div className="ph-plan-sheet" data-rise>
          <div id="ph-plan-details" aria-live="polite" aria-atomic="true">
            <div key={plan.scope} className="ph-plan-content">
              <h3 className="ph-display">{plan.label}</h3>
              <p>{plan.summary}</p>
              <ul>
                {plan.includes.map(item => (
                  <li key={item}><Check size={17} aria-hidden="true" />{item}</li>
                ))}
              </ul>
              <p className="ph-credits"><WalletCards size={18} aria-hidden="true" />
                <span><strong>Credit types</strong>{plan.credits.join(" · ")}</span>
              </p>
            </div>
          </div>
          <div className="ph-plan-actions">
            <a className="ph-primary" href="/login">Get started with {plan.label} <ArrowRight size={17} aria-hidden="true" /></a>
            <a className="ph-pricing" href="#contact">Ask about pricing <ArrowDownRight size={16} aria-hidden="true" /></a>
          </div>
        </div>
      </div>
    </section>
  );
}

function BriefIllustration() {
  const id = useId();
  return (
    <svg className="ph-brief-art" data-art aria-hidden="true" viewBox="0 0 380 140" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="var(--soft)" />
          <stop offset="1" stopColor="var(--red)" />
        </linearGradient>
      </defs>
      <path d="M8 113C77 55 128 121 176 78S283 14 284 52C285 94 220 63 264 35C288 19 322 23 343 27"
        stroke="var(--red)" strokeDasharray="4 7" strokeWidth="1.5" />
      <g transform="translate(42 10) rotate(-9 60 60)">
        <path d="M5 54L55 19Q60 15 65 19L115 54V104Q115 112 107 112H13Q5 112 5 104Z"
          fill="var(--panel)" stroke="var(--red)" />
        <g className="ph-brief-paper">
          <rect x="20" y="8" width="80" height="90" rx="6" fill="var(--bg)" stroke="var(--soft)" />
          <circle cx="39" cy="28" r="6" fill="var(--soft)" />
          <path d="M29 43C29 32 49 32 49 43Z" fill="var(--soft)" />
          <path d="M58 28H89M58 38H76M30 55H89M30 65H72" stroke="var(--muted)" strokeWidth="3" />
        </g>
        <path d="M5 54L60 88L115 54V104Q115 112 107 112H13Q5 112 5 104Z" fill={`url(#${id})`} />
        <path d="M8 109L60 77L112 109" stroke="var(--bg)" strokeOpacity=".42" />
      </g>
      <g transform="translate(326 12) rotate(10 18 18)" stroke="var(--soft)" strokeWidth="2">
        <path d="M2 17L35 2L24 35L17 21Z" fill="var(--panel)" />
        <path d="M17 21L35 2" />
      </g>
    </svg>
  );
}

function EnquiryForm() {
  const [errors, setErrors] = useState<Errors>({});
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [sendError, setSendError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const data = new FormData(formElement);
    const form: Form = {
      name: String(data.get("name")), email: String(data.get("email")), phone: String(data.get("phone") ?? ""),
      company: String(data.get("company")), message: String(data.get("message")),
    };
    const issues = validate(form);
    setErrors(issues);
    if (issues.name || issues.email) {
      formElement.querySelector<HTMLInputElement>(issues.name ? "[name=name]" : "[name=email]")?.focus();
      return;
    }
    setSending(true);
    setSendError("");
    try {
      await sendEnquiry(form);
      setSent(true);
      formElement.reset();
    } catch (error) {
      setSendError(error instanceof Error ? error.message : "Could not send your enquiry. Please try again.");
    } finally {
      setSending(false);
    }
  }

  return (
    <form className="ph-enquiry" aria-label="Hiring enquiry" data-rise onSubmit={submit} noValidate
      onInput={() => { setSent(false); setSendError(""); }}>
      {(["name", "email"] as const).map(field => (
        <div key={field}>
          <label htmlFor={`ph-${field}`}>{field === "name" ? "Name" : "Work email"}</label>
          <input
            id={`ph-${field}`} name={field} required type={field === "email" ? "email" : "text"}
            autoComplete={field} aria-invalid={!!errors[field]}
            aria-describedby={errors[field] ? `ph-error-${field}` : undefined}
            onChange={() => { if (errors[field]) setErrors({ ...errors, [field]: undefined }); }}
          />
          {errors[field] && <p role="alert" id={`ph-error-${field}`}>{errors[field]}</p>}
        </div>
      ))}
      <div className="ph-enquiry-row">
        <label htmlFor="ph-phone">Phone <span>(optional)</span></label>
        <input id="ph-phone" name="phone" type="tel" autoComplete="tel" />
      </div>
      <div className="ph-enquiry-row">
        <label htmlFor="ph-company">Company <span>(optional)</span></label>
        <input id="ph-company" name="company" autoComplete="organization" />
      </div>
      <div className="ph-enquiry-row">
        <label htmlFor="ph-message">What are you hiring for? <span>(optional)</span></label>
        <textarea id="ph-message" name="message" rows={3} placeholder="Roles, hiring volume or a question about pricing…" />
      </div>
      <div className="ph-enquiry-row ph-enquiry-action">
        <button className="ph-primary" type="submit" disabled={sending}>{sending ? "Sending…" : "Send enquiry"} <Send size={16} aria-hidden="true" /></button>
        {sendError ? (
          <p role="alert">{sendError} You can also write to {CONTACT_EMAIL}.</p>
        ) : (
          <p role="status">{sent ? "Thanks, your enquiry was sent. We’ll get back to you soon." : "We’ll reply to your work email."}</p>
        )}
      </div>
    </form>
  );
}

export function Closing() {
  return (
    <>
      <Plans />
      <section className="ph-section ph-contact" id="contact" data-chapter aria-labelledby="ph-contact-title">
        <div className="ph-wrap ph-plan-layout">
          <div>
            <p className="ph-label" data-rise>Contact</p>
            <h2 className="ph-title" id="ph-contact-title" data-rise>Bring a role you’re hiring for.</h2>
            <p className="ph-lede" data-rise>Share a job description and we’ll show you how PieHire would screen CVs and build a first-round interview for that role.</p>
            <a className="ph-contact-address" data-rise href={`mailto:${CONTACT_EMAIL}`}>
              <Mail size={18} aria-hidden="true" />{CONTACT_EMAIL} <ArrowUpRight size={16} aria-hidden="true" />
            </a>
            <BriefIllustration />
          </div>
          <EnquiryForm />
        </div>
      </section>
    </>
  );
}
