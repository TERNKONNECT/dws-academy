import api from "./axios";

export interface CouponCheck {
  valid: boolean;
  gives: string;
  sponsor: string;
  appliesTo: "programme" | "course" | "starter";
  programmeSlug: string | null;
  courseId: string | null;
  /** Starter codes: how many courses each person picks, and from which. */
  courseChoices?: number;
  courses?: { id: string; title: string }[];
}

export interface AdminCoupon {
  id: string;
  code: string;
  sponsor: string;
  appliesTo: "programme" | "course" | "starter";
  programmeSlug: string | null;
  courseId: string | null;
  seats: number;
  used: number;
  expiresAt: string | null;
  active: boolean;
  note: string;
  createdAt: string;
  people: { name?: string; email?: string; at: string }[];
}

export const couponsApi = {
  check: (code: string): Promise<CouponCheck> => api.post("/api/coupons/check", { code }).then((r) => r.data),
  redeem: (code: string, courseIds: string[] = []): Promise<{ message: string; redirect: string }> =>
    api.post("/api/coupons/redeem", { code, courseIds }).then((r) => r.data),
  admin: (): Promise<{
    coupons: AdminCoupon[];
    programmes: { slug: string; name: string }[];
    courses: { id: string; title: string }[];
  }> => api.get("/api/coupons/admin").then((r) => r.data),
  create: (input: {
    code?: string;
    sponsor: string;
    appliesTo: "programme" | "course" | "starter";
    programmeSlug?: string;
    courseId?: string;
    seats: number;
    expiresAt?: string;
    note?: string;
  }): Promise<{ message: string }> => api.post("/api/coupons/admin", input).then((r) => r.data),
  update: (id: string, input: { active?: boolean; seats?: number; expiresAt?: string | null }) =>
    api.patch(`/api/coupons/admin/${id}`, input).then((r) => r.data),
};
