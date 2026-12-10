import { useState, type FormEvent } from "react";
import { Mail, Send } from "lucide-react";
import { Button, Field, Input, Textarea } from "@pie/ui";
import { Section } from "@/components/site-chrome";
import { CONTACT_EMAIL } from "@/components/site-links";
import { enquiryMailto, validate, type Errors, type Form } from "../contact-mail";

export function Contact() {
  const [form, setForm] = useState<Form>({ name: "", email: "", company: "", message: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [opened, setOpened] = useState(false);
  const set = (key: keyof Form) => (e: { target: { value: string } }) => setForm({ ...form, [key]: e.target.value });

  function submit(e: FormEvent) {
    e.preventDefault();
    const next = validate(form);
    setErrors(next);
    if (Object.keys(next).length) return;
    window.location.href = enquiryMailto(form);
    setOpened(true);
  }

  return (
    <Section id="contact" index="06" eyebrow="Contact" title="Talk to us about your hiring." copy="Tell us what you hire for and whether you want PIE, Hire or both. Send a real job description and we'll show you what PieHire produces from it.">
      <div className="grid gap-8 lg:grid-cols-[1fr_minmax(0,560px)]">
        <a href={`mailto:${CONTACT_EMAIL}`} className="flex h-fit items-start gap-4 rounded-card border border-border bg-card p-6 transition-colors duration-150 hover:bg-accent">
          <Mail className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
          <span>
            <span className="block text-sm font-semibold text-foreground">{CONTACT_EMAIL}</span>
            <span className="mt-1 block text-sm text-muted-foreground">Product, plan and partnership enquiries</span>
          </span>
        </a>
        <form onSubmit={submit} noValidate aria-labelledby="enquiry-title" className="rounded-card border border-border bg-card p-6 shadow-card sm:p-8">
          <h3 id="enquiry-title" className="font-display text-xl font-semibold text-foreground">Send an enquiry</h3>
          <p className="mt-1 text-sm text-muted-foreground">This opens your mail app with the message filled in.</p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <Field id="contact-name" label="Name" required error={errors.name}>
              <Input value={form.name} onChange={set("name")} autoComplete="name" />
            </Field>
            <Field id="contact-email" label="Work email" required error={errors.email}>
              <Input type="email" value={form.email} onChange={set("email")} autoComplete="email" />
            </Field>
            <Field id="contact-company" label="Company" className="sm:col-span-2">
              <Input value={form.company} onChange={set("company")} autoComplete="organization" />
            </Field>
            <Field id="contact-message" label="What are you hiring for?" hint="PIE, Hire or both, the roles, and the volume" className="sm:col-span-2">
              <Textarea value={form.message} onChange={set("message")} rows={4} />
            </Field>
          </div>
          <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
            {opened && <p role="status" className="mr-auto text-sm text-muted-foreground">Your mail app should now be open with the message.</p>}
            <Button type="submit">Send enquiry <Send className="size-4" aria-hidden="true" /></Button>
          </div>
        </form>
      </div>
    </Section>
  );
}
