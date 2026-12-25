import { useEffect, useState } from "react";
import { CalendarDays, Loader2, Video } from "lucide-react";
import { toast } from "sonner";
import MainLayout from "@/components/layouts/MainLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { webinarApi, type WebinarPublic } from "@/api/webinar";
import { errorMessage } from "@/api/programmes";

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
    } catch (err) {
      toast.error(errorMessage(err, "Couldn't register you. Please try again."));
    } finally {
      setSending(false);
    }
  };

  const when = info.date ? `${info.date}${info.time ? `, ${info.time}` : ""}` : "Date to be announced";

  return (
    <MainLayout>
      <section className="bg-[#0B0B0C] px-6 py-14 text-white md:py-20">
        <div className="mx-auto grid max-w-[1180px] gap-10 lg:grid-cols-[1fr_440px] lg:items-start">
          <div>
            <span className="text-[12px] font-extrabold uppercase tracking-[0.14em] text-primary">Free webinar</span>
            <h1 className="mt-3 text-[clamp(36px,5.5vw,64px)] font-extrabold leading-[1.02]">{info.title}</h1>
            <p className="mt-5 max-w-xl text-[17px] leading-relaxed text-zinc-300">
              What does it really take to build a career in events: natural talent, or the right training? Join
              School of Events Africa for a free live conversation about the skills, the business and the path to
              getting paid for what you love.
            </p>
            <dl className="mt-8 grid max-w-xl gap-3 sm:grid-cols-2">
              <div className="flex items-start gap-3 rounded-2xl border border-white/15 p-4">
                <CalendarDays className="mt-0.5 h-5 w-5 text-primary" aria-hidden="true" />
                <div>
                  <dt className="text-[13px] text-zinc-400">When</dt>
                  <dd className="font-bold">{when}</dd>
                </div>
              </div>
              <div className="flex items-start gap-3 rounded-2xl border border-white/15 p-4">
                <Video className="mt-0.5 h-5 w-5 text-primary" aria-hidden="true" />
                <div>
                  <dt className="text-[13px] text-zinc-400">Where</dt>
                  <dd className="font-bold">Online, free</dd>
                </div>
              </div>
            </dl>
            {info.host && <p className="mt-4 text-zinc-300">Hosted by {info.host}</p>}
            {!info.date && (
              <p className="mt-4 max-w-xl text-[14.5px] text-zinc-400">
                Register now to save your seat. We will email you the date, time and joining link as soon as they are
                confirmed.
              </p>
            )}
          </div>

          <div className="rounded-3xl bg-white p-6 text-foreground md:p-8 dark:bg-[#151517]">
            {done ? (
              <div role="status">
                <h2 className="text-2xl font-extrabold">You are registered</h2>
                <p className="mt-2 text-muted-foreground">{done}</p>
              </div>
            ) : !info.open ? (
              <div>
                <h2 className="text-2xl font-extrabold">Registration is closed</h2>
                <p className="mt-2 text-muted-foreground">Follow us for the next webinar.</p>
              </div>
            ) : (
              <form onSubmit={submit} className="grid gap-4">
                <h2 className="text-2xl font-extrabold">Save your free seat</h2>
                <div className="grid gap-1.5">
                  <Label htmlFor="wb-name">Full name</Label>
                  <Input id="wb-name" required value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="wb-email">Email address</Label>
                  <Input id="wb-email" type="email" required value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="wb-wa">WhatsApp number</Label>
                  <Input id="wb-wa" type="tel" required value={form.whatsapp} onChange={(e) => setForm((f) => ({ ...f, whatsapp: e.target.value }))} />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="wb-role">What do you do? (optional)</Label>
                  <Input
                    id="wb-role"
                    placeholder="For example: student, planner, decorator"
                    value={form.role}
                    onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
                  />
                </div>
                <Button type="submit" disabled={!complete || sending} className="h-12 rounded-full text-[15px] font-bold">
                  {sending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : "Register for free"}
                </Button>
              </form>
            )}
          </div>
        </div>
      </section>
    </MainLayout>
  );
};

export default Webinar;
