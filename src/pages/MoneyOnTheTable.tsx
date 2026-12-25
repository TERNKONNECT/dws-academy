import { Link } from "react-router-dom";
import MainLayout from "@/components/layouts/MainLayout";
import { useState } from "react";
import { CORE_TEAM } from "@/lib/team";

const paragraphs = [
  "This morning, I found myself looking at my favourite mug.",
  "A simple mug. But one that carries a story.",
  "It was a gift from Mrs. Wemi Jones after one of our conversations, and every time I use it, I am reminded of the people, lessons and moments that have shaped my journey.",
  "I was holding that mug after a meeting with one of my mentees.",
  "She is incredibly talented.",
  "Skilled. Creative. Passionate. The kind of person you know has something special.",
  "But as we talked, one thing became clear.",
  "The challenge was not her ability to do the work.",
  "The challenge was understanding how to turn that ability into a sustainable business.",
  "And that conversation stayed with me.",
  "Because over the years, I have met so many brilliant people who can create, execute and deliver at a high level, but struggle with the things that make a business grow.",
  "How do you position yourself?",
  "How do you recognise opportunities?",
  "How do you build systems?",
  "How do you move from simply being busy to actually building something?",
  "That question is the reason Money on the Table was written.",
  "This book is a collection of lessons, reflections and experiences from my journey of building, failing, learning and discovering that success is not just about how hard you work.",
  "It is about recognising what is already within your reach.",
  "It is about understanding the opportunities you may be overlooking.",
  "It is about knowing that talent alone is not enough. Talent needs structure. Passion needs strategy. Work needs a business behind it.",
  "Money on the Table is for every entrepreneur, creative and professional who knows they are capable of more.",
  "For those who are ready to stop leaving opportunities unseen and start building with intention.",
  "Because sometimes, the biggest opportunities are not somewhere far away.",
  "Sometimes, they are already sitting right in front of you.",
];

const POINTS = [
  ["01", "Position yourself", "How to recognise what is already within your reach, and the opportunities you may be overlooking."],
  ["02", "Build systems", "How to move from simply being busy to actually building something that lasts."],
  ["03", "Turn talent into a business", "Talent alone is not enough. Talent needs structure, and passion needs strategy."],
];

const PREORDER = "/books/money-on-the-table/preorder";
const serif = "font-serif italic font-semibold";

const MoneyOnTheTable = () => {
  const [showIntro, setShowIntro] = useState(false);
  const author = CORE_TEAM[0];
  return (
    <MainLayout>
      <div className="bg-white text-[#141414]">
        <section className="bg-primary">
          <div className="mx-auto flex max-w-[1200px] flex-wrap items-center gap-12 px-6 py-14">
            <div className="flex flex-[1_1_420px] flex-col gap-[18px]">
              <p className="text-[13px] font-extrabold tracking-[0.2em]">A BOOK BY ADESUWA OLANREWAJU-DADA</p>
              <h1 className="text-[44px] font-black leading-none tracking-[-0.04em] md:text-[60px]">
                Money on the <span className={serif}>Table</span>
              </h1>
              <p className="max-w-[520px] text-[18px] leading-relaxed md:text-[19px]">
                A practical look at where event businesses lose profit, and how to stop it. For every entrepreneur,
                creative and professional who knows they are capable of more.
              </p>
              <div className="mt-1.5 flex flex-wrap items-center gap-3">
                <Link
                  to={PREORDER}
                  className="rounded-full bg-[#141414] px-[26px] py-[15px] text-[16px] font-black text-white hover:bg-black"
                >
                  Preorder: ₦15,000
                </Link>
                <span className="text-[14px] font-semibold">Free with the 12-month programme</span>
              </div>
            </div>
            <img
              src="/money-on-the-table-cover.png"
              alt="Money on the Table book cover"
              className="mx-auto w-[240px] min-w-0 rounded-lg shadow-[0_30px_60px_rgba(0,0,0,0.28)] md:mx-0 md:w-[300px]"
            />
          </div>
        </section>

        <div className="mx-auto flex max-w-[1200px] flex-col gap-16 px-6 py-16">
          <section className="grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-5" aria-label="What the book covers">
            {POINTS.map(([n, title, text]) => (
              <div key={n} className="flex flex-col gap-2 rounded-[20px] bg-[#F7F6F3] p-[26px]">
                <p className="text-[34px] font-black text-[#B58400]">{n}</p>
                <h2 className="text-[19px] font-extrabold">{title}</h2>
                <p className="text-[15px] leading-relaxed text-[#5C5A55]">{text}</p>
              </div>
            ))}
          </section>

          <section className="flex flex-wrap items-center gap-10">
            <img
              src="/money-on-the-table-photo.jpg"
              alt="Money on the Table, front and back covers"
              className="h-[280px] w-full min-w-0 flex-[1_1_420px] rounded-3xl object-cover md:h-[380px]"
            />
            <blockquote className="flex flex-[1_1_340px] flex-col gap-3.5">
              <p className={`${serif} text-[24px] leading-snug md:text-[30px]`}>
                “Sometimes, the biggest opportunities are not somewhere far away. Sometimes, they are already sitting
                right in front of you.”
              </p>
              <footer className="text-[15px] text-[#5C5A55]">From the introduction</footer>
              <button
                type="button"
                aria-expanded={showIntro}
                aria-controls="book-intro"
                onClick={() => setShowIntro((v) => !v)}
                className="self-start border-b-2 border-primary text-[15px] font-extrabold"
              >
                {showIntro ? "Hide the introduction" : "Read the full introduction"}
              </button>
            </blockquote>
          </section>

          {showIntro && (
            <section id="book-intro" className="mx-auto max-w-[640px] space-y-6 text-[17px] leading-[1.85]">
              {paragraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </section>
          )}

          <section className="flex flex-wrap items-center gap-8 rounded-[28px] bg-[#141414] p-7 text-white md:p-9">
            <img
              src={author.photo}
              alt={author.name}
              className="h-[220px] w-[180px] rounded-[20px] object-cover object-[50%_15%]"
            />
            <div className="flex flex-[1_1_380px] flex-col gap-2.5">
              <p className="text-[12px] font-extrabold tracking-[0.2em] text-primary">ABOUT THE AUTHOR</p>
              <h2 className="text-[26px] font-black md:text-[28px]">{author.name}</h2>
              <p className="text-[16px] leading-relaxed text-[#D6D6D6]">
                Founder and Creative Director of School of Events Africa, and of DWS Events, with 17 years of building
                and running event businesses.
              </p>
            </div>
          </section>

          <section className="flex flex-wrap items-center justify-between gap-5 rounded-3xl border-2 border-[#141414] p-7 md:p-[30px]">
            <div className="flex flex-[1_1_380px] flex-col gap-1.5">
              <h2 className="text-[24px] font-black">What are you leaving on the table?</h2>
              <p className="text-[15px] text-[#5C5A55]">
                ₦15,000 a copy, delivered to you. Ordering for your team? Choose more copies at checkout.
              </p>
            </div>
            <Link
              to={PREORDER}
              className="rounded-full bg-primary px-[26px] py-[15px] text-[16px] font-black text-[#141414] hover:bg-primary/90"
            >
              Preorder my copy
            </Link>
          </section>
        </div>
      </div>
    </MainLayout>
  );
};

export default MoneyOnTheTable;
