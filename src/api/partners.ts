import api from "./axios";

export const ORG_TYPES = [
  "Government or agency",
  "NGO or development partner",
  "Company or foundation",
  "University or school",
  "Individual sponsor",
] as const;
export const LEARNER_RANGES = ["1 to 19", "20 to 99", "100 to 499", "500 or more"] as const;

export interface PartnerEnquiryInput {
  organisation: string;
  orgType: string;
  contactName: string;
  email: string;
  phone: string;
  learners: string;
  goals: string;
}

export interface PartnerEnquiry extends PartnerEnquiryInput {
  id: string;
  status: "new" | "contacted" | "closed";
  notes: string;
  createdAt: string;
}

export const partnersApi = {
  send: (input: PartnerEnquiryInput): Promise<{ message: string }> =>
    api.post("/api/partners", input).then((r) => r.data),
  adminList: (): Promise<{ enquiries: PartnerEnquiry[] }> => api.get("/api/partners/admin").then((r) => r.data),
  update: (id: string, input: { status?: string; notes?: string }) =>
    api.patch(`/api/partners/admin/${id}`, input).then((r) => r.data),
};
