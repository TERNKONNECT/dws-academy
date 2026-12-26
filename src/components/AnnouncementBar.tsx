import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

/**
 * The yellow bar at the top of every page (Esther, 26 December 2026): the free
 * webinar and the free class take turns every 6 seconds. It stops while the mouse
 * or keyboard focus is on it, and does not switch for people who ask for less motion.
 */
const MESSAGES = [
  {
    key: "webinar",
    text: (
      <>
        <span className="font-extrabold">FREE webinar, January 2027:</span> You have the gift. Do you have the business?
      </>
    ),
    to: "/webinar",
    cta: "Register free →",
  },
  {
    key: "free-class",
    text: (
      <>
        We&apos;re live! Lesson 1 of The Eventpreneur is FREE
        <span className="hidden sm:inline"> · Intake 1 starts 19 January</span>
        <span className="hidden md:inline"> · Early-bird ends 12 January</span>
      </>
    ),
    to: "/free-class",
    cta: "Take the free class →",
  },
];

const AnnouncementBar = () => {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const reduce = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (paused || reduce) return;
    const timer = window.setInterval(() => setIndex((i) => (i + 1) % MESSAGES.length), 6000);
    return () => window.clearInterval(timer);
  }, [paused]);

  const m = MESSAGES[index];
  return (
    <div
      className="bg-primary text-[13px] font-semibold text-primary-foreground"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      role="region"
      aria-label="Announcements"
    >
      <div
        key={m.key}
        className="container mx-auto flex min-h-[92px] sm:min-h-[44px] animate-in fade-in flex-wrap items-center justify-center gap-x-4 gap-y-1.5 px-4 py-2.5 text-center duration-500"
      >
        <span>{m.text}</span>
        <Link
          to={m.to}
          className="rounded-full bg-white px-3.5 py-1 text-xs font-bold text-[#141414] transition-transform hover:-translate-y-0.5"
        >
          {m.cta}
        </Link>
        <span className="flex gap-1.5" aria-hidden="true">
          {MESSAGES.map((x, i) => (
            <span key={x.key} className={`h-1.5 w-1.5 rounded-full ${i === index ? "bg-[#141414]" : "bg-[#141414]/30"}`} />
          ))}
        </span>
      </div>
    </div>
  );
};

export default AnnouncementBar;
