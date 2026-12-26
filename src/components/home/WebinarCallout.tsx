import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { webinarApi, type WebinarPublic } from "@/api/webinar";

/**
 * Homepage card for the free webinar, styled like the flyer (Esther, 26 December
 * 2026). The date and host fill in from Admin › Webinar once they are set; it hides
 * itself when registration is closed.
 */
const WebinarCallout = () => {
  const [info, setInfo] = useState<WebinarPublic | null>(null);

  useEffect(() => {
    webinarApi
      .get()
      .then(setInfo)
      .catch(() => setInfo(null));
  }, []);

  if (info && !info.open) return null;
  const hl = "font-serif italic font-bold tracking-normal [background:linear-gradient(transparent_60%,hsl(var(--primary))_60%)]";
  const when = info?.date ? `${info.date}${info.time ? `, ${info.time}` : ""}` : "January 2027";

  return (
    <section className="bg-[linear-gradient(135deg,#F3EFE6_0%,#F8E7A6_100%)] text-[#141414]" aria-labelledby="webinar-callout">
      <div className="container mx-auto flex flex-wrap items-center gap-10 px-4 py-14 md:py-16">
        <div className="flex min-w-0 flex-[1_1_420px] flex-col gap-4">
          <span className="self-start rounded-full bg-[#141414] px-4 py-2 text-[13px] font-black tracking-[0.06em] text-primary">
            FREE LIVE WEBINAR
          </span>
          <h2 id="webinar-callout" className="text-[34px] font-black leading-[1.02] tracking-[-0.03em] md:text-[46px]">
            YOU HAVE THE <span className={hl}>gift.</span>
            <br />
            DO YOU HAVE THE <span className={hl}>business?</span>
          </h2>
          <ol className="flex flex-col gap-2.5">
            {[
              "Why a gift alone keeps planners busy but broke",
              "The business skills nobody taught you",
              "How to turn your gift into income, plus live Q&A",
            ].map((t, i) => (
              <li key={t} className="flex items-center gap-3 text-[16px] font-semibold md:text-[17px]">
                <span className="flex h-7 w-7 flex-none items-center justify-center rounded-full bg-[#141414] text-[13px] font-black text-primary">
                  {i + 1}
                </span>
                {t}
              </li>
            ))}
          </ol>
          <p className="text-[15px] font-semibold text-[#3D3B36]">
            {when} · 45 minutes · Online{info?.host ? ` · Hosted by ${info.host}` : ""}
          </p>
          <Link
            to="/webinar"
            className="mt-1 self-start rounded-full bg-[#141414] px-[26px] py-[15px] text-[16px] font-black text-white transition-colors hover:bg-black"
          >
            Save my free seat
          </Link>
        </div>
        <div className="relative mx-auto w-full max-w-[300px] flex-[0_1_340px] md:mx-0">
          <div className="absolute inset-[20px_-12px_-12px_20px] rounded-3xl bg-primary" aria-hidden="true" />
          <img
            src="/webinar-speaker.jpg"
            alt="SOEA speaker holding a microphone at an event"
            loading="lazy"
            className="relative block aspect-[4/5] w-full rounded-3xl border-[8px] border-white object-cover object-[50%_20%]"
          />
        </div>
      </div>
    </section>
  );
};

export default WebinarCallout;
