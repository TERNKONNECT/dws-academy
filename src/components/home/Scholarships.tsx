import { Link } from "react-router-dom";
import Reveal from "./Reveal";

const Scholarships = () => {
  return (
    <section className="bg-primary px-6 py-16 text-primary-foreground md:py-20">
      <Reveal>
        <div className="mx-auto flex max-w-[1180px] flex-wrap items-center justify-between gap-8">
          <div className="max-w-[640px]">
            <span className="text-[12px] font-extrabold uppercase tracking-[0.14em]">
              1,000 scholarships
            </span>
            <h2 className="mt-3 text-[clamp(30px,4vw,44px)] font-extrabold leading-tight">
              Help us train 1,000 event pros
            </h2>
            <p className="mt-4 text-[17px] leading-relaxed">
              NGOs, companies and brands can sponsor seats, train their own
              teams in a dedicated cohort, or co-brand a programme.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/contact"
              className="inline-flex h-12 items-center rounded-full bg-white px-7 text-[15px] font-extrabold text-[#141414] transition-transform hover:-translate-y-0.5"
            >
              Apply for a scholarship
            </Link>
            <Link
              to="/partners"
              className="inline-flex h-12 items-center rounded-full border-2 border-[#141414] px-7 text-[15px] font-extrabold transition-transform hover:-translate-y-0.5"
            >
              Sponsor a seat or train your team
            </Link>
          </div>
        </div>
      </Reveal>
    </section>
  );
};

export default Scholarships;
