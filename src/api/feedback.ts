import api from "./axios";

export type ReadyForMore = "yes" | "maybe" | "not_yet";

export interface FeedbackInput {
  rating: number;
  mostUseful: string;
  improve: string;
  recommend: string;
  readyForMore: ReadyForMore;
  comments: string;
}

export interface AdminFeedback extends FeedbackInput {
  id: string;
  createdAt: string;
  readyLabel: string;
  /** Hidden from the course page by the team. */
  hidden?: boolean;
  user: { id: string; name: string; email: string } | null;
  course: { id: string; title: string } | null;
}

export const feedbackApi = {
  give: (courseId: string, input: FeedbackInput) =>
    api.post(`/api/feedback/${courseId}`, input).then((r) => r.data),
  mine: (courseId: string): Promise<{ feedback: (FeedbackInput & { id: string }) | null }> =>
    api.get(`/api/feedback/mine/${courseId}`).then((r) => r.data),
  adminList: (): Promise<AdminFeedback[]> => api.get("/api/feedback/admin").then((r) => r.data),
  setHidden: (id: string, hidden: boolean): Promise<{ id: string; hidden: boolean }> =>
    api.patch(`/api/feedback/admin/${id}`, { hidden }).then((r) => r.data),
};
