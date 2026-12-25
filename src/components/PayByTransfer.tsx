import { useEffect, useState } from "react";
import { ArrowLeft, Check, Copy, Landmark, MessageCircle, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { transfersApi, type BankDetails } from "@/api/transfers";
import type { ProgrammePlan } from "@/api/programmes";
import type { Course } from "@/types";

const naira = (n: number) => `₦${Math.round(n).toLocaleString("en-NG")}`;
/** Price of one copy of Money on the Table (matches the server). */
const BOOK_PRICE = 15000;
/** Where people go if they get stuck (Esther, 22 December 2026). */
const SUPPORT_WHATSAPP = { display: "0903 948 3245", link: "https://wa.me/2349039483245" };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type TransferScope =
  | { kind: "programme"; plans: ProgrammePlan[] }
  | { kind: "course"; course: Course }
  | { kind: "book" }
  | {
      kind: "sponsorship";
      pack: { key: string; name: string; price: number };
      seats: number;
      organisation: string;
      contact: { name: string; email: string; phone: string };
    };

type Person = { name: string; email: string; phone: string };
const blank = (): Person => ({ name: "", email: "", phone: "" });

/** Every way to pay for the programme: in full, or an instalment, for each plan. */
const programmeOptions = (plans: ProgrammePlan[]) =>
  plans.flatMap((p) => {
    const label = `Hybrid Programme, ${p.durationMonths} months`;
    return [
      { value: `${p.slug}:full`, label: `${label}: full payment, ${naira(p.price)}`, amount: p.price, max: p.price, instalment: false },
      {
        value: `${p.slug}:instalment`,
        label: `${label}: instalment, from ${naira(p.instalmentAmount)}`,
        amount: p.instalmentAmount,
        max: p.price,
        instalment: true,
      },
    ];
  });

/**
 * "Having trouble paying with Paystack?" → pay by bank transfer, in two steps
 * (Esther, 22 December 2026):
 *   1. Your details and what you are paying for (the amount is worked out for you).
 *   2. Only then: the account to pay into, the exact amount, and the receipt upload.
 * Every field is required except the optional note. The team approves it in
 * Admin › Bank transfers, which onboards the person like a Paystack payment.
 */
const PayByTransfer = ({
  scope,
  className = "",
  hideCallout = false,
  openSignal = 0,
}: {
  scope: TransferScope;
  className?: string;
  /** For a page that opens the form from its own button (the Partner with us page). */
  hideCallout?: boolean;
  openSignal?: number;
}) => {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [bank, setBank] = useState<BankDetails | null>(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState("");

  const [me, setMe] = useState<Person>(blank());
  const [choice, setChoice] = useState("");
  const [typedAmount, setTypedAmount] = useState("");
  const [sponsor, setSponsor] = useState(false);
  const [people, setPeople] = useState<Person[]>([blank()]);
  const [copies, setCopies] = useState("1");
  const [delivery, setDelivery] = useState("");
  const [paidOn, setPaidOn] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [note, setNote] = useState("");

  const options = scope.kind === "programme" ? programmeOptions(scope.plans) : [];
  const chosen = options.find((o) => o.value === choice);
  const isSponsorship = scope.kind === "sponsorship";
  const count = scope.kind === "sponsorship" ? scope.seats : sponsor && scope.kind !== "book" ? people.length : 1;
  const amount =
    scope.kind === "sponsorship"
      ? scope.pack.price * scope.seats
      : scope.kind === "book"
      ? BOOK_PRICE * Math.max(1, Number(copies) || 1)
      : scope.kind === "course"
        ? Number(scope.course.price) * count
        : chosen?.instalment
          ? Number(typedAmount) || 0
          : (chosen?.amount ?? 0) * count;
  const item =
    scope.kind === "sponsorship"
      ? `Sponsorship: ${scope.seats} ${scope.pack.name} ${scope.seats === 1 ? "place" : "places"} for ${scope.organisation}`
      : scope.kind === "book"
      ? `Money on the Table, ${copies} ${Number(copies) === 1 ? "copy" : "copies"}`
      : scope.kind === "course"
        ? scope.course.title
        : chosen ? `${chosen.label.split(":")[0]}, ${chosen.instalment ? "instalment" : "full payment"}` : "";

  // The Partner with us page opens this form from its own button, with the sponsor's details filled in.
  useEffect(() => {
    if (!openSignal || scope.kind !== "sponsorship") return;
    setMe({ ...scope.contact });
    setStep(1);
    setError("");
    setOpen(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openSignal]);

  useEffect(() => {
    if (step === 2 && !bank) transfersApi.bankDetails().then(setBank).catch(() => setBank(null));
  }, [step, bank]);

  const setCount = (n: number) => {
    const size = Math.max(1, Math.min(20, n || 1));
    setPeople((list) => Array.from({ length: size }, (_, i) => list[i] ?? blank()));
    if (chosen?.instalment) setTypedAmount(String(chosen.amount * size));
  };
  const setPerson = (i: number, key: keyof Person, value: string) =>
    setPeople((list) => list.map((p, j) => (j === i ? { ...p, [key]: value } : p)));

  /** Step 1 → 2: everything about who and what must be filled in first. */
  const toPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!me.name.trim() || !EMAIL_RE.test(me.email.trim()) || !me.phone.trim())
      return setError("Please enter your full name, a valid email address and your phone number.");
    if (scope.kind === "programme" && !chosen) return setError("Please choose what you are paying for.");
    if (chosen?.instalment) {
      const n = Number(typedAmount);
      if (!(n >= chosen.amount * count)) return setError(`An instalment must be at least ${naira(chosen.amount * count)}.`);
      if (n > chosen.max * count) return setError(`The most you can pay is the full ${naira(chosen.max * count)}.`);
    }
    if (scope.kind === "book" && !delivery.trim()) return setError("Please tell us where to deliver your book.");
    if (sponsor && scope.kind !== "book" && scope.kind !== "sponsorship") {
      if (people.some((p) => !p.name.trim() || !EMAIL_RE.test(p.email.trim()) || !p.phone.trim()))
        return setError("Please give a full name, a valid email address and a phone number for each person.");
      const emails = people.map((p) => p.email.trim().toLowerCase());
      if (new Set(emails).size !== emails.length) return setError("Each person needs a different email address.");
    }
    setError("");
    setStep(2);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!paidOn) return setError("Please enter the date you made the transfer.");
    if (!file) return setError("Please attach your payment receipt.");
    const data = new FormData();
    data.append("name", me.name);
    data.append("email", me.email);
    data.append("phone", me.phone);
    if (scope.kind === "sponsorship") {
      data.append("payingFor", "sponsorship");
      data.append("sponsorPackage", scope.pack.key);
      data.append("seats", String(scope.seats));
      data.append("organisation", scope.organisation);
    } else if (scope.kind === "course") {
      data.append("payingFor", "course");
      data.append("courseIds", scope.course.id);
    } else if (scope.kind === "book") {
      data.append("payingFor", "book");
      data.append("quantity", copies);
      data.append("deliveryDetails", delivery);
    } else if (chosen) {
      const [slug, option] = chosen.value.split(":");
      data.append("payingFor", "programme");
      data.append("programmeSlug", slug);
      data.append("option", option);
    }
    if (sponsor && scope.kind !== "book" && scope.kind !== "sponsorship") data.append("people", JSON.stringify(people));
    data.append("amount", String(amount));
    data.append("paidOn", paidOn);
    data.append("note", note);
    data.append("receipt", file);
    setSending(true);
    setError("");
    try {
      const res = await transfersApi.submit(data);
      setDone(res.message);
      setStep(3);
    } catch (err) {
      setError(
        (err as { response?: { data?: { error?: string } } })?.response?.data?.error ||
          "We could not send your receipt. Please try again, or contact support.",
      );
    } finally {
      setSending(false);
    }
  };

  const copy = async () => {
    if (!bank) return;
    try {
      await navigator.clipboard.writeText(bank.accountNumber);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* copying is a convenience only */
    }
  };

  const field = "mt-1 text-base";
  const label = "text-sm font-bold";
  const support = (
    <p className="text-[13.5px] text-muted-foreground">
      Having any trouble?{" "}
      <a href={SUPPORT_WHATSAPP.link} target="_blank" rel="noreferrer" className="font-semibold text-foreground underline">
        <MessageCircle className="mr-1 inline h-4 w-4" />
        Contact support on WhatsApp: {SUPPORT_WHATSAPP.display}
      </a>
    </p>
  );

  return (
    <>
      {!hideCallout && (
      <div className={`rounded-2xl border border-border bg-card p-4 ${className}`}>
        <p className="font-bold">Having trouble paying with Paystack?</p>
        <p className="mt-1 text-[14px] text-muted-foreground">
          You can pay by bank transfer instead. Fill in a short form and we will show you where to pay.
        </p>
        <Button variant="outline" size="sm" className="mt-3" onClick={() => setOpen(true)}>
          <Landmark className="mr-2 h-4 w-4" /> Pay by bank transfer
        </Button>
      </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[92vh] max-w-xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {step === 1 ? "Pay by bank transfer" : step === 2 ? "Make your transfer" : "Receipt received"}
            </DialogTitle>
          </DialogHeader>
          {step < 3 && (
            <p className="text-[13px] font-semibold text-muted-foreground">
              Step {step} of 2: {step === 1 ? "your details and what you are paying for" : "pay and upload your receipt"}
            </p>
          )}

          {step === 1 && (
            <form onSubmit={toPayment} className="grid grid-cols-1 gap-4 [&>*]:min-w-0" noValidate>
              <label className="block">
                <span className={label}>Your full name</span>
                <Input id="pt-name" required value={me.name} onChange={(e) => setMe({ ...me, name: e.target.value })} className={field} />
              </label>
              <label className="block">
                <span className={label}>Your email address</span>
                <Input id="pt-email" type="email" required value={me.email} onChange={(e) => setMe({ ...me, email: e.target.value })} className={field} />
              </label>
              <label className="block">
                <span className={label}>Your phone number</span>
                <Input id="pt-phone" type="tel" required value={me.phone} onChange={(e) => setMe({ ...me, phone: e.target.value })} className={field} />
              </label>

              {scope.kind === "programme" && (
                <fieldset>
                  <legend className={label}>What are you paying for?</legend>
                  <div className="mt-2 grid gap-2">
                    {options.map((o) => (
                      <label
                        key={o.value}
                        className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-3 text-[15px] ${
                          choice === o.value ? "border-primary bg-primary/10 font-semibold" : "border-input"
                        }`}
                      >
                        <input
                          type="radio"
                          name="pt-choice"
                          value={o.value}
                          checked={choice === o.value}
                          onChange={() => {
                            setChoice(o.value);
                            if (o.instalment) setTypedAmount(String(o.amount * count));
                          }}
                          className="accent-[#F4B400]"
                        />
                        {o.label}
                      </label>
                    ))}
                  </div>
                </fieldset>
              )}
              {scope.kind === "sponsorship" && (
                <p className="rounded-xl bg-muted/60 px-3 py-3 text-[15px]">
                  Sponsoring <strong>{scope.seats} {scope.pack.name} {scope.seats === 1 ? "place" : "places"}</strong> for{" "}
                  {scope.organisation}: {naira(scope.pack.price)} each, <strong>{naira(amount)}</strong> in all. Once we confirm
                  your transfer, we email you a sponsor code to share.
                </p>
              )}
              {scope.kind === "course" && (
                <p className="rounded-xl bg-muted/60 px-3 py-3 text-[15px]">
                  Paying for <strong>{scope.course.title}</strong>, {naira(Number(scope.course.price))} per person
                </p>
              )}
              {scope.kind === "book" && (
                <>
                  <label className="block">
                    <span className={label}>Number of copies ({naira(BOOK_PRICE)} each)</span>
                    <Input id="pt-copies" type="number" min={1} max={100} value={copies} onChange={(e) => setCopies(e.target.value)} className={field} />
                  </label>
                  <label className="block">
                    <span className={label}>Delivery address</span>
                    <Textarea id="pt-delivery" rows={2} value={delivery} onChange={(e) => setDelivery(e.target.value)} className={field} />
                  </label>
                </>
              )}

              {scope.kind !== "book" && !isSponsorship && (
                <fieldset>
                  <legend className={label}>Who is this payment for?</legend>
                  <p className="mt-1 text-[13px] text-muted-foreground">
                    Paying for someone else, or a group? Choose "Other people". You can sponsor up to 20 people, and each
                    gets their own account and welcome email.
                  </p>
                  <div className="mt-2 grid gap-2 sm:grid-cols-2">
                    {[
                      { value: false, text: "Just me" },
                      { value: true, text: "Other people (I am sponsoring)" },
                    ].map((o) => (
                      <label
                        key={o.text}
                        className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-3 text-[15px] ${
                          sponsor === o.value ? "border-primary bg-primary/10 font-semibold" : "border-input"
                        }`}
                      >
                        <input
                          type="radio"
                          name="pt-for"
                          checked={sponsor === o.value}
                          onChange={() => {
                            setSponsor(o.value);
                            if (chosen?.instalment) setTypedAmount(String(chosen.amount * (o.value ? people.length : 1)));
                          }}
                          className="accent-[#F4B400]"
                        />
                        {o.text}
                      </label>
                    ))}
                  </div>
                  {sponsor && (
                    <div className="mt-3 space-y-3">
                      <label className="flex items-center gap-3">
                        <span className={label}>How many people?</span>
                        <Input id="pt-count" type="number" min={1} max={20} value={people.length} onChange={(e) => setCount(Number(e.target.value))} className="w-24 text-base" />
                      </label>
                      {people.map((p, i) => (
                        <div key={i} className="grid gap-2 rounded-xl border border-input p-3 [&>*]:min-w-0">
                          <span className="text-sm font-bold">Person {i + 1}</span>
                          <Input aria-label={`Person ${i + 1} full name`} placeholder="Full name" value={p.name} onChange={(e) => setPerson(i, "name", e.target.value)} className="text-base" />
                          <Input aria-label={`Person ${i + 1} email`} type="email" placeholder="Their email address" value={p.email} onChange={(e) => setPerson(i, "email", e.target.value)} className="text-base" />
                          <Input aria-label={`Person ${i + 1} phone`} type="tel" placeholder="Their phone number" value={p.phone} onChange={(e) => setPerson(i, "phone", e.target.value)} className="text-base" />
                        </div>
                      ))}
                    </div>
                  )}
                </fieldset>
              )}

              {chosen?.instalment ? (
                <label className="block">
                  <span className={label}>How much will you pay?</span>
                  <Input id="pt-amount" inputMode="numeric" value={typedAmount} onChange={(e) => setTypedAmount(e.target.value.replace(/[^\d]/g, ""))} className={field} />
                  <span className="mt-1 block text-[12.5px] text-muted-foreground">
                    At least {naira(chosen.amount * count)}
                    {count > 1 ? ` (${naira(chosen.amount)} for each of ${count} people)` : ""}. You can pay more to clear
                    the balance early, up to {naira(chosen.max * count)}.
                  </span>
                </label>
              ) : (
                amount > 0 && (
                  <p className="rounded-xl bg-primary/15 px-3 py-3 text-[15px]">
                    Amount to pay: <strong>{naira(amount)}</strong>
                    {count > 1 ? ` for ${count} people` : ""}
                  </p>
                )
              )}

              {error && <p className="font-semibold text-destructive">{error}</p>}
              <Button type="submit">Continue to payment</Button>
              {support}
            </form>
          )}

          {step === 2 && (
            <form onSubmit={submit} className="grid grid-cols-1 gap-4 [&>*]:min-w-0" noValidate>
              <div className="rounded-2xl bg-[#0B0B0C] p-5 text-white">
                <p className="text-sm text-white/70">Transfer exactly</p>
                <p className="text-3xl font-extrabold text-primary">{naira(amount)}</p>
                <p className="mt-1 text-sm text-white/70">for {item}{count > 1 ? ` (${count} people)` : ""}</p>
                {bank ? (
                  <dl className="mt-4 grid gap-2 text-[15px]">
                    <div className="flex justify-between gap-3"><dt className="text-white/70">Bank</dt><dd className="font-bold">{bank.bankName}</dd></div>
                    <div className="flex items-center justify-between gap-3">
                      <dt className="text-white/70">Account number</dt>
                      <dd className="flex items-center gap-2 font-bold">
                        {bank.accountNumber}
                        <button type="button" onClick={copy} aria-label="Copy account number" className="rounded p-1 text-white/70 hover:text-white">
                          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                        </button>
                      </dd>
                    </div>
                    <div className="flex justify-between gap-3"><dt className="text-white/70">Account name</dt><dd className="text-right font-bold">{bank.accountName}</dd></div>
                  </dl>
                ) : (
                  <p className="mt-4 text-sm text-white/70">Loading the account details…</p>
                )}
              </div>
              <p className="text-[14px] text-muted-foreground">
                Once you have made the transfer, add the date and upload your receipt below.
              </p>
              <label className="block">
                <span className={label}>Date of transfer</span>
                <Input id="pt-date" type="date" required value={paidOn} onChange={(e) => setPaidOn(e.target.value)} className={field} />
              </label>
              <label className="block">
                <span className={label}>Payment receipt</span>
                <span className="mt-1 flex min-w-0 cursor-pointer items-center gap-3 rounded-md border border-dashed border-input px-4 py-3 text-[15px] hover:border-primary">
                  <Upload className="h-4 w-4 shrink-0" />
                  <span className="truncate">{file ? file.name : "Choose a photo, screenshot or PDF of your receipt"}</span>
                  <input type="file" accept="image/*,application/pdf" className="sr-only" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
                </span>
              </label>
              <label className="block">
                <span className={label}>Anything we should know?</span> <span className="text-sm text-muted-foreground">(optional)</span>
                <Textarea id="pt-note" rows={2} value={note} onChange={(e) => setNote(e.target.value)} className={field} />
              </label>
              {error && <p className="font-semibold text-destructive">{error}</p>}
              <div className="flex flex-wrap gap-2">
                <Button type="button" variant="outline" onClick={() => { setError(""); setStep(1); }}>
                  <ArrowLeft className="mr-1 h-4 w-4" /> Back
                </Button>
                <Button type="submit" disabled={sending}>{sending ? "Sending…" : "I have paid: send my receipt"}</Button>
              </div>
              {support}
            </form>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <p className="rounded-2xl bg-primary/15 px-5 py-4 font-semibold">{done}</p>
              {support}
              <Button onClick={() => setOpen(false)}>Close</Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};

export default PayByTransfer;
