import { contactApi } from "@pie/api-client";

export type Form = { name: string; email: string; phone: string; company: string; message: string };
export type Errors = Partial<Record<keyof Form, string>>;

export function validate(form: Form): Errors {
  const errors: Errors = {};
  if (!form.name.trim()) errors.name = "Add your name";
  if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) errors.email = "Add a valid work email";
  return errors;
}

/** Sends the contact form to the PIE API, which saves the enquiry and emails it to the PIE team. */
export async function sendEnquiry(form: Form) {
  return contactApi.sendEnquiry({
    name: form.name.trim(),
    email: form.email.trim(),
    phone: form.phone.trim() || undefined,
    company: form.company.trim() || undefined,
    message: form.message.trim() || undefined,
  });
}
