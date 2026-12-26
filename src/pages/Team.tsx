import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import MainLayout from "@/components/layouts/MainLayout";
import FacultyPeople from "@/components/home/FacultyPeople";
import { facultyApi, type Faculty } from "@/api/faculty";
import { CORE_TEAM, isCoreTeam } from "@/lib/team";
import { FACULTIES } from "@/lib/faculties";

const first = (name = "") => name.trim().split(/\s+/)[0]?.toLowerCase();

/** "Modules 1 to 4", "Module 11". */
const moduleRange = (m: number[]) =>
  m.length === 1 ? `Module ${m[0]}` : `Modules ${m[0]} to ${m[m.length - 1]}`;

const Team = () => {
  const [records, setRecords] = useState<Faculty[]>([]);

  useEffect(() => {
    let active = true;
    facultyApi
      .getAll()
      .then((data) => active && setRecords(Array.isArray(data) ? data : []))
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  // The core team has its own photos below; the admin's "Our Team" list adds the
  // teaching faculty and guests.
  const others = records.filter((f) => !isCoreTeam(f.name));
  const leads = FACULTIES.filter((f) => f.available && f.lead);
  const upcoming = FACULTIES.filter((f) => !f.available);
  const leadPhoto = (lead: string, own?: string) =>
    records.find((r) => first(r.name) === first(lead))?.avatar ||
    CORE_TEAM.find((p) => first(p.name) === first(lead))?.photo ||
    own;
  const ledBy = (name: string) =>
    leads.filter((f) => first(f.lead) === first(name)).map((f) => f.title);

  return (
    <MainLayout>
      <div className="bg-white text-[#141414]">
        <section className="bg-[#F7F6F3]">
          <div className="mx-auto flex max-w-[1200px] flex-col gap-3.5 px-6 pb-12 pt-14 md:pt-16">
            <p className="text-[13px] font-extrabold tracking-[0.2em] text-[#7A5A00]">OUR TEAM</p>
            <h1 className="max-w-[760px] text-[36px] font-black leading-[1.05] tracking-[-0.03em] md:text-[52px]">
              The people behind your learning
            </h1>
            <p className="max-w-[640px] text-[17px] leading-relaxed text-[#5C5A55] md:text-[18px]">
              School of Events Africa is the training arm of DWS Events. We teach from 17 years of planning, designing
              and running events across Africa.
            </p>
          </div>
        </section>

        <div className="mx-auto flex max-w-[1200px] flex-col gap-16 px-6 pb-16 pt-12">
          <section className="grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-6" aria-label="Core team">
            {CORE_TEAM.map((p) => {
              const leading = ledBy(p.name);
              return (
                <article key={p.name} className="flex flex-col gap-3">
                  <img
                    src={p.photo}
                    alt={p.name}
                    loading="lazy"
                    className="aspect-square w-full rounded-3xl object-cover object-[50%_15%] sm:aspect-[4/5]"
                  />
                  <div>
                    <h2 className="text-[20px] font-extrabold">{p.name}</h2>
                    <p className="mt-1 text-[14.5px] text-[#5C5A55]">{p.role}</p>
                    {leading.length > 0 && (
                      <p className="mt-2 text-[13px] font-bold text-[#7A5A00]">Leads {leading.join(", and ")}</p>
                    )}
                  </div>
                </article>
              );
            })}
          </section>

          {others.length > 0 && (
            <div className="-mx-6 rounded-[28px] bg-[#F7F6F3] md:mx-0">
              <FacultyPeople faculty={others} />
            </div>
          )}

          <section id="faculties" className="flex scroll-mt-24 flex-col gap-5">
            <div className="flex flex-col gap-1.5">
              <p className="text-[13px] font-extrabold tracking-[0.2em] text-[#7A5A00]">OUR FACULTY</p>
              <h2 className="text-[28px] font-black md:text-[34px]">Multiple disciplines. One industry.</h2>
            </div>
            <div className="grid grid-cols-[repeat(auto-fit,minmax(280px,1fr))] gap-[18px]">
              {leads.map((f) => {
                const photo = leadPhoto(f.lead!, f.leadPhoto);
                const short = first(f.lead) === "adesuwa" ? "Adesuwa" : f.lead;
                return (
                  <Link
                    key={f.slug}
                    to={`/faculty/${f.slug}`}
                    className="flex items-center gap-4 rounded-[22px] bg-[#141414] p-5 text-white transition-colors hover:bg-black"
                  >
                    {photo ? (
                      <img src={photo} alt="" className="h-16 w-16 flex-none rounded-full object-cover object-[50%_18%]" />
                    ) : (
                      <span
                        aria-hidden="true"
                        className="flex h-16 w-16 flex-none items-center justify-center rounded-full bg-[#3A3A3A] text-lg font-extrabold text-primary"
                      >
                        {f.lead!.split(" ").map((w) => w[0]).slice(0, 2).join("")}
                      </span>
                    )}
                    <span className="flex flex-col gap-0.5">
                      <span className="text-[17px] font-extrabold">{f.title}</span>
                      <span className="text-[13px] text-[#CFCFCF]">
                        Lead: {short} · {moduleRange(f.modules)}
                      </span>
                      <span className="text-[13px] font-extrabold text-primary">See the faculty</span>
                    </span>
                  </Link>
                );
              })}
            </div>
            {upcoming.length > 0 && (
              <div className="flex flex-wrap gap-2.5">
                {upcoming.map((f) => (
                  <span key={f.slug} className="rounded-full border border-dashed border-[#BDB8AA] px-4 py-2 text-[14px] text-[#5C5A55]">
                    {f.title} · coming soon
                  </span>
                ))}
              </div>
            )}
          </section>

          <section className="flex flex-wrap items-center justify-between gap-5 rounded-[28px] bg-primary p-7 md:p-[34px]">
            <div className="flex flex-[1_1_380px] flex-col gap-1.5">
              <h2 className="text-[26px] font-black md:text-[28px]">Teach with us in 2027</h2>
              <p className="text-[16px]">We are adding guest faculty in sales, photography and décor. Tell us what you would teach.</p>
            </div>
            <Link
              to="/contact"
              className="rounded-full bg-[#141414] px-[26px] py-[15px] text-[16px] font-black text-white hover:bg-black"
            >
              Get in touch
            </Link>
          </section>
        </div>
      </div>
    </MainLayout>
  );
};

export default Team;
