import api from "./axios";

export interface WebinarPublic {
  title: string;
  date: string;
  time: string;
  host: string;
  open: boolean;
}

export interface WebinarDetails {
  title: string;
  date: string;
  time: string;
  host: string;
  link: string;
  open: string;
}

export interface WebinarRegistration {
  id: string;
  name: string;
  email: string;
  whatsapp: string;
  role: string;
  createdAt: string;
  lastUpdateAt: string | null;
}

export const webinarApi = {
  get: (): Promise<WebinarPublic> => api.get("/api/webinar").then((r) => r.data),
  register: (input: { name: string; email: string; whatsapp: string; role?: string }): Promise<{ message: string }> =>
    api.post("/api/webinar", input).then((r) => r.data),
  admin: (): Promise<{ details: WebinarDetails; registrations: WebinarRegistration[] }> =>
    api.get("/api/webinar/admin").then((r) => r.data),
  save: (details: Partial<WebinarDetails>): Promise<{ details: WebinarDetails; message: string }> =>
    api.put("/api/webinar/admin", details).then((r) => r.data),
  sendUpdate: (message: string): Promise<{ sent: number; message: string }> =>
    api.post("/api/webinar/admin/send-update", { message }).then((r) => r.data),
};
