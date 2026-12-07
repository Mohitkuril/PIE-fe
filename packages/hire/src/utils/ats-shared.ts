export const STAGES = ["sourced", "submitted", "interview", "offered", "hired", "rejected"] as const;
export type Stage = (typeof STAGES)[number];
export const STAGE_LABEL: Record<Stage, string> = {
  sourced: "Sourced",
  submitted: "Submitted",
  interview: "Interview",
  offered: "Offered",
  hired: "Hired",
  rejected: "Rejected",
};
export const SOURCES = ["manual", "resume", "bulk", "excel", "naukri", "linkedin", "referral", "career_page", "ai_assessment"] as const;

export const EMAIL_TEMPLATES: Record<string, { subject: string; body: string }> = {
  jd: {
    subject: "Opportunity: {role}",
    body: "Hi {name},\n\nWe have an opening that matches your profile. Please find the job description below.\n\n{jd}\n\nReply if you are interested.\n\nRegards",
  },
  invite: {
    subject: "Interview invitation: {role}",
    body: "Hi {name},\n\nWe would like to invite you for an interview for {role}. Please share a time that works for you.\n\nRegards",
  },
  rejection: {
    subject: "Update on your application",
    body: "Hi {name},\n\nThank you for your time. We will not be moving forward with your application at this stage. We will keep your profile for future roles.\n\nRegards",
  },
  follow_up: {
    subject: "Following up",
    body: "Hi {name},\n\nJust following up on our last conversation. Let me know if you have any questions.\n\nRegards",
  },
};

export const money = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;
