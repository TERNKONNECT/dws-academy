import { useEffect, useState } from "react";
import PaystackFeeNote from "@/components/PaystackFeeNote";
import PayByTransfer from "@/components/PayByTransfer";
import SponsorCode from "@/components/SponsorCode";
import { Link } from "react-router-dom";
import { Check } from "lucide-react";
import MainLayout from "@/components/layouts/MainLayout";
import { naira, programmesApi, type ProgrammePlan } from "@/api/programmes";
import { INTAKE_WAITLIST_URL } from "@/lib/links";

// Shown straight away, and kept if the API can't be reached.
const FALLBACK: ProgrammePlan[] = [
  {
    slug: "hybrid-3-month",
    name: "Hybrid Programme (3 months)",
    durationMonths: 3,
    price: 350000,
    instalmentCount: 2,
    instalmentAmount: 175000,
    payInFullUrl: "https://paystack.shop/pay/schoolofeventsafrica35",
    payMonthlyUrl: "https://paystack.shop/pay/schoolofeventsafrica350in",
  },
  {
    slug: "professional-year",
    name: "Professional Year (12 months)",
    durationMonths: 12,
    price: 500000,
    instalmentCount: 3,
    instalmentAmount: 166667,
    payInFullUrl: "https://paystack.shop/pay/schoolofeventsafrica50",
    payMonthlyUrl: "https://paystack.shop/pay/schoolofeventsafrica500in",
  },
];

const PERKS: Record<string, string[]> = {
  "hybrid-3-month": [
    "Access to all online and specialist courses",
    "Learning resources and materials",
    "Live virtual classes and practical sessions",
    "3 months of mentorship",
    "1 live Town Hall session",
    "Official SOEA certification",
  ],
  "professional-year": [
    "Access to all online and specialist courses",
    "Learning resources and materials",
    "Live virtual classes and practical sessions",
    "A full year of mentorship",
    "4 live Town Hall sessions",
    "Official SOEA certification",
    "Extended access to the SOEA professional learning experience",
  ],
};

const BLURB: Record<string, string> = {
  "hybrid-3-month":
    "A structured learning experience that gives you the knowledge, practical exposure and mentorship to strengthen your professional journey.",
  "professional-year":
    "A longer learning and development experience, with more time, more mentorship and more opportunities to grow.",
};

const DATES = [
  { label: "Classes begin", value: "19 January 2027" },
  { label: "Graduation", value: "13 November 2027" },
];

const Join = () => {
  const [plans, setPlans] = useState<ProgrammePlan[]>(FALLBACK);

  useEffect(() => {
    programmesApi
      .plans()
      .then((r) => r.programmes?.length && setPlans(r.programmes))
      .catch(() => undefined);
  }, []);

  return (
    <MainLayout>
      <section className="bg-[#F7F6F3] px-6 py-14 dark:bg-[#0F0F10] md:py-20">
        <div className="mx-auto max-w-[1180px]">
          <span className="text-[12px] font-extrabold uppercase tracking-[0.14em] text-amber-700 dark:text-primary">
            2027 Hybrid Professional Programme · Intake 1
          </span>
          <h1 className="mt-3 max-w-3xl text-[clamp(32px,4.5vw,52px)] font-extrabold leading-tight text-foreground">
            Learn the business. Master the practice. Build your career.
          </h1>
          <div className="mt-5 max-w-2xl space-y-4 text-[17px] leading-relaxed text-muted-foreground">
            <p>
              Building a successful career in events goes beyond knowing how to plan an event. You
              need to understand the business, master the practice and grow the capacity to take on
              more.
            </p>
            <p>
              That&apos;s what our 2027 Hybrid Professional Programme is for. It&apos;s time to move from
              conversations about the industry to real development.
            </p>
          </div>

          <dl className="mt-8 grid max-w-2xl gap-3 sm:grid-cols-2">
            {DATES.map((d) => (
              <div key={d.label} className="rounded-2xl border border-border bg-card px-5 py-4">
                <dt className="text-[13px] font-semibold text-muted-foreground">{d.label}</dt>
                <dd className="mt-1 font-extrabold text-foreground">{d.value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-sm font-semibold text-amber-800 dark:text-primary">
            All live classes are virtual, so you can join from anywhere. Spaces are strictly limited.
          </p>

          <section className="mt-10 rounded-3xl bg-[#0B0B0C] p-8 text-white md:p-10">
            <h2 className="text-2xl font-extrabold md:text-3xl">
              Learn online. <span className="text-primary">Practise on the ground.</span>
            </h2>
            <p className="mt-3 text-[16px] text-white/75">
              Beyond your online classes, the Hybrid Programme includes:
            </p>
            <ul className="mt-5 grid gap-4 md:grid-cols-2">
              <li className="rounded-2xl bg-white/5 p-5">
                <span className="block font-extrabold text-primary">On-ground practicals</span>
                <span className="mt-1 block text-[15.5px] text-white/80">
                  In-person sessions where you learn, interact and practise with your facilitator and
                  classmates.
                </span>
              </li>
              <li className="rounded-2xl bg-white/5 p-5">
                <span className="block font-extrabold text-primary">Real-world projects</span>
                <span className="mt-1 block text-[15.5px] text-white/80">
                  Work on real events and gain hands-on industry experience in planning, styling,
                  coordination and client and vendor management.
                </span>
              </li>
            </ul>
            <p className="mt-5 text-[16px] font-semibold">
              You do not just learn the theory. You see it, do it and build a portfolio while you learn.
            </p>
          </section>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {plans.map((plan) => (
              <div key={plan.slug} className="flex flex-col rounded-3xl border border-border bg-card p-8 md:p-10">
                <span className="text-xs font-extrabold uppercase tracking-[0.1em] text-muted-foreground">
                  {plan.durationMonths} months
                </span>
                <h2 className="mt-3 text-2xl font-extrabold text-foreground md:text-[28px]">{plan.name}</h2>
                <p className="mt-2 text-3xl font-extrabold text-foreground">{naira(plan.price)}</p>
                <p className="mt-3 text-[15.5px] text-muted-foreground">{BLURB[plan.slug]}</p>
                <p className="mt-5 text-[13px] font-bold uppercase tracking-[0.08em] text-muted-foreground">
                  Your package includes
                </p>
                <ul className="mt-3 flex-1 space-y-2.5 text-[15.5px] text-foreground/85">
                  {(PERKS[plan.slug] || []).map((perk) => (
                    <li key={perk} className="flex gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
                      {perk}
                    </li>
                  ))}
                </ul>
                {plan.slug === "professional-year" && (
                  <div className="mt-6 rounded-2xl bg-amber-50 p-4 text-[15px] text-amber-950 dark:bg-amber-950/30 dark:text-amber-100">
                    <p className="font-extrabold">Waitlist bonus: a free book</p>
                    <p className="mt-1">
                      Everyone enrolling in the 12-month programme gets a free copy of{" "}
                      <em>Money on the Table: Stop Waiting. Start Winning.</em> by Adesuwa
                      Olanrewaju-Dada. No extra payment needed.
                    </p>
                  </div>
                )}
                <div className="mt-8 flex flex-col gap-3">
                  <a
                    href={plan.payInFullUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-full bg-primary px-6 py-3.5 text-center font-bold text-primary-foreground transition hover:-translate-y-0.5"
                  >
                    Pay in full · {naira(plan.price)}
                  </a>
                  <a
                    href={plan.payMonthlyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-full border border-foreground/70 px-6 py-3.5 text-center font-bold text-foreground transition hover:bg-foreground/5"
                  >
                    Pay monthly · {plan.instalmentCount} × {naira(plan.instalmentAmount)}
                  </a>
                  <PaystackFeeNote className="text-center" />
                  <a href="#pay-by-transfer" className="text-center text-[13px] font-semibold underline underline-offset-2">
                    Paystack not working? Pay by bank transfer
                  </a>
                </div>
              </div>
            ))}
          </div>

          <div id="pay-by-transfer" className="mt-8 max-w-xl">
            <PayByTransfer scope={{ kind: "programme", plans }} />
            <SponsorCode className="mt-4" />
          </div>

          <div className="mt-14 grid gap-10 lg:grid-cols-2">
            <div>
              <h2 className="text-2xl font-extrabold text-foreground md:text-3xl">Why the hybrid programme?</h2>
              <div className="mt-4 space-y-4 text-[16.5px] leading-relaxed text-muted-foreground">
                <p>
                  We don&apos;t just want you to learn the theory of event management. We want you to
                  understand how the industry works, gain practical experience, learn from industry
                  professionals and build the confidence to take on bigger responsibilities.
                </p>
                <p>
                  Whether you&apos;re starting out, building your event business or taking your career
                  to the next level, there&apos;s room for you here.
                </p>
              </div>
            </div>
            <div>
              <h2 className="text-2xl font-extrabold text-foreground md:text-3xl">How to enrol</h2>
              <ol className="mt-4 space-y-4">
                {[
                  ["Choose your programme", "3 months for ₦350,000, or 12 months for ₦500,000."],
                  ["Pay on Paystack", "In full, or monthly. Use the email address you'll sign in with."],
                  ["Check your email", "We'll confirm your place, open your first modules and send you the Inner Circle link. New here? We'll make your account and tell you how to set your password."],
                ].map(([title, text], i) => (
                  <li key={title} className="flex gap-4">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary font-extrabold text-primary-foreground">
                      {i + 1}
                    </span>
                    <span>
                      <span className="block font-extrabold text-foreground">{title}</span>
                      <span className="text-[15.5px] text-muted-foreground">{text}</span>
                    </span>
                  </li>
                ))}
              </ol>
              <p className="mt-6 text-[15.5px] text-muted-foreground">
                Questions first? Join our{" "}
                <a href={INTAKE_WAITLIST_URL} target="_blank" rel="noopener noreferrer" className="font-bold text-foreground underline">
                  Intake 1 WhatsApp community
                </a>{" "}
                or{" "}
                <Link to="/contact" className="font-bold text-foreground underline">
                  contact our admissions team
                </Link>
                .
              </p>
            </div>
          </div>

          <p className="mt-14 text-center text-xl font-extrabold text-foreground">
            Don&apos;t just be part of the conversation about growing in the events industry. Take the step to actually grow.
          </p>
        </div>
      </section>
    </MainLayout>
  );
};

export default Join;
