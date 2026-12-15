export const workspaceViews = ["Dashboard", "Pipeline", "Talent pool", "Client portal", "Team access"] as const;
export const stages = ["Sourced", "Submitted", "Shortlisted", "Interview", "Offered", "Hired"] as const;
export type Stage = typeof stages[number];

export type Applicant = {
  name: string;
  role: string;
  skills: string;
  stage: Stage;
  time?: string;
  client?: boolean;
};

// One fictional dataset drives every view. No hiring or client APIs are called by this tour.
export const applicants: Applicant[] = [
  { name: "Mira Shah", role: "Frontend engineer", skills: "React, TypeScript", stage: "Interview", time: "14:30", client: true },
  { name: "Noah Reed", role: "Frontend engineer", skills: "Vue, JavaScript", stage: "Sourced" },
  { name: "Riya Das", role: "Frontend engineer", skills: "React, Playwright", stage: "Shortlisted", client: true },
  { name: "Arjun Rao", role: "Product designer", skills: "Figma, Prototyping", stage: "Interview", time: "15:45" },
  { name: "Lena Park", role: "Data analyst", skills: "SQL, Python", stage: "Interview", time: "17:00" },
  { name: "Eli West", role: "Backend engineer", skills: "Java, AWS", stage: "Submitted" },
  { name: "Sara Khan", role: "Data analyst", skills: "SQL, Tableau", stage: "Submitted" },
  { name: "Ravi Sen", role: "Backend engineer", skills: "Python, Redis", stage: "Offered" },
  { name: "Emi Tan", role: "Product designer", skills: "Research, Figma", stage: "Hired" },
  { name: "Max Cole", role: "Product designer", skills: "Illustration, Figma", stage: "Offered" },
  { name: "Aarav Jain", role: "Data analyst", skills: "Python, Excel", stage: "Shortlisted" },
  { name: "Grace Lee", role: "Frontend engineer", skills: "TypeScript, CSS", stage: "Submitted" },
  { name: "Sam Roy", role: "Product designer", skills: "Figma, Accessibility", stage: "Sourced" },
  { name: "Alex Lin", role: "Backend engineer", skills: "Node.js, SQL", stage: "Sourced" },
  { name: "Ines Diaz", role: "Frontend engineer", skills: "React, CSS", stage: "Sourced" },
  { name: "Priya Bose", role: "Backend engineer", skills: "Go, Redis", stage: "Sourced" },
  { name: "Adam Scott", role: "Data analyst", skills: "Power BI, R", stage: "Submitted" },
  { name: "Zara Ali", role: "Frontend engineer", skills: "TypeScript, Next.js", stage: "Shortlisted" },
];

export const sampleSubmission: Applicant = {
  name: "Asha Patel", role: "Frontend engineer", skills: "React, GraphQL", stage: "Submitted", client: true,
};
