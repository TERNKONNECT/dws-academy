import { Link } from "react-router-dom";
import MainLayout from "@/components/layouts/MainLayout";
import { GallerySection } from "@/components/gallery/GallerySection";

const Gallery = () => {
  return (
    <MainLayout>
      <div className="bg-white text-[#141414]">
        <section className="relative overflow-hidden bg-[#141414] text-white">
          <img
            src="/soea-class-2026.jpg"
            alt=""
            className="absolute inset-0 h-full w-full object-cover object-[50%_30%] opacity-45"
          />
          <div className="relative mx-auto flex max-w-[1200px] flex-col gap-3.5 px-6 pb-14 pt-20 md:pt-24">
            <p className="text-[13px] font-extrabold tracking-[0.2em] text-primary">GALLERY</p>
            <h1 className="max-w-[720px] text-[36px] font-black leading-[1.05] tracking-[-0.03em] md:text-[52px]">
              Moments from our classes, graduations and events
            </h1>
            <p className="max-w-[600px] text-[17px] text-[#E4E4E4] md:text-[18px]">Real learners, real events, across Lagos.</p>
          </div>
        </section>

        <div className="mx-auto flex max-w-[1200px] flex-col gap-10 px-6 pb-16 pt-8">
          <GallerySection />

          <section className="flex flex-wrap items-center justify-between gap-5 rounded-[28px] bg-primary p-7 md:p-[34px]">
            <div className="flex flex-[1_1_380px] flex-col gap-1.5">
              <h2 className="text-[26px] font-black md:text-[28px]">Want to be in the next album?</h2>
              <p className="text-[16px]">Intake 1 starts 19 January 2027, online and on the ground.</p>
            </div>
            <Link
              to="/join"
              className="rounded-full bg-[#141414] px-[26px] py-[15px] text-[16px] font-black text-white hover:bg-black"
            >
              Join Intake 1
            </Link>
          </section>
        </div>
      </div>
    </MainLayout>
  );
};

export default Gallery;
