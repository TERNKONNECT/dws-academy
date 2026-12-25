import { useEffect, useState } from "react";
import { Landmark, Loader2, Minus, Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import PayByTransfer from "@/components/PayByTransfer";
import PaystackFeeNote from "@/components/PaystackFeeNote";
import { sponsorshipsApi, type SponsorPackage } from "@/api/sponsorships";
import { errorMessage, naira } from "@/api/programmes";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Shown straight away, and kept if the API can't be reached.
const FALLBACK: SponsorPackage[] = [
  { key: "starter", name: "Starter", what: "Three online courses of each person's choice", price: 90000 },
  { key: "hybrid-3-month", name: "Hybrid Seat", what: "One three-month intake: live classes, practicals, mentorship", price: 350000 },
  { key: "professional-year", name: "Professional Year", what: "Twelve months, all three intakes", price: 500000 },
];

/**
 * Sponsors pay for places straight away (Esther, 25 December 2026): choose a
 * package and how many people, pay by Paystack or bank transfer, and get a
 * sponsor code by email to share. The team reaches out afterwards.
 */
const SponsorCheckout = () => {
  const [packages, setPackages] = useState<SponsorPackage[]>(FALLBACK);
  const [maxSeats, setMaxSeats] = useState(500);
  const [key, setKey] = useState("hybrid-3-month");
  const [seats, setSeats] = useState(10);
  const [form, setForm] = useState({ organisation: "", contactName: "", email: "", phone: "" });
  const [error, setError] = useState("");
  const [paying, setPaying] = useState(false);
  const [transferSignal, setTransferSignal] = useState(0);

  useEffect(() => {
    sponsorshipsApi
      .packages()
      .then((r) => {
        if (r.packages?.length) setPackages(r.packages);
        if (r.maxSeats) setMaxSeats(r.maxSeats);
      })
      .catch(() => undefined);
  }, []);

  const pack = packages.find((p) => p.key === key) ?? packages[0];
  const total = pack.price * seats;
  const setSeatCount = (n: number) => setSeats(Math.max(1, Math.min(maxSeats, Math.round(n) || 1)));
  const set = (k: keyof typeof form, v: string) => {
    setForm((f) => ({ ...f, [k]: v }));
    setError("");
  };

  const check = () => {
    if (Object.values(form).some((v) => !v.trim())) {
      setError("Please fill in your organisation, your name, email address and phone number.");
      return false;
    }
    if (!EMAIL_RE.test(form.email.trim())) {
      setError("Please enter a valid email address.");
      return false;
    }
    setError("");
    return true;
  };

  const payNow = async () => {
    if (!check()) return;
    setPaying(true);
    try {
      const res = await sponsorshipsApi.checkout({ package: pack.key, seats, ...form });
      window.location.href = res.authorizationUrl;
    } catch (err) {
      toast.error(errorMessage(err, "Couldn't start the payment. Please try again."));
      setPaying(false);
    }
  };

  const field = (k: keyof typeof form, label: string, type = "text") => (
    <div className="grid gap-1.5">
      <Label htmlFor={`sp-${k}`}>{label}</Label>
      <Input id={`sp-${k}`} type={type} required value={form[k]} onChange={(e) => set(k, e.target.value)} className="h-11 text-base" />
    </div>
  );

  return (
    <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_380px]">
      <div className="space-y-6">
        <fieldset>
          <legend className="mb-3 font-bold text-foreground">1. Choose a package</legend>
          <div className="grid gap-3 sm:grid-cols-3">
            {packages.map((p) => (
              <label
                key={p.key}
                className={`flex cursor-pointer flex-col gap-1 rounded-2xl border-2 bg-card p-4 transition-colors ${
                  p.key === key ? "border-primary bg-primary/10" : "border-border hover:border-foreground/30"
                }`}
              >
                <input
                  type="radio"
                  name="sp-package"
                  value={p.key}
                  checked={p.key === key}
                  onChange={() => setKey(p.key)}
                  className="sr-only"
                />
                <span className="font-extrabold text-foreground">{p.name}</span>
                <span className="text-[13.5px] text-muted-foreground">{p.what}</span>
                <span className="mt-auto pt-2 text-lg font-extrabold text-foreground">
                  {naira(p.price)} <span className="text-[13px] font-semibold text-muted-foreground">per person</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <div>
          <Label htmlFor="sp-seats" className="mb-3 block font-bold text-foreground">
            2. How many people are you sponsoring?
          </Label>
          <div className="flex items-center gap-2">
            <Button type="button" variant="outline" size="icon" aria-label="One fewer" onClick={() => setSeatCount(seats - 1)} className="h-11 w-11">
              <Minus className="h-4 w-4" />
            </Button>
            <Input
              id="sp-seats"
              type="number"
              min={1}
              max={maxSeats}
              value={seats}
              onChange={(e) => setSeatCount(Number(e.target.value))}
              className="h-11 w-24 text-center text-lg font-bold"
            />
            <Button type="button" variant="outline" size="icon" aria-label="One more" onClick={() => setSeatCount(seats + 1)} className="h-11 w-11">
              <Plus className="h-4 w-4" />
            </Button>
          </div>
          {seats >= 10 && (
            <p className="mt-2 text-[13.5px] text-muted-foreground">
              Sponsoring a group of 10 or more? You can pay now, or{" "}
              <a href="#enquiry" className="font-semibold text-foreground underline">talk to us first</a> about a cohort
              built for your group.
            </p>
          )}
        </div>

        <fieldset className="grid gap-4">
          <legend className="mb-3 font-bold text-foreground">3. Your details</legend>
          {field("organisation", "Organisation (or your name, if sponsoring personally)")}
          <div className="grid gap-4 sm:grid-cols-2">
            {field("contactName", "Your name")}
            {field("phone", "Phone number", "tel")}
          </div>
          {field("email", "Email address (we send the sponsor code here)", "email")}
        </fieldset>
      </div>

      <aside className="h-fit rounded-3xl bg-[#0B0B0C] p-6 text-white lg:sticky lg:top-24">
        <p className="text-[12px] font-extrabold uppercase tracking-[0.14em] text-primary">Your sponsorship</p>
        <p className="mt-3 text-[15px] text-zinc-300">
          {seats} × {pack.name} at {naira(pack.price)}
        </p>
        <p className="mt-1 text-4xl font-extrabold">{naira(total)}</p>
        <ul className="mt-4 space-y-2 text-[14px] text-zinc-300">
          <li>• You get a sponsor code by email with {seats} {seats === 1 ? "place" : "places"}.</li>
          <li>• Share it with your people. Each person joins for free with it.</li>
          {pack.key === "starter" && <li>• Each person chooses their own three online courses.</li>}
          <li>• Our team will reach out to thank you and agree progress updates.</li>
        </ul>
        {error && (
          <p role="alert" className="mt-4 rounded-lg bg-red-500/15 px-3 py-2 text-[14px] text-red-200">
            {error}
          </p>
        )}
        <Button onClick={payNow} disabled={paying} className="mt-5 h-12 w-full rounded-full text-[15px] font-bold">
          {paying ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : `Pay ${naira(total)} with Paystack`}
        </Button>
        <div className="mt-2 [&_p]:!text-zinc-400">
          <PaystackFeeNote />
        </div>
        <Button
          variant="outline"
          onClick={() => check() && setTransferSignal((n) => n + 1)}
          className="mt-3 h-11 w-full rounded-full border-white/30 bg-transparent text-white hover:bg-white/10 hover:text-white"
        >
          <Landmark className="mr-2 h-4 w-4" aria-hidden="true" /> Pay by bank transfer instead
        </Button>
        <p className="mt-2 text-[12.5px] text-zinc-400">
          For large amounts, Paystack's bank transfer option or a direct transfer often works best.
        </p>
      </aside>

      <PayByTransfer
        hideCallout
        openSignal={transferSignal}
        scope={{
          kind: "sponsorship",
          pack: { key: pack.key, name: pack.name, price: pack.price },
          seats,
          organisation: form.organisation.trim(),
          contact: { name: form.contactName.trim(), email: form.email.trim(), phone: form.phone.trim() },
        }}
      />
    </div>
  );
};

export default SponsorCheckout;
