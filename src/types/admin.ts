export interface AdminUser {
  _id: string;
  name: string;
  email: string;
  role: "admin" | "user" | "super-admin";
  avatar?: string;
  isBlocked: boolean;
  enrolledCourses: string[];
  /** Course names for each enrolment (super-admin users list). */
  courses?: { id: string; title: string; isCompleted: boolean; enrolledAt: string }[];
  quizScores: { quizId: string; score: number; total: number }[];
  createdAt: string;
  updatedAt: string;
}

export interface AdminCourse {
  id: string;
  _id?: string;
  title: string;
  description: string;
  difficulty: string;
  thumbnail?: string;
  introVideoUrl?: string;
  status: "draft" | "published";
  modules?: AdminModule[];
  instructor?: { id: string; name: string; email: string };
  whatYouLearn?: string[];
  pricingType?: "free" | "paid";
  price?: number;
  currency?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AdminModule {
  id: string;
  courseId: string;
  title: string;
  order: number;
  lessons?: AdminLesson[];
  quiz?: AdminQuiz | null;
  createdAt: string;
  updatedAt: string;
}

export interface AdminLesson {
  id: string;
  moduleId: string;
  title: string;
  type: "video" | "text";
  content?: string;
  videoUrl?: string;
  duration?: string;
  order: number;
  documentUrl?: string;
  transcriptUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Question {
  _id?: string;
  text: string;
  options: string[];
  correctIndex: number;
  type?: "mcq" | "theory";
  sampleAnswer?: string;
}

export interface AdminQuiz {
  id: string;
  moduleId: string;
  title: string;
  description: string;
  questions: Question[];
  createdAt: string;
  updatedAt: string;
}

export interface DashboardStats {
  totalUsers: number;
  totalAdmins: number;
  totalCourses: number;
  totalEnrollments: number;
  totalLessons: number;
  totalQuizzes: number;
  activeUsers: number;
  totalCompleted: number;
  totalPayments: number;
  totalRevenue: number;
  completionRate: number;
  recentActivity?: { activity: string; user: string; date: string }[];
  programme?: {
    learners: number;
    paidInFull: number;
    paused: number;
    dueThisWeek: number;
    collected: number;
    collectedThisMonth: number;
  } | null;
}

export interface AuthResponse {
  token: string;
  user: AdminUser;
}
