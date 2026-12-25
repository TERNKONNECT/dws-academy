import { useCallback, useEffect, useState } from "react";
import { Copy, Plus, Ticket } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { EmptyState } from "@/components/shared/EmptyState";
import { couponsApi, type AdminCoupon } from "@/api/coupons";
import { errorMessage, shortDate } from "@/api/programmes";

type Data = Awaited<ReturnType<typeof couponsApi.admin>>;

const empty = {
  code: "",
  sponsor: "",
  appliesTo: "programme" as "programme" | "course" | "starter",
  programmeSlug: "hybrid-3-month",
  courseId: "",
  seats: "20",
  expiresAt: "",
  note: "",
};

const selectClass =
  "h-10 w-full rounded-md border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring";

/**
 * Sponsor codes: a partner pays the team, you make a code with a number of places,
 * and their people enter it on the Join page or a course page to join for free.
 */
const SponsorCodes = () => {
  const [data, setData] = useState<Data | null>(null);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(empty);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    couponsApi
      .admin()
      .then(setData)
      .catch((err) => toast.error(errorMessage(err, "Couldn't load sponsor codes")));
  }, []);
  useEffect(load, [load]);

  const set = (key: keyof typeof empty, value: string) => setForm((f) => ({ ...f, [key]: value }));

  const create = async () => {
    setBusy(true);
    try {
      const res = await couponsApi.create({
        code: form.code.trim() || undefined,
        sponsor: form.sponsor.trim(),
        appliesTo: form.appliesTo,
        programmeSlug: form.appliesTo === "programme" ? form.programmeSlug : undefined,
        courseId: form.appliesTo === "course" ? form.courseId : undefined,
        seats: Number(form.seats) || 1,
        expiresAt: form.expiresAt || undefined,
        note: form.note,
      });
      toast.success(res.message);
      setOpen(false);
      setForm(empty);
      load();
    } catch (err) {
      toast.error(errorMessage(err, "Couldn't make the code"));
    } finally {
      setBusy(false);
    }
  };

  const toggle = async (c: AdminCoupon) => {
    try {
      await couponsApi.update(c.id, { active: !c.active });
      load();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  const copy = (c: AdminCoupon) => {
    const what = c.appliesTo === "starter"
      ? "3 online courses of your choice"
      : c.appliesTo === "programme"
      ? data?.programmes.find((p) => p.slug === c.programmeSlug)?.name
      : data?.courses.find((x) => x.id === c.courseId)?.title;
    const text = `Your sponsored place at School of Events Africa${c.sponsor ? `, from ${c.sponsor}` : ""}: go to schoolofeventsafrica.com/${c.appliesTo === "programme" ? "join" : "courses"}?code=${c.code}, create your account and use the code ${c.code}${what ? ` to join ${what}` : ""} for free.`;
    navigator.clipboard?.writeText(text).then(
      () => toast.success("Message copied. Paste it to the sponsor."),
      () => toast.error("Couldn't copy"),
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="mb-1 flex items-center gap-3">
            <Ticket className="h-6 w-6 text-muted-foreground" aria-hidden="true" />
            <h1 className="text-2xl font-bold text-foreground">Sponsor codes</h1>
          </div>
          <p className="ml-9 max-w-2xl text-sm text-muted-foreground">
            When a partner or sponsor pays for places, make a code here and share it with them. Their people enter it
            on the Join page or a course page and join for free, until the places run out.
          </p>
        </div>
        <Button className="gap-2 font-bold" onClick={() => setOpen(true)}>
          <Plus className="h-4 w-4" aria-hidden="true" /> New sponsor code
        </Button>
      </div>

      {!data ? null : data.coupons.length === 0 ? (
        <EmptyState title="No sponsor codes yet" description="Make one when a partner or sponsor pays for places." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {data.coupons.map((c) => {
            const what = c.appliesTo === "starter"
              ? "Starter: any 3 courses"
              : c.appliesTo === "programme"
              ? data.programmes.find((p) => p.slug === c.programmeSlug)?.name
              : data.courses.find((x) => x.id === c.courseId)?.title;
            const expired = c.expiresAt && new Date(c.expiresAt).getTime() < Date.now();
            return (
              <Card key={c.id}>
                <CardContent className="space-y-3 p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-mono text-xl font-extrabold tracking-wide text-foreground">{c.code}</p>
                      <p className="text-sm text-muted-foreground">{c.sponsor || "No sponsor name"} · {what ?? "—"}</p>
                    </div>
                    <Badge
                      className={
                        !c.active || expired
                          ? "bg-muted text-muted-foreground hover:bg-muted"
                          : "bg-emerald-100 text-emerald-900 hover:bg-emerald-100"
                      }
                    >
                      {!c.active ? "Switched off" : expired ? "Expired" : "Active"}
                    </Badge>
                  </div>
                  <div>
                    <div className="flex justify-between text-sm">
                      <span>{c.used} of {c.seats} places used</span>
                      {c.expiresAt && <span className="text-muted-foreground">Ends {shortDate(c.expiresAt)}</span>}
                    </div>
                    <div className="mt-1 h-2 overflow-hidden rounded-full bg-muted" aria-hidden="true">
                      <div className="h-full bg-yellow-400" style={{ width: `${Math.min(100, (c.used / c.seats) * 100)}%` }} />
                    </div>
                  </div>
                  {c.people.length > 0 && (
                    <details className="text-sm">
                      <summary className="cursor-pointer font-semibold">Who has used it ({c.people.length})</summary>
                      <ul className="mt-2 space-y-1 text-muted-foreground">
                        {c.people.map((p) => (
                          <li key={`${p.email}-${p.at}`}>{p.name} · {p.email} · {shortDate(p.at)}</li>
                        ))}
                      </ul>
                    </details>
                  )}
                  <div className="flex flex-wrap gap-2">
                    <Button size="sm" variant="outline" className="gap-1.5" onClick={() => copy(c)}>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" /> Copy message for the sponsor
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => toggle(c)}>
                      {c.active ? "Switch off" : "Switch on"}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>New sponsor code</DialogTitle>
            <DialogDescription>
              Each person who uses the code joins for free and takes one place. Nothing is charged on Paystack.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4">
            <div className="grid gap-1.5">
              <Label htmlFor="sc-sponsor">Sponsor or partner</Label>
              <Input id="sc-sponsor" placeholder="For example: Lagos State Employment Trust Fund" value={form.sponsor} onChange={(e) => set("sponsor", e.target.value)} />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="sc-code">Code (leave blank to make one)</Label>
              <Input id="sc-code" placeholder="For example: LSETF-2027" value={form.code} onChange={(e) => set("code", e.target.value.toUpperCase())} />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="sc-what">What it opens</Label>
              <select id="sc-what" className={selectClass} value={form.appliesTo} onChange={(e) => set("appliesTo", e.target.value)}>
                <option value="programme">A hybrid programme</option>
                <option value="starter">Starter: any 3 courses they choose</option>
                <option value="course">One course</option>
              </select>
            </div>
            {form.appliesTo === "programme" ? (
              <div className="grid gap-1.5">
                <Label htmlFor="sc-prog">Programme</Label>
                <select id="sc-prog" className={selectClass} value={form.programmeSlug} onChange={(e) => set("programmeSlug", e.target.value)}>
                  {(data?.programmes ?? []).map((p) => (
                    <option key={p.slug} value={p.slug}>{p.name}</option>
                  ))}
                </select>
              </div>
            ) : form.appliesTo === "starter" ? (
              <p className="text-sm text-muted-foreground">Each person chooses any 3 paid online courses when they use the code.</p>
            ) : (
              <div className="grid gap-1.5">
                <Label htmlFor="sc-course">Course</Label>
                <select id="sc-course" className={selectClass} value={form.courseId} onChange={(e) => set("courseId", e.target.value)}>
                  <option value="" disabled>Choose a course</option>
                  {(data?.courses ?? []).map((c) => (
                    <option key={c.id} value={c.id}>{c.title}</option>
                  ))}
                </select>
              </div>
            )}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-1.5">
                <Label htmlFor="sc-seats">Number of places</Label>
                <Input id="sc-seats" inputMode="numeric" value={form.seats} onChange={(e) => set("seats", e.target.value.replace(/\D/g, ""))} />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="sc-end">Last day to use it (optional)</Label>
                <Input id="sc-end" type="date" value={form.expiresAt} onChange={(e) => set("expiresAt", e.target.value)} />
              </div>
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="sc-note">Note for the team (optional)</Label>
              <Textarea id="sc-note" rows={2} value={form.note} onChange={(e) => set("note", e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button
              className="font-bold"
              onClick={create}
              disabled={busy || !form.seats || (form.appliesTo === "course" && !form.courseId)}
            >
              {busy ? "Making…" : "Make the code"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SponsorCodes;
