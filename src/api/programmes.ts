import api from "./axios";

export interface ProgrammePlan {
  slug: string;
  name: string;
  durationMonths: number;
  price: number;
  instalmentCount: number;
  instalmentAmount: number;
  payInFullUrl: string;
  payMonthlyUrl: string;
}

export interface Intake {
  label: string;
  startsOn: string;
}

export interface ProgrammeModule {
  number: number;
  courseId: string | null;
  title: string;
  thumbnail: string;
  /** Whether the course is published, so learners can open it. */
  published?: boolean;
  /** Modules 6, 7, 8 and 10 for now: shown as "Coming soon". */
  comingSoon?: boolean;
  unlocked: boolean;
  unlocksWithInstalment: number | null;
  enrolled: boolean;
  completed: boolean;
  paused: boolean;
}

export interface ScheduleItem {
  number: number;
  amount: number;
  dueAt: string | null;
  paid: boolean;
  unlocks: number[];
}

export type ProgrammeStatus = "active" | "paused" | "paid" | "cancelled";

export interface ProgrammeSummary {
  id: string;
  programme: {
    slug: string;
    name: string;
    price: number;
    durationMonths: number;
    instalmentCount: number;
  };
  intake: string;
  status: ProgrammeStatus;
  paymentMode: "full" | "instalment";
  amountPaid: number;
  balance: number;
  instalmentsPaid: number;
  nextDueAt: string | null;
  nextAmountDue: number;
  pauseAfterDays: number;
  innerCircleUrl: string;
  schedule: ScheduleItem[];
  modules: ProgrammeModule[];
  progress?: LearnerProgress;
  certificate?: {
    eligible: boolean;
    modulesDone: number;
    /** Finished courses still waiting for the compulsory review. */
    reviewsMissing?: { courseId: string; title: string }[];
    modulesTotal: number;
    certificate: ProgrammeCertificate | null;
  };
  liveBookingLink?: string;
  book?: { included: boolean; details?: BookDelivery | null; sentAt?: string | null };
}

export interface LearnerProgress {
  lessonsDone: number;
  lessonsTotal: number;
  coursesDone: number;
  coursesTotal: number;
  percent: number;
  lastActiveAt: string | null;
  stage: "not_started" | "learning" | "nearly_done" | "finished";
}

export interface BookDelivery {
  fullName: string;
  phone: string;
  address: string;
  city: string;
  state: string;
}

export interface ProgrammeCertificate {
  certificateId: string;
  studentName: string;
  programmeName: string;
  issuedAt: string;
}

export interface AdminLearner {
  id: string;
  user: { id: string; name: string; email: string } | null;
  phone: string;
  programme: { slug: string; name: string; price: number } | null;
  intake: string;
  paymentMode: string;
  status: ProgrammeStatus;
  amountPaid: number;
  instalmentsPaid: number;
  instalmentCount?: number;
  nextDueAt: string | null;
  source: string;
  instalmentsGranted: number;
  manualBilling: boolean;
  complimentary?: boolean;
  book?: BookDelivery | null;
  bookSentAt?: string | null;
  progress?: LearnerProgress | null;
  createdAt: string;
}

export interface AdminLearnersResponse {
  learners: AdminLearner[];
  stats: {
    total: number;
    paidInFull: number;
    dueThisWeek: number;
    paused: number;
    collected: number;
    complimentary?: number;
    nearlyDone?: number;
    finished?: number;
  };
  liveBookingLink?: string;
  programmes: ProgrammePlan[];
  intakes: Intake[];
}

export interface AdminPayment {
  id: string;
  reference: string;
  kind: string;
  amount: number;
  status: string;
  paidAt: string | null;
  channel: string;
  note: string;
}

export interface ModuleCourse {
  id: string;
  title: string;
  status: string;
  programmeModule: number | null;
  thumbnail: string;
}

export const programmesApi = {
  plans: (): Promise<{ programmes: ProgrammePlan[]; intakes: Intake[] }> =>
    api.get("/api/programmes").then((r) => r.data),

  mine: (): Promise<{ enrolments: ProgrammeSummary[] }> =>
    api.get("/api/programmes/my").then((r) => r.data),

  pay: (
    id: string,
    which: "next" | "balance",
  ): Promise<{ reference: string; authorizationUrl: string; amount: number }> =>
    api.post(`/api/programmes/my/${id}/pay`, { which }).then((r) => r.data),

  verify: (reference: string): Promise<{ status: string; amount: number }> =>
    api.get(`/api/programmes/verify/${encodeURIComponent(reference)}`).then((r) => r.data),

  adminLearners: (): Promise<AdminLearnersResponse> =>
    api.get("/api/programmes/admin/learners").then((r) => r.data),

  adminLearner: (
    id: string,
  ): Promise<{ learner: AdminLearner; summary: ProgrammeSummary; payments: AdminPayment[] }> =>
    api.get(`/api/programmes/admin/learners/${id}`).then((r) => r.data),

  adminEnrol: (body: {
    name: string;
    email: string;
    phone?: string;
    programmeSlug: string;
    intake?: string;
    amountPaid: number;
    paidAt?: string;
    note?: string;
    sendWelcome?: boolean;
    instalmentsGranted?: number;
    manualBilling?: boolean;
    complimentary?: boolean;
  }): Promise<{ message: string; accountCreated: boolean; id: string }> =>
    api.post("/api/programmes/admin/learners", body).then((r) => r.data),

  adminRecordPayment: (
    id: string,
    body: { amount: number; paidAt?: string; note?: string },
  ): Promise<{ message: string }> =>
    api.post(`/api/programmes/admin/learners/${id}/payments`, body).then((r) => r.data),

  adminEdit: (
    id: string,
    body: { programmeSlug?: string; intake?: string; phone?: string; name?: string; amountPaid?: number },
  ): Promise<{ message: string }> =>
    api.patch(`/api/programmes/admin/learners/${id}`, body).then((r) => r.data),

  adminResendWelcome: (id: string): Promise<{ message: string }> =>
    api.post(`/api/programmes/admin/learners/${id}/resend-welcome`).then((r) => r.data),

  adminSetAccess: (
    id: string,
    body: { instalmentsGranted?: number; manualBilling?: boolean },
  ): Promise<{ message: string; opened: number }> =>
    api.patch(`/api/programmes/admin/learners/${id}/access`, body).then((r) => r.data),

  adminResume: (id: string, extendDays = 0): Promise<{ message: string }> =>
    api.post(`/api/programmes/admin/learners/${id}/resume`, { extendDays }).then((r) => r.data),

  adminPause: (id: string): Promise<{ message: string }> =>
    api.post(`/api/programmes/admin/learners/${id}/pause`).then((r) => r.data),

  adminTestEmails: (): Promise<{
    sentTo: string;
    teamInbox: string;
    total: number;
    failed: { name: string; message: string }[];
  }> => api.post("/api/programmes/admin/test-emails").then((r) => r.data),

  adminLoadQuizzes: (): Promise<{ added: string[]; message: string }> =>
    api.post("/api/programmes/admin/load-quizzes").then((r) => r.data),

  adminModules: (): Promise<{ courses: ModuleCourse[]; moduleCount: number }> =>
    api.get("/api/programmes/admin/modules").then((r) => r.data),

  sendBook: (id: string, details: BookDelivery): Promise<{ message: string; details: BookDelivery }> =>
    api.post(`/api/programmes/my/${id}/book`, details).then((r) => r.data),

  getCertificate: (id: string): Promise<{ certificate: ProgrammeCertificate }> =>
    api.post(`/api/programmes/my/${id}/certificate`).then((r) => r.data),

  adminSaveBookingLink: (liveBookingLink: string): Promise<{ liveBookingLink: string; message: string }> =>
    api.put("/api/programmes/admin/settings", { liveBookingLink }).then((r) => r.data),

  adminSendBookingLink: (): Promise<{ sent: number; message: string }> =>
    api.post("/api/programmes/admin/send-booking-link").then((r) => r.data),

  adminSetModule: (courseId: string, programmeModule: number | null) =>
    api.put("/api/programmes/admin/modules", { courseId, programmeModule }).then((r) => r.data),
};

export const naira = (amount: number) =>
  `₦${Math.round(Number(amount) || 0).toLocaleString("en-NG")}`;

export const shortDate = (value: string | null) =>
  value
    ? new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })
    : "—";

/** Pulls the server's error message out of an axios error. */
export const errorMessage = (err: unknown, fallback = "Something went wrong") => {
  const data = (err as { response?: { data?: { error?: string } } })?.response?.data;
  return data?.error || fallback;
};
