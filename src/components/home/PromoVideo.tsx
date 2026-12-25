import Reveal from "./Reveal";

/** The promo video (Esther, 25 December 2026): tap to play, with sound. */
const PromoVideo = () => (
  <section className="bg-white px-6 py-14 dark:bg-[#0B0B0C] md:py-20">
    <div className="mx-auto max-w-[1000px]">
      <Reveal>
        <div className="mx-auto mb-8 max-w-xl text-center">
          <span className="text-[11.5px] font-semibold uppercase tracking-[0.16em] text-amber-700">
            Meet School of Events Africa
          </span>
          <h2 className="mt-4 text-[clamp(26px,3.4vw,40px)] font-bold text-[#0B0B0C] dark:text-white">
            There is always space to learn.
          </h2>
        </div>
      </Reveal>
      <Reveal delay={100}>
        <video
          className="aspect-video w-full rounded-3xl bg-black object-cover shadow-xl"
          src="/videos/soea-promo.mp4"
          poster="/videos/soea-promo-poster.jpg"
          controls
          playsInline
          preload="none"
          aria-label="School of Events Africa promo video"
        />
      </Reveal>
    </div>
  </section>
);

export default PromoVideo;
