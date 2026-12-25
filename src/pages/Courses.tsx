import { useState, useEffect, useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Search } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import MainLayout from "@/components/layouts/MainLayout";
import SponsorCode from "@/components/SponsorCode";
import { api } from "@/services/api";
import type { Course } from "@/types";
import { FACULTIES } from "@/lib/faculties";
import { COMING_SOON_MODULES, isFreeClassTitle, lessonTotal, moduleContentFor } from "@/lib/moduleContent";
import { plural } from "@/lib/plural";

const naira = (n: number) => `₦${Math.round(n).toLocaleString("en-NG")}`;

/** Faculty filters: the faculties that have courses, then Free. */
const FILTERS = [
  ...FACULTIES.filter((f) => f.modules.length > 0).map((f) => f.title),
  "Free class",
];

const CourseTile = ({ course }: { course: Course }) => {
  const n = course.programmeModule ?? null;
  const info = moduleContentFor(course.title, n);
  const lessons = lessonTotal(
    course.modules.reduce((sum, m) => sum + m.lessons.length, 0),
    info,
  );
  const soon = n != null && COMING_SOON_MODULES.includes(n);
  const free = course.pricingType !== "paid";
  return (
    <article className="group flex flex-col overflow-hidden rounded-[20px] border border-[#E7E4DC] bg-white transition-shadow hover:shadow-lg">
      <Link to={`/courses/${course.id}`} className="relative block aspect-[16/10] bg-[#141414]" tabIndex={-1} aria-hidden="true">
        <img
          src={course.thumbnail}
          alt=""
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          onError={(e) => (e.currentTarget.style.visibility = "hidden")}
        />
        <span className="absolute bottom-3 left-3 rounded-full bg-black/70 px-2.5 py-1 text-[11.5px] font-extrabold tracking-[0.14em] text-primary">
          {n ? `MODULE ${n}` : "FREE CLASS"}
        </span>
        <span
          className={`absolute right-3 top-3 rounded-full px-2.5 py-1 text-[12px] font-extrabold text-[#141414] ${
            soon ? "bg-[#E7E4DC]" : "bg-primary"
          }`}
        >
          {soon ? "Coming soon" : free ? "Free" : "Available"}
        </span>
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-[18px]">
        <p className="text-[12px] font-bold uppercase tracking-[0.08em] text-[#7A5A00]">{course.category}</p>
        <h3 className="text-[18px] font-extrabold leading-snug text-[#141414]">
          <Link to={`/courses/${course.id}`} className="hover:underline">
            {course.title}
          </Link>
        </h3>
        <p className="text-[13.5px] text-[#5C5A55]">
          {[
            lessons > 0 ? plural(lessons, "lesson") : "",
            course.modules.some((m) => m.quizId) || n ? "quiz" : "",
            "certificate",
          ]
            .filter(Boolean)
            .join(" · ")}
        </p>
        <div className="mt-auto flex items-center justify-between pt-2.5">
          <span className="text-[18px] font-black text-[#141414]">{free ? "Free" : naira(course.price)}</span>
          <Link
            to={`/courses/${course.id}`}
            className="border-b-2 border-primary text-[14px] font-extrabold text-[#141414]"
            aria-label={`View course: ${course.title}`}
          >
            View course
          </Link>
        </div>
      </div>
    </article>
  );
};

const Courses = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [allCourses, setAllCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState(searchParams.get("q") || "");
  const [category, setCategory] = useState(searchParams.get("category") || "");

  useEffect(() => {
    setLoading(true);
    api
      .getCourses()
      .then(setAllCourses)
      .catch(() => setAllCourses([]))
      .finally(() => setLoading(false));
  }, []);

  // Keep ?code= (sponsor codes) and set ?q= / ?category= for sharing a filtered list.
  const updateParams = (next: { q?: string; category?: string }) => {
    const params = new URLSearchParams(searchParams);
    const q = next.q ?? query;
    const cat = next.category ?? category;
    if (q) params.set("q", q);
    else params.delete("q");
    if (cat) params.set("category", cat);
    else params.delete("category");
    setSearchParams(params, { replace: true });
  };

  const sorted = useMemo(
    () =>
      [...allCourses].sort(
        (a, b) => (a.programmeModule ?? 99) - (b.programmeModule ?? 99) || a.title.localeCompare(b.title),
      ),
    [allCourses],
  );
  const freeClass = sorted.find((c) => isFreeClassTitle(c.title) && c.pricingType !== "paid");
  const courses = useMemo(() => {
    let list = sorted;
    const q = (searchParams.get("q") || "").trim().toLowerCase();
    if (q) {
      list = list.filter(
        (c) =>
          c.title.toLowerCase().includes(q) ||
          c.shortDescription.toLowerCase().includes(q) ||
          c.category.toLowerCase().includes(q),
      );
    }
    if (category) list = list.filter((c) => c.category === category);
    return list;
  }, [sorted, searchParams, category]);
  const paid = sorted.filter((c) => c.pricingType === "paid");
  const commonPrice = paid.length && paid.every((c) => c.price === paid[0].price) ? paid[0].price : 0;
  const filters = FILTERS.filter((f) => sorted.some((c) => c.category === f));

  const chip = (label: string, value: string) => {
    const on = category === value;
    return (
      <button
        key={label}
        type="button"
        aria-pressed={on}
        onClick={() => {
          setCategory(value);
          updateParams({ category: value });
        }}
        className={`rounded-full px-[18px] py-[11px] text-[14px] transition-colors ${
          on
            ? "bg-[#141414] font-bold text-white"
            : "border border-[#DAD7CF] bg-white font-semibold text-[#141414] hover:border-[#141414]"
        }`}
      >
        {label}
      </button>
    );
  };

  return (
    <MainLayout>
      <div className="bg-[#F7F6F3] text-[#141414]">
        <section className="bg-[#141414] text-white">
          <div className="mx-auto flex max-w-[1200px] flex-col gap-[18px] px-6 pb-12 pt-14">
            <p className="text-[13px] font-extrabold tracking-[0.2em] text-primary">COURSES · ONLINE, AT YOUR OWN PACE</p>
            <h1 className="max-w-[760px] text-[34px] font-black leading-[1.06] tracking-[-0.03em] md:text-[48px]">
              Learn the business of events, one course at a time.
            </h1>
            <p className="max-w-[640px] text-[17px] leading-relaxed text-[#D6D6D6] md:text-[18px]">
              Self-paced video lessons, a quiz for each course and a certificate when you finish. Start free, or take
              every course with the Hybrid Programme.
            </p>
            <form
              role="search"
              onSubmit={(e) => {
                e.preventDefault();
                updateParams({});
              }}
              className="mt-1.5 flex max-w-[640px] flex-wrap gap-2.5"
            >
              <label htmlFor="course-search" className="sr-only">
                Search courses
              </label>
              <div className="relative min-w-0 flex-[1_1_260px]">
                <Search className="pointer-events-none absolute left-5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A877F]" aria-hidden="true" />
                <input
                  id="course-search"
                  type="search"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    if (!e.target.value) updateParams({ q: "" });
                  }}
                  placeholder="Search: budgeting, décor, pricing, photography…"
                  className="h-[52px] w-full rounded-full border-0 bg-white pl-12 pr-5 text-[16px] text-[#141414] outline-none focus-visible:ring-4 focus-visible:ring-primary/60"
                />
              </div>
              <button
                type="submit"
                className="h-[52px] rounded-full bg-primary px-[26px] text-[15px] font-extrabold text-[#141414] hover:bg-primary/90"
              >
                Search
              </button>
            </form>
          </div>
        </section>

        <div className="mx-auto flex max-w-[1200px] flex-col gap-9 px-6 pb-16 pt-8">
          <SponsorCode className="max-w-xl self-start" />
          {filters.length > 1 && (
            <div role="group" aria-label="Filter by faculty" className="flex flex-wrap gap-2.5">
              {chip("All courses", "")}
              {filters.map((f) => chip(f === "Free class" ? "Free" : f, f))}
            </div>
          )}

          {freeClass && !category && !searchParams.get("q") && (
            <article className="flex flex-wrap overflow-hidden rounded-[28px] bg-primary">
              <div className="flex flex-[1_1_420px] flex-col justify-center gap-3 p-7 md:p-9">
                <p className="text-[12px] font-extrabold tracking-[0.2em]">START HERE · FREE</p>
                <h2 className="text-[28px] font-black leading-tight md:text-[32px]">{freeClass.title}</h2>
                <p className="max-w-[460px] text-[16px] leading-relaxed">
                  {freeClass.modules[0]?.lessons[0]?.title
                    ? `${freeClass.modules[0].lessons[0].title}. `
                    : ""}
                  One lesson, a certificate, and a taste of how we teach.
                </p>
                <Link
                  to="/free-class"
                  className="mt-1.5 self-start rounded-full bg-[#141414] px-[22px] py-[13px] text-[15px] font-extrabold text-white hover:bg-black"
                >
                  Start the free class
                </Link>
              </div>
              <img
                src="/soea-class-2026.jpg"
                alt="SOEA learners smiling together in class"
                className="h-[240px] min-w-0 flex-[1_1_380px] object-cover object-[50%_30%] md:h-[300px]"
                onError={(e) => (e.currentTarget.style.display = "none")}
              />
            </article>
          )}

          <section className="flex flex-col gap-[18px]" aria-labelledby="all-courses">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 id="all-courses" className="text-[26px] font-black">
                {category ? (category === "Free class" ? "Free" : category) : "All courses"}
              </h2>
              {!loading && (
                <p className="text-[14px] text-[#5C5A55]">
                  {plural(courses.length, "course")}
                  {commonPrice ? ` · ${naira(commonPrice)} each` : ""} · or all of them on the Hybrid Programme
                </p>
              )}
            </div>
            {loading ? (
              <div className="grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-5">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="overflow-hidden rounded-[20px] border border-[#E7E4DC] bg-white">
                    <Skeleton className="aspect-[16/10] rounded-none" />
                    <div className="space-y-2 p-[18px]">
                      <Skeleton className="h-3 w-32" />
                      <Skeleton className="h-5 w-full" />
                      <Skeleton className="h-3 w-40" />
                    </div>
                  </div>
                ))}
              </div>
            ) : courses.length === 0 ? (
              <div className="rounded-[20px] border border-[#E7E4DC] bg-white p-10 text-center">
                <h3 className="text-lg font-bold">No courses found</h3>
                <p className="mt-1 text-[#5C5A55]">Try another word, or see all courses.</p>
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setCategory("");
                    updateParams({ q: "", category: "" });
                  }}
                  className="mt-4 rounded-full bg-[#141414] px-5 py-2.5 text-[14px] font-bold text-white"
                >
                  See all courses
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-5">
                {courses.map((c) => (
                  <CourseTile key={c.id} course={c} />
                ))}
              </div>
            )}
          </section>

          <section className="flex flex-wrap items-center justify-between gap-6 rounded-[28px] bg-[#141414] p-7 text-white md:p-10">
            <div className="flex flex-[1_1_420px] flex-col gap-2.5">
              <p className="text-[12px] font-extrabold tracking-[0.2em] text-primary">BEST VALUE</p>
              <h2 className="text-[26px] font-black leading-tight md:text-[30px]">
                Take every course, plus live classes and mentorship
              </h2>
              <p className="text-[16px] leading-relaxed text-[#D6D6D6]">
                Hybrid Programme: ₦350,000 for 3 months or ₦500,000 for 12 months, with monthly instalments. Classes begin
                19 January 2027.
              </p>
            </div>
            <Link
              to="/join"
              className="rounded-full bg-primary px-[26px] py-[15px] text-[16px] font-black text-[#141414] hover:bg-primary/90"
            >
              See the programmes
            </Link>
          </section>
        </div>
      </div>
    </MainLayout>
  );
};

export default Courses;
