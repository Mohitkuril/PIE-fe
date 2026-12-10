// Navigation and contact details for the public website, shared by the header, footer and pages.

export type NavItem = { to: string; label: string };

/** The one contact address for the whole site. */
export const CONTACT_EMAIL = "hello@piehire.com";

/** Section links in page order. Each `to` is the id of a section on the home page. */
export const NAV: NavItem[] = [
  { to: "/#about", label: "What is PieHire" },
  { to: "/#pie", label: "PIE" },
  { to: "/#hire", label: "Hire" },
  { to: "/#together", label: "Together" },
  { to: "/#plans", label: "Plans" },
  { to: "/#contact", label: "Contact" },
];
