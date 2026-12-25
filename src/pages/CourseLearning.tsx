import { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Circle,
  Play,
  Menu,
  X,
  Lock,
  Trophy,
  Award,
  BookOpenCheck,
  Mic,
  MicOff,
  FileText,
  Download,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { api } from "@/services/api";
import { useEnrollmentStore } from "@/stores/enrollmentStore";
import { useToast } from "@/hooks/use-toast";
import type { Course } from "@/types";
import VideoPreview from "@/components/video/VideoPreview";

const CourseLearning = () => {
  const { courseId } = useParams<{ courseId: string }>();
  const [course, setCourse] = useState<Course | null>(null);
  const [currentLessonId, setCurrentLessonId] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(
    () => typeof window === "undefined" || window.innerWidth >= 768,
  );
  const [loading, setLoading] = useState(true);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);
  const navigate = useNavigate();
  const { toast } = useToast();

  const {
    enrolledCourses,
    isEnrolled,
    completeLesson,
    isLessonCompleted,
    completeModule,
    isModuleCompleted,
    getEnrolledCourse,
    refreshFromServer,
  } = useEnrollmentStore();

  useEffect(() => {
    if (!courseId) return;
    let active = true;
    (async () => {
      const [, c] = await Promise.all([
        refreshFromServer(),
        api.getCourseById(courseId),
      ]);
      if (!active) return;
      const canAccess =
        Boolean(c?.hasAccess) ||
        useEnrollmentStore.getState().isEnrolled(courseId);
      if (!canAccess) {
        navigate(`/courses/${courseId}`);
        return;
      }
      if (c) {
        setCourse(c);
        const enrollment = useEnrollmentStore.getState().getEnrolledCourse(courseId);
        let firstIncomplete: string | null = null;
        for (const mod of c.modules) {
          for (const les of mod.lessons) {
            if (!enrollment?.completedLessons.includes(les.id)) {
              firstIncomplete = les.id;
              break;
            }
          }
          if (firstIncomplete) break;
        }
        // A finished course opens on the Congratulations screen (Get my certificate);
        // the lessons stay one tap away in the side list.
        const finished =
          !firstIncomplete &&
          Boolean(enrollment?.isCompleted) &&
          c.modules.some((m) => m.lessons.length > 0);
        setCurrentLessonId(
          finished ? null : firstIncomplete || c.modules[0]?.lessons[0]?.id || null,
        );
      }
      setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [courseId, navigate, refreshFromServer, getEnrolledCourse]);

  const allLessons = useMemo(
    () => course?.modules.flatMap((m) => m.lessons) ?? [],
    [course],
  );
  const currentLesson = allLessons.find((l) => l.id === currentLessonId);
  const currentIndex = allLessons.findIndex((l) => l.id === currentLessonId);
  const enrollment = courseId ? getEnrolledCourse(courseId) : undefined;
  const completedCount = enrollment?.completedLessons.length ?? 0;
  const progressPct =
    allLessons.length > 0
      ? Math.round((completedCount / allLessons.length) * 100)
      : 0;
  const allLessonsComplete =
    allLessons.length > 0 && completedCount === allLessons.length;
  const quizModules = course?.modules.filter((m) => m.quizId) ?? [];
  const hasQuizzes = quizModules.length > 0;
  // A course with no lessons yet shows "being prepared", even if a quiz is attached,
  // so learners are never sent to a quiz before there is anything to learn.
  const hasNoContent = !loading && course && allLessons.length === 0;
  
  const [isVideoEnded, setIsVideoEnded] = useState(false);
  useEffect(() => {
    setIsVideoEnded(currentLesson?.type !== "video");
  }, [currentLesson?.id, currentLesson?.type]);

  useEffect(() => {
    const handleMessage = (e: MessageEvent) => {
      if (e.data && typeof e.data === "string") {
        try {
          const data = JSON.parse(e.data);
          if (data.event === "infoDelivery" && data.info?.playerState === 0) {
            setIsVideoEnded(true);
          }
        } catch {
      // Autoplay was blocked; the learner can press play.
    }
      }
    };
    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, []);

  // ── Expose video controls globally (same pattern as frontend VideoPlayer) ──
  useEffect(() => {
    window.videoControls = {
      play: () => {
        videoRef.current?.play();
      },
      pause: () => {
        videoRef.current?.pause();
      },
      rewind: () => {
        if (videoRef.current)
          videoRef.current.currentTime = Math.max(
            0,
            videoRef.current.currentTime - 10,
          );
      },
      forward: () => {
        if (videoRef.current)
          videoRef.current.currentTime = Math.min(
            videoRef.current.duration || 0,
            videoRef.current.currentTime + 10,
          );
      },
      mute: () => {
        if (videoRef.current) videoRef.current.muted = true;
      },
      unmute: () => {
        if (videoRef.current) videoRef.current.muted = false;
      },
      volumeUp: () => {
        if (videoRef.current)
          videoRef.current.volume = Math.min(1, videoRef.current.volume + 0.1);
      },
      volumeDown: () => {
        if (videoRef.current)
          videoRef.current.volume = Math.max(0, videoRef.current.volume - 0.1);
      },
      restart: () => {
        if (videoRef.current) {
          videoRef.current.currentTime = 0;
          videoRef.current.play();
        }
      },
    };
    return () => {
      delete window.videoControls;
    };
  }, []);

  const isModuleUnlocked = (moduleIndex: number) => {
    if (moduleIndex === 0) return true;
    const prevModule = course?.modules[moduleIndex - 1];
    if (!prevModule) return true;
    return prevModule.lessons.every((l) =>
      enrollment?.completedLessons.includes(l.id),
    );
  };

  const currentIndexRef = useRef(currentIndex);
  const allLessonsRef = useRef(allLessons);
  const courseIdRef = useRef(courseId);
  const navigateRef = useRef(navigate);
  useEffect(() => {
    navigateRef.current = navigate;
  }, [navigate]);

  const courseRef = useRef(course);
  const enrollmentRef = useRef(enrollment);
  const currentLessonIdRef = useRef(currentLessonId);

  const currentLessonRef = useRef(currentLesson);
  useEffect(() => {
    currentLessonRef.current = currentLesson;
  }, [currentLesson]);

  useEffect(() => {
    currentLessonIdRef.current = currentLessonId;
  }, [currentLessonId]);
  useEffect(() => {
    currentLessonRef.current = currentLesson;
  }, [currentLesson]);

  useEffect(() => {
    currentIndexRef.current = currentIndex;
  }, [currentIndex]);
  useEffect(() => {
    allLessonsRef.current = allLessons;
  }, [allLessons]);
  useEffect(() => {
    courseIdRef.current = courseId;
  }, [courseId]);
  useEffect(() => {
    courseRef.current = course;
  }, [course]);
  useEffect(() => {
    enrollmentRef.current = enrollment;
  }, [enrollment]);
  useEffect(() => {
    currentLessonIdRef.current = currentLessonId;
  }, [currentLessonId]);

  const handleMarkComplete = useCallback(() => {
    const cId = courseIdRef.current;
    const lessonId = currentLessonIdRef.current;
    const c = courseRef.current;
    const enroll = enrollmentRef.current;
    const idx = currentIndexRef.current;
    const lessons = allLessonsRef.current;
    if (!cId || !lessonId || !c) return;
    completeLesson(cId, lessonId);
    const currentModule = c.modules.find((m) =>
      m.lessons.some((l) => l.id === lessonId),
    );
    if (currentModule) {
      const allDone = currentModule.lessons.every(
        (l) =>
          l.id === lessonId ||
          (enroll?.completedLessons.includes(l.id) ?? false),
      );
      if (allDone) {
        completeModule(cId, currentModule.id);
      } else {
        toast({
          title: "Lesson Complete! ✓",
          description: "Great progress! Keep going.",
        });
      }
    }
    if (idx < lessons.length - 1) {
      setCurrentLessonId(lessons[idx + 1].id);
    }
  }, [completeLesson, completeModule, toast]);

  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    window.videoControls = {
      play: () => {
        if (videoRef.current) {
          videoRef.current.play();
        } else if (iframeRef.current) {
          iframeRef.current.contentWindow?.postMessage(
            '{"event":"command","func":"playVideo","args":""}',
            "*",
          );
        }
      },
      pause: () => {
        if (videoRef.current) {
          videoRef.current.pause();
        } else if (iframeRef.current) {
          iframeRef.current.contentWindow?.postMessage(
            '{"event":"command","func":"pauseVideo","args":""}',
            "*",
          );
        }
      },
      rewind: () => {
        if (videoRef.current)
          videoRef.current.currentTime = Math.max(
            0,
            videoRef.current.currentTime - 10,
          );
      },
      forward: () => {
        if (videoRef.current)
          videoRef.current.currentTime = Math.min(
            videoRef.current.duration || 0,
            videoRef.current.currentTime + 10,
          );
      },
      mute: () => {
        if (videoRef.current) videoRef.current.muted = true;
      },
      unmute: () => {
        if (videoRef.current) videoRef.current.muted = false;
      },
      volumeUp: () => {
        if (videoRef.current)
          videoRef.current.volume = Math.min(1, videoRef.current.volume + 0.1);
      },
      volumeDown: () => {
        if (videoRef.current)
          videoRef.current.volume = Math.max(0, videoRef.current.volume - 0.1);
      },
      restart: () => {
        if (videoRef.current) {
          videoRef.current.currentTime = 0;
          videoRef.current.play();
        }
      },
    };
    return () => {
      delete window.videoControls;
    };
  }, []);

  const handleNextLesson = useCallback(() => {
    const idx = currentIndexRef.current;
    const lessons = allLessonsRef.current;
    const c = courseRef.current;
    const cId = courseIdRef.current;

    if (idx < lessons.length - 1) {
      // There is a next video/text lesson
      const next = lessons[idx + 1];
      setCurrentLessonId(next.id);
    } else {
      // No more lessons — check if there is a quiz
      const quizModule = c?.modules.find((m) => m.quizId);
      if (quizModule?.quizId) {
        navigateRef.current(`/learn/${cId}/quiz/${quizModule.quizId}`);
      }
      // Last lesson and no quiz: show the Congratulations screen.
      else setCurrentLessonId(null);
    }
  }, []);

  const handlePrevLesson = useCallback(() => {
    const idx = currentIndexRef.current;
    const lessons = allLessonsRef.current;

    if (idx > 0) {
      const prev = lessons[idx - 1];
      setCurrentLessonId(prev.id);
    }
    // Already on the first lesson; nothing to go back to.
  }, []);

  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center text-muted-foreground">
        Loading...
      </div>
    );
  if (!course)
    return (
      <div className="min-h-screen flex items-center justify-center">
        Course not found
      </div>
    );

  return (
    <div className="min-h-screen flex flex-col">
      <header className="h-14 border-b bg-card flex items-center px-4 gap-4 shrink-0">
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="md:hidden"
          aria-label="Toggle sidebar"
        >
          {sidebarOpen ? (
            <X className="h-5 w-5" />
          ) : (
            <Menu className="h-5 w-5" />
          )}
        </button>
        <Link
          to={`/courses/${courseId}`}
          className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
        >
          <ChevronLeft className="h-4 w-4" />
          <span className="hidden sm:inline">Back to course</span>
        </Link>
        <h1 className="text-sm font-medium truncate flex-1">{course.title}</h1>
        <div className="flex items-center gap-3">
          <Progress
            value={progressPct}
            className="w-24 h-2 hidden sm:block [&>div]:bg-primary"
          />
          <span className="text-xs text-muted-foreground">{progressPct}%</span>

          {/* <button
            onClick={() => {
              if (!isSupported) {
                toast({
                  title: "Not supported",
                  description:
                    "Voice commands are not supported on this browser.",
                  variant: "destructive",
                });
                return;
              }
            }}
            className={`flex items-center gap-1.5 px-2 py-1 rounded-lg text-xs font-medium transition-colors ${
              !isSupported
                ? "bg-muted text-muted-foreground opacity-50 cursor-not-allowed"
                : voiceEnabled && isListening
                  ? "bg-primary/20 text-accent animate-pulse"
                  : "bg-muted text-muted-foreground hover:text-foreground"
            }`}
          >
            {voiceEnabled && isListening ? (
              <Mic className="h-3.5 w-3.5" />
            ) : (
              <MicOff className="h-3.5 w-3.5" />
            )}
            <span className="hidden sm:inline">
              {!isSupported
                ? "Not supported"
                : voiceEnabled && isListening
                  ? "Listening"
                  : "Tap to enable voice"}
            </span>
          </button> */}
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {!hasNoContent && (
          <aside
            className={`${sidebarOpen ? "w-80" : "w-0"} border-r bg-card overflow-y-auto transition-all duration-300 shrink-0 ${sidebarOpen ? "block" : "hidden"} md:block`}
          >
            <div className="p-4 space-y-4">
              {course.modules.map((mod, modIdx) => {
                const unlocked = isModuleUnlocked(modIdx);
                const modComplete = courseId
                  ? isModuleCompleted(courseId, mod.id)
                  : false;
                const isQuizOnlyModule =
                  mod.lessons.length === 0 && !!mod.quizId;
                // A quiz opens only once its lessons are done. A quiz on its own
                // (no lessons in its section) opens once every lesson in the course is done.
                const quizReady = isQuizOnlyModule
                  ? allLessonsComplete
                  : mod.lessons.every((l) =>
                      courseId ? isLessonCompleted(courseId, l.id) : false,
                    );
                return (
                  <div key={mod.id}>
                    <div className="flex items-center gap-2 mb-2">
                      {modComplete ? (
                        <CheckCircle2 className="h-4 w-4 text-accent" />
                      ) : unlocked ? (
                        <Circle className="h-4 w-4 text-muted-foreground" />
                      ) : (
                        <Lock className="h-4 w-4 text-muted-foreground" />
                      )}
                      <h3
                        className={`text-xs font-semibold uppercase tracking-wider ${!unlocked ? "text-muted-foreground" : ""}`}
                      >
                        {mod.title}
                      </h3>
                    </div>
                    <div className="ml-6 space-y-0.5">
                      {mod.lessons.map((lesson) => {
                        const completed = courseId
                          ? isLessonCompleted(courseId, lesson.id)
                          : false;
                        const isActive = lesson.id === currentLessonId;
                        return (
                          <button
                            key={lesson.id}
                            onClick={() => {
                              setCurrentLessonId(lesson.id);
                              if (window.innerWidth < 768)
                                setSidebarOpen(false);
                            }}
                            className={`w-full text-left flex items-center gap-2 p-2 rounded-md text-xs transition-colors ${
                              isActive
                                ? "bg-primary/10 text-accent font-medium"
                                : "hover:bg-muted"
                            }`}
                          >
                            {completed ? (
                              <CheckCircle2 className="h-3.5 w-3.5 text-accent shrink-0" />
                            ) : (
                              <Play className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                            )}
                            <span className="truncate flex-1">
                              {lesson.title}
                            </span>
                            <span className="text-muted-foreground">
                              {lesson.duration}
                            </span>
                          </button>
                        );
                      })}
                      {mod.quizId && (
                        <button
                          disabled={!unlocked || !quizReady}
                          onClick={() => {
                            if (!unlocked) {
                              toast({ title: "Module Locked", description: "Please complete previous modules first.", variant: "destructive" });
                              return;
                            }
                            if (!quizReady) {
                              toast({ title: "Lessons not finished", description: "Please finish the lessons before you take the quiz.", variant: "destructive" });
                              return;
                            }
                            if (mod.quizId) {
                              navigate(`/learn/${courseId}/quiz/${mod.quizId}`);
                            } else {
                              toast({ title: "No Quiz", description: "This module does not have a quiz.", variant: "destructive" });
                            }
                          }}
                          className={`w-full text-left flex items-center gap-2 p-2 rounded-md text-xs transition-colors ${
                            unlocked && quizReady
                              ? "hover:bg-muted text-accent font-medium"
                              : "opacity-50 cursor-not-allowed"
                          }`}
                        >
                          <Trophy className="h-3.5 w-3.5 shrink-0" />
                          <span className="truncate">
                            {isQuizOnlyModule ? mod.title : "Take Quiz"}
                          </span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </aside>
        )}

        <main className="flex-1 overflow-y-auto">
          {hasNoContent ? (
            <div className="flex items-center justify-center min-h-full p-8">
              <div className="text-center space-y-4 max-w-md">
                <div className="h-20 w-20 rounded-full bg-muted flex items-center justify-center mx-auto">
                  <BookOpenCheck className="h-10 w-10 text-muted-foreground" />
                </div>
                <h2 className="text-2xl font-bold">You're enrolled!</h2>
                <p className="text-muted-foreground">
                  Content for{" "}
                  <span className="font-medium text-foreground">
                    {course.title}
                  </span>{" "}
                  is being prepared. Check back soon.
                </p>
                <div className="flex gap-3 justify-center pt-2">
                  <Link to="/my-learning">
                    <Button variant="outline">My Learning</Button>
                  </Link>
                  <Link to="/courses">
                    <Button variant="outline">Explore Academy</Button>
                  </Link>
                </div>
              </div>
            </div>
          ) : !currentLesson && hasQuizzes && allLessonsComplete && !enrollment?.isCompleted ? (
            <div className="flex items-center justify-center min-h-full p-8">
              <div className="text-center space-y-6 max-w-md">
                <div className="h-20 w-20 rounded-full bg-primary flex items-center justify-center mx-auto">
                  <Trophy className="h-10 w-10 text-white" />
                </div>
                <h2 className="text-3xl font-bold">Ready for your quiz</h2>
                <p className="text-muted-foreground">
                  Choose a module quiz to continue this course.
                </p>
                <div className="grid gap-2">
                  {quizModules.map((mod) => (
                    <Button
                      key={mod.id}
                      className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold border-0 rounded-full"
                      onClick={() =>
                        navigate(`/learn/${courseId}/quiz/${mod.quizId}`)
                      }
                    >
                      {mod.lessons.length === 0 ? mod.title : "Take Quiz"}
                    </Button>
                  ))}
                </div>
              </div>
            </div>
          ) : currentLesson ? (
            <div className="p-6 max-w-4xl mx-auto space-y-6">
              {currentLesson.type === "video" && currentLesson.videoUrl
                ? (
                  <VideoPreview
                    key={currentLesson.id}
                    ref={videoRef}
                    iframeRef={iframeRef}
                    url={currentLesson.videoUrl}
                    title={currentLesson.title}
                    poster={course?.thumbnail}
                    className="w-full aspect-video rounded-xl bg-black"
                    controlsList="nodownload noplaybackrate noremoteplayback"
                    watermark
                    onEnded={() => setIsVideoEnded(true)}
                  />
                )
                : null}

              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Badge variant="secondary">{currentLesson.type}</Badge>
                  <span className="text-sm text-muted-foreground">
                    {currentLesson.duration}
                  </span>
                </div>
                <h2 className="text-2xl font-bold">{currentLesson.title}</h2>
                <p className="text-muted-foreground whitespace-pre-wrap">
                  {currentLesson.description}
                </p>
              </div>

              {/* Resources Section */}
              {(currentLesson.documentUrl || currentLesson.transcriptUrl) && (
                <div className="pt-4 space-y-3 border-t">
                  <h3 className="text-lg font-semibold">Resources</h3>
                  <div className="flex flex-wrap gap-3">
                    {currentLesson.documentUrl && (
                      <a
                        href={currentLesson.documentUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2 border rounded-lg text-sm font-medium hover:bg-muted transition-colors"
                      >
                        <FileText className="h-4 w-4 text-blue-500" />
                        Learning Document
                        <Download className="h-3.5 w-3.5 ml-1 text-muted-foreground" />
                      </a>
                    )}
                    {currentLesson.transcriptUrl && (
                      <a
                        href={currentLesson.transcriptUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2 border rounded-lg text-sm font-medium hover:bg-muted transition-colors"
                      >
                        <FileText className="h-4 w-4 text-emerald-500" />
                        Video Transcript
                        <Download className="h-3.5 w-3.5 ml-1 text-muted-foreground" />
                      </a>
                    )}
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t">
                <Button
                  variant="outline"
                  disabled={currentIndex === 0}
                  onClick={() =>
                    currentIndex > 0 &&
                    setCurrentLessonId(allLessons[currentIndex - 1].id)
                  }
                  className="gap-2"
                >
                  <ChevronLeft className="h-4 w-4" /> Previous
                </Button>
                {courseId && !isLessonCompleted(courseId, currentLesson.id) ? (
                  <Button
                    className="order-first w-full sm:order-none sm:w-auto bg-primary hover:bg-primary/90 text-primary-foreground font-bold border-0 rounded-full gap-2"
                    onClick={handleMarkComplete}
                    disabled={!isVideoEnded}
                  >
                    <CheckCircle2 className="h-4 w-4" /> Mark as Complete
                  </Button>
                ) : (
                  <Badge variant="secondary" className="order-first sm:order-none gap-1 px-3 py-1">
                    <CheckCircle2 className="h-3 w-3 text-accent" />{" "}
                    Completed
                  </Badge>
                )}
                <Button
                  variant="outline"
                  disabled={currentIndex === allLessons.length - 1}
                  onClick={() =>
                    currentIndex < allLessons.length - 1 &&
                    setCurrentLessonId(allLessons[currentIndex + 1].id)
                  }
                  className="gap-2"
                >
                  Next <ChevronRight className="h-4 w-4" />
                </Button>
              </div>

              {allLessonsComplete && (
                <div className="rounded-xl bg-gradient-to-br from-black via-gray-900 to-black p-6 text-white text-center space-y-3">
                  <Trophy className="h-8 w-8 mx-auto text-primary" />
                  <p className="font-bold text-lg">All lessons completed! 🎉</p>
                  <p className="text-sm opacity-80">
                    You can rewatch any video by clicking it in the sidebar.
                  </p>
                  {course.modules.some((m) => m.quizId) && (
                    <Button
                      className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold border-0 rounded-full"
                      onClick={() => {
                        const lq = course.modules.filter((m) => m.quizId).pop();
                        if (lq?.quizId)
                          navigate(`/learn/${courseId}/quiz/${lq.quizId}`);
                      }}
                    >
                      Take Final Quiz
                    </Button>
                  )}
                  {(enrollment?.isCompleted || !course.modules.some((m) => m.quizId)) && (
                    <>
                      <Link to={`/certificate/${courseId}`}>
                        <Button className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold border-0 rounded-full">
                          <Award className="mr-2 h-4 w-4" aria-hidden="true" /> Get my certificate
                        </Button>
                      </Link>
                      <p className="text-xs opacity-70">Share a quick review first, then your certificate is ready to save.</p>
                    </>
                  )}
                  <div className="flex gap-3 justify-center pt-1">
                    <Link to="/my-learning">
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-foreground"
                      >
                        My Learning
                      </Button>
                    </Link>
                    <Link to="/courses">
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-foreground"
                      >
                        Explore Academy
                      </Button>
                    </Link>
                  </div>
                </div>
              )}
            </div>
          ) : allLessonsComplete ? (
            <div className="flex items-center justify-center min-h-full p-8">
              <div className="text-center space-y-6 max-w-md">
                <div className="h-20 w-20 rounded-full bg-primary flex items-center justify-center mx-auto">
                  <Trophy className="h-10 w-10 text-white" />
                </div>
                <h2 className="text-3xl font-bold">Congratulations! 🎉</h2>
                <p className="text-muted-foreground">
                  You've completed all lessons in this course.
                </p>
                {enrollment?.isCompleted || !course.modules.some((m) => m.quizId) ? (
                  <div className="space-y-2">
                    <Link to={`/certificate/${courseId}`}>
                      <Button
                        size="lg"
                        className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold border-0 rounded-full"
                      >
                        <Award className="mr-2 h-5 w-5" /> Get my certificate
                      </Button>
                    </Link>
                    <p className="text-sm text-muted-foreground">
                      Share a quick review first, then your certificate is ready to save.
                    </p>
                  </div>
                ) : course.modules.some((m) => m.quizId) && (
                  <Button
                    className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold border-0 rounded-full"
                    size="lg"
                    onClick={() => {
                      const lq = course.modules.filter((m) => m.quizId).pop();
                      if (lq?.quizId)
                        navigate(`/learn/${courseId}/quiz/${lq.quizId}`);
                    }}
                  >
                    Take Final Quiz
                  </Button>
                )}
                <div className="flex gap-3 justify-center">
                  <Link to="/my-learning">
                    <Button variant="outline">My Learning</Button>
                  </Link>
                </div>
              </div>
            </div>
          ) : null}
        </main>
      </div>
    </div>
  );
};

export default CourseLearning;
