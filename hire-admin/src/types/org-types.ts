export type BusinessModel = "direct_company" | "recruitment_consultancy";
export type OrganizationRow = {
  id: string;
  name: string;
  plan: string;
  business_model: BusinessModel;
  is_active: boolean;
  created_at: string;
  member_count?: number;
};
