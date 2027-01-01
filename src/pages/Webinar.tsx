import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import MainLayout from "@/components/layouts/MainLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { webinarApi, type WebinarPublic } from "@/api/webinar";
import { errorMessage } from "@/api/programmes";
import { trackEvent } from "@/lib/analytics";
import { withTimeZone } from "@/lib/utils";

const FALLBACK: WebinarPublic = { title: "Talent or Training?", date: "", time: "", host: "", open: true };

/** Free webinar sign-up. Details are filled in later in the admin and emailed to everyone registered. */
const Webinar = () => {
  const [info, setInfo] = useState<WebinarPublic>(FALLBACK);
  const [form, setForm] = useState({ name: "", email: "", whatsapp: "", role: "" });
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState("");

  useEffect(() => {
    webinarApi.get().then(setInfo).catch(() => undefined);
  }, []);

  const complete = form.name.trim() && form.email.trim() && form.whatsapp.trim();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!complete) return;
    setSending(true);
    try {
      const res = await webinarApi.register(form);
      setDone(res.message);
      trackEvent("Lead", { content_name: "Webinar" });
    } catch (err) {
      toast.error(errorMessage(err, "Couldn't register you. Please try again."));
    } finally {
      setSending(false);
    }
  };

  const hl = "font-serif italic font-bold tracking-normal [background:linear-gradient(transparent_60%,hsl(var(--primary))_60%)]";

  return (
    <MainLayout>
      <div className="bg-white text-[#141414]">
        <section className="bg-[linear-gradient(135deg,#F3EFE6_0%,#F8E7A6_100%)]">
          <div className="mx-auto flex max-w-[1200px] flex-wrap items-center gap-12 px-6 py-12 md:py-14">
            <div className="flex flex-[1_1_440px] flex-col gap-[18px]">
              <span className="self-start rounded-full bg-[#141414] px-4 py-2 text-[14px] font-black tracking-[0.06em] text-primary">
                FREE WEBINAR
              </span>
              <h1 className="text-[46px] font-black leading-[0.98] tracking-[-0.04em] md:text-[64px]">
                YOU HAVE
                <br />
                THE <span className={hl}>gift.</span>
              </h1>
              <p className="text-[28px] font-black leading-[1.05] tracking-[-0.03em] md:text-[38px]">
                DO YOU HAVE THE <span className={hl}>business?</span>
              </p>
              <p className="max-w-[480px] text-[18px] leading-relaxed text-[#3D3B36] md:text-[19px]">
                Many of us believe we were blessed with a gift for events. You were. But a gift is not a business.
              </p>
              <a
                href="#register"
                className="mt-1 self-start rounded-full bg-primary px-[26px] py-[15px] text-[16px] font-black hover:bg-primary/90"
              >
                Register free
              </a>
            </div>
            <div className="relative mx-auto w-full max-w-[340px] flex-[0_1_400px] md:mx-0 md:max-w-none">
              <div className="absolute inset-[24px_-12px_-12px_24px] rounded-3xl bg-primary md:inset-[24px_-18px_-18px_24px]" aria-hidden="true" />
              <img
                src="/webinar-adesuwa.webp"
                alt="Adesuwa Olanrewaju-Dada, the webinar speaker"
                width={720}
                height={1000}
                className="relative block aspect-[4/5] w-full rounded-3xl border-[10px] border-white object-cover object-[50%_20%]"
              />
              <div className="absolute bottom-4 left-1/2 w-max -translate-x-1/2 rounded-xl bg-white px-4 py-2 text-center shadow-md">
                <p className="text-[11px] font-extrabold tracking-[0.16em] text-amber-700">SPEAKER</p>
                <p className="text-[15px] font-extrabold">Adesuwa Olanrewaju-Dada</p>
              </div>
              <div
                aria-hidden="true"
                className="absolute -left-4 bottom-10 flex h-[112px] w-[112px] -rotate-[8deg] flex-col items-center justify-center rounded-full border-[3px] border-dashed border-primary bg-[#141414] text-center text-white md:-left-9 md:h-[132px] md:w-[132px]"
              >
                <span className="text-[12px] font-black tracking-[0.1em] text-primary md:text-[13px]">TALENT OR</span>
                <span className="font-serif text-[19px] italic md:text-[22px]">Training?</span>
              </div>
            </div>
          </div>
        </section>

        <div className="mx-auto flex max-w-[1200px] flex-wrap items-start gap-10 px-6 pb-16 pt-12">
          <div className="flex min-w-0 flex-[1_1_440px] flex-col gap-7">
            <section className="flex flex-col gap-4">
              <h2 className="text-[26px] font-black">What we will cover</h2>
              <ol className="flex flex-col gap-3.5">
                {[
                  "Why a gift alone keeps planners busy",
                  "The business skills nobody taught you",
                  "An alumni story, plus live Q&A",
                ].map((t, i) => (
                  <li key={t} className="flex items-center gap-3.5 text-[17px] font-semibold md:text-[18px]">
                    <span className="flex h-[34px] w-[34px] flex-none items-center justify-center rounded-full bg-[#141414] font-black text-primary">
                      {i + 1}
                    </span>
                    {t}
                  </li>
                ))}
              </ol>
            </section>
            <section className="flex flex-col gap-4">
              <h2 className="text-[26px] font-black">Who you will hear from</h2>
              <ul className="grid grid-cols-3 gap-3 sm:gap-4">
                {[
                  { src: "/webinar-adesuwa.webp", role: "Speaker", name: "Adesuwa Olanrewaju-Dada" },
                  { src: "/webinar-tobi.webp", role: "SOEA alumni", name: "Adeyemo Tobi" },
                  { src: "/webinar-debbie.webp", role: "Host", name: "Debbie Falade" },
                ].map((p) => (
                  <li key={p.name} className="flex flex-col items-center gap-2 text-center">
                    <img
                      src={p.src}
                      alt={`${p.name}, ${p.role.toLowerCase()}`}
                      width={480}
                      height={480}
                      loading="lazy"
                      className="aspect-square w-full rounded-2xl border-[5px] border-white object-cover object-top shadow-[6px_6px_0_hsl(var(--primary))]"
                    />
                    <span className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-amber-700">{p.role}</span>
                    <span className="text-[14px] font-extrabold leading-tight sm:text-[15px]">{p.name}</span>
                  </li>
                ))}
              </ul>
            </section>
            <dl className="grid grid-cols-2 gap-x-4 gap-y-5 rounded-[20px] bg-[#141414] p-6 text-white md:grid-cols-4">
              {[
                { label: "DATE", value: info.date || "To be announced" },
                { label: "TIME", value: info.time ? withTimeZone(info.time) : "To be announced" },
                { label: "DURATION", value: "45 minutes" },
                { label: "SPEAKER", value: "Adesuwa Olanrewaju-Dada" },
              ].map((d) => (
                <div key={d.label}>
                  <dt className="text-[12px] font-extrabold tracking-[0.14em] text-primary">{d.label}</dt>
                  <dd className="mt-1.5 text-[18px] font-extrabold leading-snug md:text-[19px]">{d.value}</dd>
                </div>
              ))}
            </dl>
            {!info.date && (
              <p className="text-[15px] text-[#3D3B36]">
                Register now to save your seat. As soon as the date, host and joining link are confirmed, we email them to
                everyone who registered.
              </p>
            )}
          </div>

          <div
            id="register"
            className="flex min-w-0 flex-[0_1_420px] scroll-mt-24 flex-col gap-3.5 rounded-3xl bg-white p-6 shadow-[0_20px_50px_rgba(0,0,0,0.08)] md:p-[30px]"
          >
            {done ? (
              <div role="status">
                <h2 className="text-[24px] font-black">You are registered</h2>
                <p className="mt-2 text-[#5C5A55]">{done}</p>
              </div>
            ) : !info.open ? (
              <div>
                <h2 className="text-[24px] font-black">Registration is closed</h2>
                <p className="mt-2 text-[#5C5A55]">Follow us for the next webinar.</p>
              </div>
            ) : (
              <form onSubmit={submit} className="grid gap-3.5">
                <h2 className="text-[24px] font-black">Save your free seat</h2>
                <div className="grid gap-1.5">
                  <Label htmlFor="wb-name">Full name</Label>
                  <Input id="wb-name" required className="h-[46px] text-base" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="wb-email">Email address</Label>
                  <Input id="wb-email" type="email" required className="h-[46px] text-base" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="wb-wa">WhatsApp number</Label>
                  <Input id="wb-wa" type="tel" required className="h-[46px] text-base" value={form.whatsapp} onChange={(e) => setForm((f) => ({ ...f, whatsapp: e.target.value }))} />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="wb-role">What do you do in events? (optional)</Label>
                  <Input
                    id="wb-role"
                    className="h-[46px] text-base"
                    placeholder="For example: planner, decorator, caterer"
                    value={form.role}
                    onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
                  />
                </div>
                <Button type="submit" disabled={!complete || sending} className="mt-1 h-[52px] rounded-full text-[16px] font-black">
                  {sending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : "Register free"}
                </Button>
                <p className="text-center text-[13px] text-[#5C5A55]">Free. 45 minutes. Online.</p>
              </form>
            )}
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default Webinar;
