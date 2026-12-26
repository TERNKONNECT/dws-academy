import { useState, useEffect } from "react";
import { courseMeta, usePageMeta } from "@/lib/seo";
import { rememberAfterLogin } from "@/lib/afterLogin";
import PaystackFeeNote from "@/components/PaystackFeeNote";
import PayByTransfer from "@/components/PayByTransfer";
import SponsorCode from "@/components/SponsorCode";
import FeedbackForm from "@/components/certificate/FeedbackForm";
import { feedbackApi } from "@/api/feedback";
import { errorMessage } from "@/lib/utils";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import {
  Star,
  Clock,
  BarChart3,
  Users,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Play,
  FileText,
  BookOpen,
  CreditCard,
  Lock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import MainLayout from "@/components/layouts/MainLayout";
import { api, type CourseReview, type CourseReviews } from "@/services/api";
import { useAuthStore } from "@/stores/authStore";
import { useEnrollmentStore } from "@/stores/enrollmentStore";
import { useToast } from "@/hooks/use-toast";
import type { Course } from "@/types";
import VideoPreview from "@/components/video/VideoPreview";
import { Link } from "react-router-dom";
import { isFreeClassTitle, lessonTotal, moduleContentFor, SOEA_INSTRUCTOR } from "@/lib/moduleContent";
import { plural } from "@/lib/plural";

const CourseDetail = () => {
  const { id } = useParams<{ id: string }>();
  const [course, setCourse] = useState<Course | null>(null);
  usePageMeta(
    course
      ? courseMeta({
          id: course.id,
          title: course.title,
          description: course.shortDescription || course.description,
          // Only real uploaded covers, never the stock placeholder.
          thumbnail: /^https?:\/\//.test(course.thumbnail || "") && !/unsplash/.test(course.thumbnail || "") ? course.thumbnail : undefined,
        })
      : null,
  );
  const [loading, setLoading] = useState(true);
  const [expandedModules, setExpandedModules] = useState<string[]>([]);
  const [reviews, setReviews] = useState<CourseReview[]>([]);
  const [avgRating, setAvgRating] = useState(0);
  const [totalReviews, setTotalReviews] = useState(0);
  const [hasReviewed, setHasReviewed] = useState(false);
  // null while checking; the review form shows only to finished learners who have not given feedback.
  const [feedbackGiven, setFeedbackGiven] = useState<boolean | null>(null);
  const [checkingOut, setCheckingOut] = useState(false);
  const [checkoutModalOpen, setCheckoutModalOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);

  const navigate = useNavigate();
  const { toast } = useToast();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const currentUser = useAuthStore((s) => s.user);
  const { isEnrolled, enroll, getEnrolledCourse, refreshFromServer } = useEnrollmentStore();

  const [voiceActive, setVoiceActive] = useState(false);

  // Refresh enrollment status from server each time this page is visited
  // so paid users always see "Continue Learning" and not the checkout button.
  useEffect(() => {
    refreshFromServer();
  }, [refreshFromServer]);

  useEffect(() => {
    if (id) {
      api.getCourseById(id).then((c) => {
        setCourse(c || null);
        setLoading(false);
      });
    }
  }, [id]);

  // Fetch reviews from backend
  useEffect(() => {
    if (!id) return;
    api
      .getCourseReviews(id)
      .then((data: CourseReviews) => {
        setReviews(data.reviews ?? []);
        setAvgRating(data.avgRating ?? 0);
        setTotalReviews(data.totalReviews ?? 0);
        if (
          currentUser?.id &&
          data.reviews?.some((r) => r.User?.id === currentUser.id)
        ) {
          setHasReviewed(true);
        }
      })
      .catch(() => {});
  }, [id, currentUser?.id]);

  const enrolled = id ? isEnrolled(id) || Boolean(course?.hasAccess) : false;
  const enrollment = id ? getEnrolledCourse(id) : undefined;
  const totalLessons =
    course?.modules.reduce((acc, m) => acc + m.lessons.length, 0) ?? 0;
  const completedLessons = enrollment?.completedLessons.length ?? 0;
  const progressPct =
    totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;
  const hasCompleted = enrollment?.isCompleted ?? false;
  useEffect(() => {
    if (!id || !isAuthenticated || !hasCompleted) return;
    feedbackApi
      .mine(id)
      .then((r) => setFeedbackGiven(Boolean(r.feedback)))
      .catch(() => setFeedbackGiven(null));
  }, [id, isAuthenticated, hasCompleted]);
  const isPaid = course?.pricingType === "paid" && Number(course?.price || 0) > 0;

  // Back from sign-up and log-in (?start=1): open a free class straight away, enrolling first.
  const [searchParams, setSearchParams] = useSearchParams();
  const startNow = searchParams.get("start") === "1";
  useEffect(() => {
    if (!startNow || !isAuthenticated || !course || !id) return;
    if (enrolled) {
      navigate(`/learn/${id}`, { replace: true });
    } else if (!isPaid) {
      enroll(id)
        .then(() => navigate(`/learn/${id}`, { replace: true }))
        .catch(() => setSearchParams({}, { replace: true }));
    } else {
      setSearchParams({}, { replace: true });
    }
  }, [startNow, isAuthenticated, course, id, enrolled, isPaid, enroll, navigate, setSearchParams]);

  // The student pays the course price and nothing else.
  const courseFee = Number(course?.price || 0);

  const formatPrice = (amount = 0, currency = "NGN") =>
    new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency,
      minimumFractionDigits: 0,
    }).format(amount);

  const handleEnroll = async () => {
    if (!isAuthenticated) {
      // New visitors sign up first, then come straight back here and start the class.
      if (id) rememberAfterLogin(`/courses/${id}?start=1`);
      navigate("/signup");
      return;
    }
    if (id) {
      try {
        await enroll(id);
        toast({
          title: "Enrolled!",
          description: `You've been enrolled in ${course?.title}`,
        });
        navigate(`/learn/${id}`);
      } catch (err: unknown) {
        toast({
          title: "Error",
          description: errorMessage(err, "Failed to enroll"),
          variant: "destructive",
        });
      }
    }
  };

  const openCheckoutModal = () => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }
    if (!id) return;
    
    if (course?.hasAccess) {
      navigate(`/learn/${id}`);
      return;
    }

    setCheckoutModalOpen(true);
  };

  const handleCheckout = async () => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }
    if (!id) return;
    setCheckingOut(true);
    try {
      const payment = await api.initializePayment(id);
      window.location.href = payment.authorizationUrl;
    } catch (err: unknown) {
      // User already has access (paid before, or enrollment exists) — refresh
      // and send them straight to the course instead of showing an error.
      if (
        errorMessage(err).toLowerCase().includes("already have access") ||
        errorMessage(err).toLowerCase().includes("already completed")
      ) {
        const { refreshFromServer } = useEnrollmentStore.getState();
        await refreshFromServer();
        navigate(`/learn/${id}`);
        return;
      }
      toast({
        title: "Checkout failed",
        description: errorMessage(err, "Unable to start payment"),
        variant: "destructive",
      });
      setCheckingOut(false);
    }
  };


  const toggleModule = (moduleId: string) => {
    setExpandedModules((prev) =>
      prev.includes(moduleId)
        ? prev.filter((m) => m !== moduleId)
        : [...prev, moduleId],
    );
  };

  const handleCurriculumLessonClick = () => {
    if (!course) return;
    if (enrolled) {
      navigate(`/learn/${course.id}`);
      return;
    }
    if (course.introVideoUrl) {
      setPreviewOpen(true);
      return;
    }
    toast({
      title: "Preview unavailable",
      description: "Enroll to start the full lesson video.",
    });
  };

  const handlePreviewAction = async () => {
    setPreviewOpen(false);
    if (isPaid) {
      openCheckoutModal();
      return;
    }
    await handleEnroll();
  };

  if (loading)
    return (
      <MainLayout>
        <div className="container py-8 space-y-6">
          <Skeleton className="h-64 rounded-xl" />
          <Skeleton className="h-8 w-96" />
          <Skeleton className="h-4 w-64" />
        </div>
      </MainLayout>
    );

  if (!course)
    return (
      <MainLayout>
        <div className="container py-20 text-center">
          <h2 className="text-2xl font-bold">Course not found</h2>
          <Button className="mt-4" onClick={() => navigate("/courses")}>
            Explore Academy
          </Button>
        </div>
      </MainLayout>
    );

  // The programme module this course is (if any), for text the admin has not filled in yet.
  const info = moduleContentFor(course.title, course.programmeModule);
  const outcomes = course.whatYouLearn.length > 0 ? course.whatYouLearn : info?.outcomes ?? [];
  const description =
    course.description?.trim() || course.shortDescription?.trim() || info?.description || "";
  const hasLessons = course.modules.some((m) => m.lessons.length > 0);
  // The module's full lesson count, even while some lessons are still being uploaded.
  const lessonCount = lessonTotal(totalLessons, info);
  // Lessons in the module's plan that are not on the system yet, listed after the uploaded ones.
  const upcomingLessons = info ? info.lessons.slice(totalLessons) : [];
  const isFreeClass = isFreeClassTitle(course.title);
  const isPaidEventpreneur = !isFreeClass && /eventpreneur/i.test(course.title);

  return (
    <MainLayout>
      {/* Hero */}
      <section className="bg-[#F7F6F3] py-10 text-foreground dark:bg-[#0F0F10] md:py-14">
        <div className="container grid grid-cols-1 gap-8 md:grid-cols-3">
          <div className="space-y-4 md:col-span-2">
            <p className="text-[12px] font-extrabold uppercase tracking-[0.14em] text-amber-700 dark:text-primary">
              {info ? `Module ${info.number}` : course.category}
              {course.level ? ` · ${course.level}` : ""}
            </p>
            <h1 className="text-3xl font-extrabold leading-tight md:text-[44px]">{course.title}</h1>
            {description && (
              <p className="max-w-2xl text-[16.5px] leading-relaxed text-muted-foreground">{description}</p>
            )}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
              {lessonCount > 0 && (
                <span className="flex items-center gap-1.5">
                  <BookOpen className="h-4 w-4" aria-hidden="true" />
                  {plural(lessonCount, "lesson")}
                </span>
              )}
              <span className="flex items-center gap-1.5">
                <Clock className="h-4 w-4" aria-hidden="true" />
                Learn at your own pace
              </span>
              {avgRating > 0 && (
                <span className="flex items-center gap-1">
                  <Star className="h-4 w-4 fill-primary text-primary" aria-hidden="true" />
                  {avgRating} ({plural(totalReviews, "review")})
                </span>
              )}
              <span>Taught by {SOEA_INSTRUCTOR.name}</span>
            </div>
            {isPaidEventpreneur && !enrolled && (
              <Link
                to="/free-class"
                className="inline-block rounded-full bg-primary px-4 py-1.5 text-sm font-bold text-primary-foreground hover:bg-primary/90"
              >
                Try Lesson 1 free
              </Link>
            )}
            {isFreeClass && !enrolled && (
              <p className="inline-block rounded-full bg-primary px-4 py-1.5 text-sm font-bold text-primary-foreground">
                This class is free. Start it today.
              </p>
            )}
          </div>
          <div className="flex flex-col gap-3">
            {enrolled ? (
              <Card className="bg-white dark:bg-[#151517] text-foreground">
                <CardContent className="p-6 space-y-4">
                  <h3 className="font-semibold">Your Progress</h3>
                  <Progress
                    value={progressPct}
                    className="h-2 [&>div]:bg-primary"
                  />
                  <p className="text-sm text-muted-foreground">
                    {completedLessons} of {plural(lessonCount, "lesson")} completed
                  </p>
                  <Button
                    className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold border-0 rounded-full"
                    onClick={() => navigate(`/learn/${course.id}`)}
                  >
                    {completedLessons > 0
                      ? "Continue Learning"
                      : "Start Learning"}
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <Card className="bg-white dark:bg-[#151517] text-foreground">
                <CardContent className="p-6 space-y-4">
                  <h3 className="text-2xl font-bold">
                    {isPaid
                      ? formatPrice(course.price, course.currency)
                      : "Free"}
                  </h3>
                  <Button
                    className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold border-0 rounded-full"
                    size="lg"
                    onClick={isPaid ? openCheckoutModal : handleEnroll}
                    disabled={checkingOut}
                  >
                    {isPaid ? (
                      <>
                        <CreditCard className="mr-2 h-4 w-4" />
                        {checkingOut ? "Opening checkout..." : "Checkout"}
                      </>
                    ) : (
                      "Enroll Now"
                    )}
                  </Button>
                  <p className="text-xs text-muted-foreground text-center">
                    {isPaid
                      ? "Secure Paystack checkout. Lifetime access after payment."
                      : "Full lifetime access"}
                  </p>
                  {isPaid && <PaystackFeeNote className="text-center" />}
                  {isPaid && !enrolled && <PayByTransfer scope={{ kind: "course", course }} />}
                  {isPaid && !enrolled && <SponsorCode className="mt-3" />}
                  {info && (
                    <p className="border-t border-border pt-3 text-center text-[13px] text-muted-foreground">
                      Or get all 11 modules with live virtual classes and mentorship in the{" "}
                      <Link to="/join" className="font-bold text-foreground underline">
                        Hybrid Programme
                      </Link>
                      .
                    </p>
                  )}
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </section>

      <div className="container py-8 md:py-10 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-8 md:space-y-10">
          {/* What You'll Learn */}
          {outcomes.length > 0 && (
            <section>
              <h2 className="mb-4 text-2xl font-extrabold">What you will learn</h2>
              <Card>
                <CardContent className="p-6">
                  <div className="grid gap-4 sm:grid-cols-2">
                    {outcomes.map((item, i) => (
                      <div key={i} className="flex gap-2.5 text-[15px] leading-relaxed">
                        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-amber-700 dark:text-primary" aria-hidden="true" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </section>
          )}

          {/* Curriculum */}
          <section>
            <h2 className="mb-4 text-2xl font-extrabold">Lessons</h2>
            {!hasLessons && info && (
              <ol className="mb-3 divide-y divide-border rounded-2xl border border-border bg-card">
                {info.lessons.map((title, i) => (
                  <li key={title} className="flex items-center gap-3 px-4 py-3 text-[15px]">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-bold">
                      {i + 1}
                    </span>
                    <span className="flex-1">{title}</span>
                  </li>
                ))}
              </ol>
            )}
            <div className="space-y-3">
              {course.modules.map((mod) => (
                <Card key={mod.id}>
                  <button
                    className="w-full p-4 flex items-center justify-between text-left hover:bg-muted/50 transition-colors rounded-lg"
                    onClick={() => toggleModule(mod.id)}
                    aria-expanded={expandedModules.includes(mod.id)}
                  >
                    <div>
                      <h3 className="font-semibold text-sm">
                        {course.modules.length > 1 ? `Part ${mod.order}: ` : ""}{mod.title}
                      </h3>
                      <p className="text-xs text-muted-foreground">
                        {plural(mod.lessons.length, "lesson")}
                        {mod.quizId ? " • 1 quiz" : ""}
                      </p>
                    </div>
                    {expandedModules.includes(mod.id) ? (
                      <ChevronUp className="h-4 w-4" />
                    ) : (
                      <ChevronDown className="h-4 w-4" />
                    )}
                  </button>
                  {expandedModules.includes(mod.id) && (
                    <div className="px-4 pb-4 space-y-2">
                      {mod.lessons.map((lesson) => (
                        <button
                          key={lesson.id}
                          type="button"
                          onClick={handleCurriculumLessonClick}
                          className="w-full flex items-center gap-3 p-2 rounded-md hover:bg-muted/50 text-sm text-left"
                        >
                          {lesson.locked ? (
                            <Lock className="h-4 w-4 text-muted-foreground" />
                          ) : lesson.type === "video" ? (
                            <Play className="h-4 w-4 text-muted-foreground" />
                          ) : lesson.type === "reading" ? (
                            <FileText className="h-4 w-4 text-muted-foreground" />
                          ) : (
                            <BookOpen className="h-4 w-4 text-muted-foreground" />
                          )}
                          <span className="flex-1">{lesson.title}</span>
                          <span className="text-xs text-muted-foreground">
                            {enrolled ? lesson.duration : "Preview"}
                          </span>
                        </button>
                      ))}
                      {mod.quizId && (
                        <div className="flex items-center gap-3 p-2 rounded-md hover:bg-muted/50 text-sm text-accent font-medium">
                          <CheckCircle2 className="h-4 w-4" />
                          <span>Quiz: 10 questions, 80% to pass</span>
                        </div>
                      )}
                    </div>
                  )}
                </Card>
              ))}
            </div>
            {hasLessons && upcomingLessons.length > 0 && (
              <ol
                start={totalLessons + 1}
                className="mt-3 divide-y divide-border rounded-2xl border border-dashed border-border bg-card/60"
              >
                {upcomingLessons.map((title, i) => (
                  <li key={title} className="flex items-center gap-3 px-4 py-3 text-[15px] text-muted-foreground">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-bold">
                      {totalLessons + i + 1}
                    </span>
                    <span className="flex-1">{title}</span>
                  </li>
                ))}
              </ol>
            )}
          </section>

          {/* Reviews */}
          <section>
            <h2 className="text-xl font-bold mb-4">
              Student Reviews
              {avgRating > 0 && (
                <span className="ml-3 text-base font-normal text-muted-foreground">
                  ⭐ {avgRating} ({plural(totalReviews, "review")})
                </span>
              )}
            </h2>

            {isAuthenticated && hasCompleted && feedbackGiven === false && id && (
              <div className="mb-6">
                <FeedbackForm
                  compact
                  courseId={id}
                  courseName={course.title}
                  onDone={async (input) => {
                    setFeedbackGiven(true);
                    // The rating also shows in the public reviews, with their optional comment.
                    if (!hasReviewed) {
                      try {
                        await api.submitReview(id, input.rating, input.comments || input.mostUseful);
                        setHasReviewed(true);
                        const data = await api.getCourseReviews(id);
                        setReviews(data.reviews ?? []);
                        setAvgRating(data.avgRating ?? 0);
                        setTotalReviews(data.totalReviews ?? 0);
                      } catch {
                        /* the feedback is saved; the public review is a bonus */
                      }
                    }
                    toast({ title: "Thank you!", description: "Your certificate is ready in My Learning." });
                  }}
                />
              </div>
            )}

            {isAuthenticated && hasReviewed && (
              <Card className="mb-6 border-emerald-200 bg-emerald-50">
                <CardContent className="p-4 text-sm text-emerald-700 flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4" /> You have already reviewed
                  this course.
                </CardContent>
              </Card>
            )}

            <div className="space-y-4">
              {reviews.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No reviews yet.
                  {hasCompleted ? " Be the first to review!" : ""}
                </p>
              ) : (
                reviews.map((review) => (
                  <Card key={review.id}>
                    <CardContent className="p-4 flex gap-4">
                      {review.User?.avatar ? (
                        <img src={review.User.avatar} alt="" className="h-10 w-10 flex-none rounded-full object-cover" />
                      ) : (
                        <span
                          aria-hidden="true"
                          className="flex h-10 w-10 flex-none items-center justify-center rounded-full bg-primary/20 text-sm font-extrabold text-foreground"
                        >
                          {(review.User?.name || "L")
                            .split(/\s+/)
                            .map((w) => w[0])
                            .slice(0, 2)
                            .join("")
                            .toUpperCase()}
                        </span>
                      )}
                      <div className="space-y-1 flex-1">
                        <div className="flex items-center justify-between">
                          <span className="font-medium text-sm">
                            {review.User?.name}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {new Date(review.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                          </span>
                        </div>
                        <div className="flex gap-0.5">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <Star
                              key={s}
                              className={`h-3.5 w-3.5 ${
                                s <= review.rating
                                  ? "fill-primary text-primary"
                                  : "text-muted-foreground"
                              }`}
                            />
                          ))}
                        </div>
                        {review.comment && (
                          <p className="text-sm text-muted-foreground">
                            {review.comment}
                          </p>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </section>
        </div>

        {/* Instructor sidebar */}
        <div className="space-y-6">
          <Card>
            <CardContent className="space-y-3 p-6 text-center">
              <img
                src={SOEA_INSTRUCTOR.avatar}
                alt=""
                className="mx-auto h-20 w-20 rounded-full border border-border bg-white object-cover"
              />
              <h3 className="font-bold">{SOEA_INSTRUCTOR.name}</h3>
              <p className="text-sm font-semibold text-amber-700 dark:text-primary">{SOEA_INSTRUCTOR.title}</p>
              <p className="text-sm text-muted-foreground">{SOEA_INSTRUCTOR.bio}</p>
            </CardContent>
          </Card>
          {info && (
            <div className="rounded-3xl bg-[#0B0B0C] p-6 text-white">
              <p className="text-xs font-extrabold uppercase tracking-wide text-primary">Hybrid Programme</p>
              <h3 className="mt-2 text-lg font-extrabold">This module is part of the 2027 Hybrid Programme</h3>
              <p className="mt-2 text-[14.5px] text-zinc-300">
                Get all 11 modules, live virtual classes and practical sessions, mentorship, Town Halls and
                official SOEA certification. From ₦350,000, payable monthly.
              </p>
              <Link
                to="/join"
                className="mt-4 inline-block rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground"
              >
                See the programme
              </Link>
            </div>
          )}
        </div>
      </div>

      <Dialog open={checkoutModalOpen} onOpenChange={setCheckoutModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Payment Summary</DialogTitle>
            <DialogDescription>
              Confirm before continuing to payment.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="flex justify-between items-center text-sm">
              <span className="text-muted-foreground">{course.title}</span>
              <span className="font-medium">
                {course.currency} {courseFee.toLocaleString()}
              </span>
            </div>
            <div className="border-t pt-4 flex justify-between items-center">
              <span className="font-bold text-lg">Total</span>
              <span className="font-bold text-lg text-primary">
                {course.currency} {courseFee.toLocaleString()}
              </span>
            </div>
          </div>
          <Button
            className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold border-0 rounded-full"
            size="lg"
            onClick={handleCheckout}
            disabled={checkingOut}
          >
            <CreditCard className="mr-2 h-4 w-4" />
            {checkingOut
              ? "Processing..."
              : `Pay ${course.currency} ${courseFee.toLocaleString()}`}
          </Button>
          <PaystackFeeNote className="text-center" />
        </DialogContent>
      </Dialog>

      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent className="sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle>{course.title} Preview</DialogTitle>
            <DialogDescription>
              Enroll and start the course to watch the full lesson videos.
            </DialogDescription>
          </DialogHeader>
          <VideoPreview
            url={course.introVideoUrl || ""}
            title={`${course.title} preview`}
            className="w-full rounded-lg aspect-video bg-black"
            autoLoad
          />
          <Button
            className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold border-0 rounded-full"
            onClick={handlePreviewAction}
            disabled={checkingOut}
          >
            {isPaid ? "Checkout" : "Enroll Now"}
          </Button>
        </DialogContent>
      </Dialog>
    </MainLayout>
  );
};

export default CourseDetail;
