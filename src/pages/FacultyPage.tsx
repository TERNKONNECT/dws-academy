import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight } from "lucide-react";
import MainLayout from "@/components/layouts/MainLayout";
import { Button } from "@/components/ui/button";
import { FACULTIES } from "@/lib/faculties";
import { MODULE_CONTENT } from "@/lib/moduleContent";
import { CORE_TEAM } from "@/lib/team";
import { facultyApi, type Faculty } from "@/api/faculty";
import { api } from "@/services/api";
import type { Course } from "@/types";

const first = (name: string) => name.trim().split(/\s+/)[0]?.toLowerCase() ?? "";

/** One faculty: what it teaches, who leads it, and its programme modules. */
const FacultyPage = () => {
  const { slug } = useParams<{ slug: string }>();
  const faculty = FACULTIES.find((f) => f.slug === slug);
  const [people, setPeople] = useState<Faculty[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);

  useEffect(() => {
    facultyApi.getAll().then(setPeople).catch(() => setPeople([]));
    api.getCourses().then(setCourses).catch(() => setCourses([]));
  }, []);

  if (!faculty) {
    return (
      <MainLayout>
        <div className="container space-y-4 py-20 text-center">
          <h1 className="text-2xl font-extrabold">Faculty not found</h1>
          <Link to="/team#faculties">
            <Button className="rounded-full font-bold">See all faculties</Button>
          </Link>
        </div>
      </MainLayout>
    );
  }

  const record = faculty.lead ? people.find((p) => first(p.name) === first(faculty.lead!)) : undefined;
  const core = faculty.lead ? CORE_TEAM.find((p) => first(p.name) === first(faculty.lead!)) : undefined;
  const photo = record?.avatar || core?.photo || faculty.leadPhoto;
  const role = record?.jobTitle || core?.role;
  const Icon = faculty.icon;

  return (
    <MainLayout>
      <section className="bg-[#0B0B0C] px-6 py-14 text-white md:py-20">
        <div className="mx-auto max-w-[1180px]">
          <Link to="/team#faculties" className="inline-flex items-center gap-1.5 text-sm text-zinc-400 hover:text-white">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> All faculties
          </Link>
          <div className="mt-6 flex h-12 w-12 items-center justify-center rounded-xl bg-white/10">
            <Icon className="h-6 w-6 text-primary" aria-hidden="true" />
          </div>
          <span className="mt-5 block text-[12px] font-extrabold uppercase tracking-[0.14em] text-primary">Faculty</span>
          <h1 className="mt-2 max-w-3xl text-[clamp(32px,4.5vw,52px)] font-extrabold leading-tight">{faculty.title}</h1>
          <p className="mt-4 max-w-2xl text-[17px] text-zinc-300">{faculty.desc}</p>
          {!faculty.available && (
            <p className="mt-6 inline-block rounded-full bg-white/10 px-4 py-2 text-sm font-bold">Coming soon</p>
          )}
        </div>
      </section>

      {faculty.available && (
        <section className="bg-[#F7F6F3] px-6 py-14 dark:bg-[#0F0F10] md:py-20">
          <div className="mx-auto grid max-w-[1180px] gap-10 lg:grid-cols-[320px_1fr]">
            {faculty.lead && (
              <aside className="h-fit rounded-3xl border border-border bg-card p-6">
                {photo && (
                  <img
                    src={photo}
                    alt={faculty.lead}
                    className="aspect-[4/5] w-full rounded-2xl object-cover object-top"
                    loading="lazy"
                  />
                )}
                <p className="mt-4 text-[12px] font-extrabold uppercase tracking-[0.12em] text-amber-700 dark:text-primary">
                  Faculty lead
                </p>
                <h2 className="mt-1 text-xl font-extrabold text-foreground">{faculty.lead}</h2>
                {role && <p className="text-[14px] text-muted-foreground">{role}</p>}
                {record?.shortDescription && (
                  <p className="mt-3 text-[14.5px] leading-relaxed text-muted-foreground">{record.shortDescription}</p>
                )}
              </aside>
            )}
            <div>
              <h2 className="text-2xl font-extrabold text-foreground">Modules in this faculty</h2>
              <div className="mt-6 grid gap-4">
                {faculty.modules.map((n) => {
                  const content = MODULE_CONTENT.find((m) => m.number === n);
                  const course = courses.find((c) => c.programmeModule === n && !/free class/i.test(c.title));
                  return (
                    <div key={n} className="rounded-2xl border border-border bg-card p-5">
                      <p className="text-[12px] font-bold uppercase tracking-wide text-muted-foreground">Module {n}</p>
                      <h3 className="mt-1 text-lg font-extrabold text-foreground">{course?.title ?? content?.title}</h3>
                      {content && (
                        <p className="mt-2 line-clamp-3 text-[14.5px] text-muted-foreground">{content.description}</p>
                      )}
                      {course ? (
                        <Link
                          to={`/courses/${course.id}`}
                          className="mt-3 inline-flex items-center gap-1.5 text-[14px] font-bold text-foreground underline-offset-4 hover:underline"
                        >
                          See the course <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </Link>
                      ) : (
                        <p className="mt-3 text-[13.5px] font-semibold text-muted-foreground">Coming soon</p>
                      )}
                    </div>
                  );
                })}
              </div>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link to="/join">
                  <Button className="rounded-full font-bold">Join the Hybrid Programme</Button>
                </Link>
                <Link to="/free-class">
                  <Button variant="outline" className="rounded-full">Start the free class</Button>
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}
    </MainLayout>
  );
};

export default FacultyPage;
