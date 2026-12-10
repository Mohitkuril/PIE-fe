import { CONTACT_EMAIL } from "@/components/site-links";

export type Form = { name: string; email: string; company: string; message: string };
export type Errors = Partial<Record<keyof Form, string>>;

export function validate(form: Form): Errors {
  const errors: Errors = {};
  if (!form.name.trim()) errors.name = "Add your name";
  if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) errors.email = "Add a valid work email";
  return errors;
}

/** Builds the mailto link the contact form opens in the visitor's mail app. */
export function enquiryMailto(form: Form, to = CONTACT_EMAIL) {
  const subject = encodeURIComponent(`PieHire enquiry: ${form.company.trim() || form.name.trim()}`);
  const body = encodeURIComponent(`Name: ${form.name}\nEmail: ${form.email}\nCompany: ${form.company}\n\n${form.message}`);
  return `mailto:${to}?subject=${subject}&body=${body}`;
}
