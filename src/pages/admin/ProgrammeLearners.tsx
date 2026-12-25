import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CalendarClock, Gift, GraduationCap, Layers, Mail, MoreHorizontal, Plus } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { EmptyState } from "@/components/shared/EmptyState";
import { TableSkeleton } from "@/components/shared/SkeletonLoader";
import { useAuthStore } from "@/stores/authStore";
import {
  errorMessage,
  naira,
  programmesApi,
  shortDate,
  type AdminLearner,
  type AdminLearnersResponse,
} from "@/api/programmes";

const STATUS: Record<string, { label: string; className: string }> = {
  active: { label: "Active", className: "bg-green-100 text-green-900 hover:bg-green-100" },
  paid: { label: "Paid in full", className: "bg-emerald-100 text-emerald-900 hover:bg-emerald-100" },
  paused: { label: "Paused", className: "bg-orange-100 text-orange-900 hover:bg-orange-100" },
  cancelled: { label: "Cancelled", className: "bg-muted text-muted-foreground hover:bg-muted" },
};

const emptyForm = {
  name: "",
  email: "",
  phone: "",
  programmeSlug: "professional-year",
  intake: "",
  amountPaid: "",
  paidAt: "",
  note: "",
  sendWelcome: true,
  // "auto" = open what the amount covers; otherwise a number of instalments' worth.
  open: "auto",
  manualBilling: false,
  // Free or test access (no payment, every module open, nothing counted as revenue).
  complimentary: false,
};

const STAGE: Record<string, { label: string; className: string }> = {
  not_started: { label: "Not started", className: "bg-muted text-muted-foreground hover:bg-muted" },
  learning: { label: "Learning", className: "bg-sky-100 text-sky-900 hover:bg-sky-100" },
  nearly_done: { label: "Nearly done", className: "bg-yellow-100 text-yellow-900 hover:bg-yellow-100" },
  finished: { label: "Finished", className: "bg-emerald-100 text-emerald-900 hover:bg-emerald-100" },
};

type Filter = "all" | "nearly_done" | "finished" | "book";

const ProgrammeLearners = () => {
  const role = useAuthStore((s) => s.user?.role);
  const canEdit = role === "admin" || role === "super-admin";
  const [data, setData] = useState<AdminLearnersResponse | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [payFor, setPayFor] = useState<AdminLearner | null>(null);
  const [payAmount, setPayAmount] = useState("");
  const [payNote, setPayNote] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [bookingOpen, setBookingOpen] = useState(false);
  const [bookingLink, setBookingLink] = useState("");
  const [bookFor, setBookFor] = useState<AdminLearner | null>(null);

  const load = useCallback(() => {
    programmesApi
      .adminLearners()
      .then(setData)
      .catch((err) => {
        toast.error(errorMessage(err, "Couldn't load programme learners"));
        setData({ learners: [], stats: { total: 0, paidInFull: 0, dueThisWeek: 0, paused: 0, collected: 0 }, programmes: [], intakes: [] });
      });
  }, []);

  useEffect(load, [load]);

  const set = (key: keyof typeof emptyForm, value: string | boolean) =>
    setForm((f) => ({ ...f, [key]: value }));

  const submitAdd = async () => {
    setSaving(true);
    try {
      const res = await programmesApi.adminEnrol({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        programmeSlug: form.programmeSlug,
        intake: form.intake || undefined,
        amountPaid: form.complimentary ? 0 : Number(form.amountPaid.replace(/[^\d.]/g, "")),
        paidAt: form.paidAt || undefined,
        note: form.note,
        sendWelcome: form.sendWelcome,
        instalmentsGranted: form.open === "auto" ? 0 : Number(form.open),
        manualBilling: form.manualBilling,
        complimentary: form.complimentary,
      });
      toast.success(res.message);
      setAddOpen(false);
      setForm(emptyForm);
      load();
    } catch (err) {
      toast.error(errorMessage(err, "Couldn't add the learner"));
    } finally {
      setSaving(false);
    }
  };

  const submitPayment = async () => {
    if (!payFor) return;
    setSaving(true);
    try {
      await programmesApi.adminRecordPayment(payFor.id, {
        amount: Number(payAmount.replace(/[^\d.]/g, "")),
        note: payNote,
      });
      toast.success("Payment recorded");
      setPayFor(null);
      setPayAmount("");
      setPayNote("");
      load();
    } catch (err) {
      toast.error(errorMessage(err, "Couldn't record the payment"));
    } finally {
      setSaving(false);
    }
  };

  const [editing, setEditing] = useState<AdminLearner | null>(null);
  const [edit, setEdit] = useState({ name: "", phone: "", programmeSlug: "", intake: "", amountPaid: "" });
  const startEdit = (l: AdminLearner) => {
    setEditing(l);
    setEdit({
      name: l.user?.name ?? "",
      phone: l.phone ?? "",
      programmeSlug: l.programme?.slug ?? "",
      intake: l.intake ?? "",
      amountPaid: String(l.amountPaid ?? ""),
    });
  };
  const saveEdit = async () => {
    if (!editing) return;
    setSaving(true);
    try {
      const res = await programmesApi.adminEdit(editing.id, {
        name: edit.name.trim(),
        phone: edit.phone.trim(),
        programmeSlug: edit.programmeSlug,
        intake: edit.intake,
        amountPaid: Number(edit.amountPaid.replace(/[^\d.]/g, "")),
      });
      toast.success(res.message);
      setEditing(null);
      load();
    } catch (err) {
      toast.error(errorMessage(err, "Couldn't save the changes"));
    } finally {
      setSaving(false);
    }
  };

  const resendWelcome = async (l: AdminLearner) => {
    const toastId = toast.loading(`Sending the welcome email to ${l.user?.email}…`);
    try {
      const res = await programmesApi.adminResendWelcome(l.id);
      toast.success(res.message, { id: toastId });
    } catch (err) {
      toast.error(errorMessage(err, "Couldn't send the welcome email"), { id: toastId });
    }
  };

  const [testing, setTesting] = useState(false);
  const sendTests = async () => {
    setTesting(true);
    try {
      const r = await programmesApi.adminTestEmails();
      if (r.failed.length) {
        toast.error(`${r.failed.length} of ${r.total} emails failed: ${r.failed[0].message}`);
      } else {
        toast.success(`Sent ${r.total} sample emails to ${r.sentTo} (the team note went to ${r.teamInbox})`);
      }
    } catch (err) {
      toast.error(errorMessage(err, "Couldn't send the test emails"));
    } finally {
      setTesting(false);
    }
  };

  const openMore = async (learner: AdminLearner, all: boolean) => {
    const count = learner.instalmentCount ?? 1;
    const next = all ? count : Math.min(count, learner.instalmentsPaid + 1);
    try {
      await programmesApi.adminSetAccess(learner.id, { instalmentsGranted: next });
      toast.success(all || next === count ? "All modules are open" : "The next set of modules is open");
      load();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  const toggleManual = async (learner: AdminLearner) => {
    try {
      await programmesApi.adminSetAccess(learner.id, { manualBilling: !learner.manualBilling });
      toast.success(
        learner.manualBilling
          ? "Automatic reminders and pausing are back on"
          : "You're now managing this learner's payments",
      );
      load();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  const togglePause = async (learner: AdminLearner) => {
    try {
      if (learner.status === "paused") {
        await programmesApi.adminResume(learner.id, 7);
        toast.success("Access restored, with 7 more days to pay");
      } else {
        await programmesApi.adminPause(learner.id);
        toast.success("Access paused");
      }
      load();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  const saveBookingLink = async (andSend: boolean) => {
    setSaving(true);
    try {
      const res = await programmesApi.adminSaveBookingLink(bookingLink.trim());
      toast.success(res.message);
      if (andSend && res.liveBookingLink) {
        const sent = await programmesApi.adminSendBookingLink();
        toast.success(sent.message);
      }
      setBookingOpen(false);
      load();
    } catch (err) {
      toast.error(errorMessage(err, "Couldn't save the booking link"));
    } finally {
      setSaving(false);
    }
  };

  const stats = data?.stats;
  const shown = (data?.learners ?? []).filter((l) =>
    filter === "all"
      ? true
      : filter === "book"
        ? l.programme?.slug === "professional-year"
        : l.progress?.stage === filter,
  );
  const selectedPlan = data?.programmes.find((p) => p.slug === form.programmeSlug);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="mb-1 flex items-center gap-3">
            <GraduationCap className="h-6 w-6 text-muted-foreground" aria-hidden="true" />
            <h1 className="text-2xl font-bold text-foreground">Programme learners</h1>
          </div>
          <p className="ml-9 text-sm text-muted-foreground">
            Hybrid 3-month and 12-month learners: what they have paid, what is due and how far they are
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/dashboard/programme-modules">
            <Button variant="outline" className="gap-2">
              <Layers className="h-4 w-4" aria-hidden="true" /> Programme modules
            </Button>
          </Link>
          {canEdit && (
            <Button variant="outline" className="gap-2" onClick={sendTests} disabled={testing}>
              <Mail className="h-4 w-4" aria-hidden="true" /> {testing ? "Sending…" : "Send me test emails"}
            </Button>
          )}
          {canEdit && (
            <Button
              variant="outline"
              className="gap-2"
              onClick={() => {
                setBookingLink(data?.liveBookingLink ?? "");
                setBookingOpen(true);
              }}
            >
              <CalendarClock className="h-4 w-4" aria-hidden="true" /> Live sessions booking link
            </Button>
          )}
          {canEdit && (
            <Button className="gap-2 font-bold" onClick={() => setAddOpen(true)}>
              <Plus className="h-4 w-4" aria-hidden="true" /> Add a learner who paid before
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 xl:grid-cols-7">
        {[
          ["On a programme", stats?.total ?? "–"],
          ["Paid in full", stats?.paidInFull ?? "–"],
          ["Due in the next 7 days", stats?.dueThisWeek ?? "–"],
          ["Paused", stats?.paused ?? "–"],
          ["Collected", stats ? naira(stats.collected) : "–"],
          ["Nearly done (80%+)", stats?.nearlyDone ?? "–"],
          ["Finished", stats?.finished ?? "–"],
        ].map(([label, value]) => (
          <Card key={label as string}>
            <CardContent className="p-4">
              <p className="text-[13px] text-muted-foreground">{label}</p>
              <p className="mt-1 text-2xl font-extrabold text-foreground">{value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Show">
        {(
          [
            ["all", "Everyone"],
            ["nearly_done", "Nearly done"],
            ["finished", "Finished"],
            ["book", "12-month (book)"],
          ] as [Filter, string][]
        ).map(([key, label]) => (
          <Button
            key={key}
            size="sm"
            variant={filter === key ? "default" : "outline"}
            aria-pressed={filter === key}
            onClick={() => setFilter(key)}
          >
            {label}
          </Button>
        ))}
      </div>

      <Card>
        <CardContent className="p-0">
          {!data ? (
            <div className="p-4">
              <TableSkeleton />
            </div>
          ) : data.learners.length === 0 ? (
            <EmptyState
              title="No programme learners yet"
              description="Learners appear here as soon as they pay on Paystack, or when you add someone who paid before."
            />
          ) : (
            <div className="overflow-x-auto">
              <Table className="min-w-[900px]">
                <TableHeader>
                  <TableRow>
                    <TableHead>Learner</TableHead>
                    <TableHead>Programme</TableHead>
                    <TableHead>Paid</TableHead>
                    <TableHead>Next due</TableHead>
                    <TableHead>How</TableHead>
                    <TableHead>Progress</TableHead>
                    <TableHead>Status</TableHead>
                    {canEdit && <TableHead className="w-12"><span className="sr-only">Actions</span></TableHead>}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {shown.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={canEdit ? 8 : 7} className="py-8 text-center text-sm text-muted-foreground">
                        No learners match this filter yet.
                      </TableCell>
                    </TableRow>
                  )}
                  {shown.map((l) => (
                    <TableRow key={l.id}>
                      <TableCell>
                        <div className="font-semibold text-foreground">{l.user?.name}</div>
                        <div className="text-xs text-muted-foreground">
                          {l.user?.email}
                          {l.phone ? ` · ${l.phone}` : ""}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>{l.programme?.name}</div>
                        <div className="text-xs text-muted-foreground">{l.intake}</div>
                      </TableCell>
                      <TableCell>
                        <div className="font-semibold">{l.complimentary ? "Free access" : naira(l.amountPaid)}</div>
                        <div className="text-xs text-muted-foreground">
                          of {naira(l.programme?.price ?? 0)}
                          {l.paymentMode === "instalment" && l.instalmentCount
                            ? ` · ${l.instalmentsPaid} of ${l.instalmentCount}`
                            : ""}
                        </div>
                      </TableCell>
                      <TableCell>
                        {l.status === "paid" ? "—" : l.manualBilling ? "Managed by team" : shortDate(l.nextDueAt)}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {l.source === "complimentary"
                          ? "Free / test access"
                          : l.source === "sponsored"
                            ? "Sponsor code"
                            : l.source === "admin"
                              ? "Added by team"
                              : l.paymentMode === "full"
                                ? "Paystack, in full"
                                : "Paystack, monthly"}
                        {l.instalmentCount ? (
                          <div className="text-xs">
                            Modules open:{" "}
                            {Math.max(l.instalmentsPaid, l.instalmentsGranted || 0) >= l.instalmentCount
                              ? "all"
                              : `${Math.max(l.instalmentsPaid, l.instalmentsGranted || 0)} of ${l.instalmentCount} sets`}
                          </div>
                        ) : null}
                      </TableCell>
                      <TableCell>
                        {l.progress ? (
                          <div className="min-w-[130px]">
                            <div className="flex items-center justify-between gap-2 text-xs">
                              <span className="font-semibold">{l.progress.percent}%</span>
                              <Badge className={STAGE[l.progress.stage]?.className}>{STAGE[l.progress.stage]?.label}</Badge>
                            </div>
                            <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-muted" aria-hidden="true">
                              <div className="h-full rounded-full bg-yellow-400" style={{ width: `${l.progress.percent}%` }} />
                            </div>
                            <div className="mt-1 text-[11px] text-muted-foreground">
                              {l.progress.lastActiveAt ? `Last lesson ${shortDate(l.progress.lastActiveAt)}` : "No lessons yet"}
                            </div>
                          </div>
                        ) : (
                          "—"
                        )}
                        {l.programme?.slug === "professional-year" && (
                          <button
                            type="button"
                            className="mt-1 text-left text-[11px] font-semibold underline underline-offset-2"
                            onClick={() => setBookFor(l)}
                          >
                            {l.book ? "Book: address received" : "Book: no address yet"}
                          </button>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge className={STATUS[l.status]?.className}>{STATUS[l.status]?.label ?? l.status}</Badge>
                      </TableCell>
                      {canEdit && (
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" aria-label={`Actions for ${l.user?.name}`}>
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => startEdit(l)}>Edit details or programme</DropdownMenuItem>
                              <DropdownMenuItem onClick={() => resendWelcome(l)}>Resend welcome email</DropdownMenuItem>
                              {l.status !== "paid" && (
                                <DropdownMenuItem onClick={() => setPayFor(l)}>Record a payment</DropdownMenuItem>
                              )}
                              {l.status !== "paid" && (l.instalmentCount ?? 0) > l.instalmentsPaid + 1 && (
                                <DropdownMenuItem onClick={() => openMore(l, false)}>Open the next set of modules</DropdownMenuItem>
                              )}
                              {l.status !== "paid" && (l.instalmentCount ?? 0) > l.instalmentsPaid && (
                                <DropdownMenuItem onClick={() => openMore(l, true)}>Open all modules</DropdownMenuItem>
                              )}
                              {l.status !== "paid" && (
                                <DropdownMenuItem onClick={() => toggleManual(l)}>
                                  {l.manualBilling ? "Turn automatic reminders back on" : "I'll manage their payments"}
                                </DropdownMenuItem>
                              )}
                              {l.status !== "paid" && !l.manualBilling && (
                                <DropdownMenuItem onClick={() => togglePause(l)}>
                                  {l.status === "paused" ? "Lift the pause (7 more days)" : "Pause access"}
                                </DropdownMenuItem>
                              )}
                              {l.status === "paid" && (
                                <DropdownMenuItem disabled>Paid in full, nothing to do</DropdownMenuItem>
                              )}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      )}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Add a learner who paid before</DialogTitle>
            <DialogDescription>
              Their account is made (or found by email), the modules their payment covers open
              straight away, and they get the welcome email. Reminders for anything left work as
              for everyone else.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4">
            <label className="flex items-start gap-2 rounded-lg border border-yellow-300 bg-yellow-50 p-3 text-sm">
              <Checkbox
                className="mt-0.5"
                checked={form.complimentary}
                onCheckedChange={(v) => set("complimentary", v === true)}
              />
              <span>
                <span className="flex items-center gap-1.5 font-semibold">
                  <Gift className="h-4 w-4" aria-hidden="true" /> Free / test access
                </span>
                <span className="block text-muted-foreground">
                  For your own test account, staff or guests. Every module opens, there is nothing to pay,
                  no reminders, and it is not counted as money collected.
                </span>
              </span>
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-1.5">
                <Label htmlFor="pl-name">Full name</Label>
                <Input id="pl-name" value={form.name} onChange={(e) => set("name", e.target.value)} />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="pl-email">Email</Label>
                <Input id="pl-email" type="email" value={form.email} onChange={(e) => set("email", e.target.value)} />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="pl-phone">Phone (WhatsApp)</Label>
                <Input id="pl-phone" type="tel" placeholder="+234" value={form.phone} onChange={(e) => set("phone", e.target.value)} />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="pl-intake">Intake</Label>
                <Select value={form.intake} onValueChange={(v) => set("intake", v)}>
                  <SelectTrigger id="pl-intake">
                    <SelectValue placeholder="Next intake" />
                  </SelectTrigger>
                  <SelectContent>
                    {(data?.intakes ?? []).map((i) => (
                      <SelectItem key={i.label} value={i.label}>{i.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="pl-plan">Programme</Label>
              <Select value={form.programmeSlug} onValueChange={(v) => set("programmeSlug", v)}>
                <SelectTrigger id="pl-plan">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(data?.programmes ?? []).map((p) => (
                    <SelectItem key={p.slug} value={p.slug}>
                      {p.name} · {naira(p.price)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {!form.complimentary && (<>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-1.5">
                <Label htmlFor="pl-amount">Amount paid so far (₦)</Label>
                <Input
                  id="pl-amount"
                  inputMode="numeric"
                  value={form.amountPaid}
                  onChange={(e) => set("amountPaid", e.target.value)}
                  placeholder={selectedPlan ? String(selectedPlan.instalmentAmount) : ""}
                />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="pl-date">Date of first payment</Label>
                <Input id="pl-date" type="date" value={form.paidAt} onChange={(e) => set("paidAt", e.target.value)} />
              </div>
            </div>
            {selectedPlan && (
              <p className="text-[13px] text-muted-foreground">
                Monthly instalments are {naira(selectedPlan.instalmentAmount)}. Their next payment
                is due a month after each one, counted from the date of first payment.
              </p>
            )}
            <div className="grid gap-1.5">
              <Label htmlFor="pl-open">Modules to open now</Label>
              <Select value={form.open} onValueChange={(v) => set("open", v)}>
                <SelectTrigger id="pl-open">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="auto">Whatever the amount paid covers</SelectItem>
                  {selectedPlan &&
                    Array.from({ length: selectedPlan.instalmentCount }, (_, i) => i + 1).map((n) => (
                      <SelectItem key={n} value={String(n)}>
                        {n === selectedPlan.instalmentCount
                          ? "All modules"
                          : `The first ${n === 1 ? "set" : `${n} sets`} (as if instalment ${n} were paid)`}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
            <label className="flex items-start gap-2 text-sm">
              <Checkbox
                className="mt-0.5"
                checked={form.manualBilling}
                onCheckedChange={(v) => set("manualBilling", v === true)}
              />
              <span>
                I will manage this learner's payments myself
                <span className="block text-muted-foreground">No due dates, automatic reminders or pausing. Open more modules from their row when they pay.</span>
              </span>
            </label>
            </>)}
            <div className="grid gap-1.5">
              <Label htmlFor="pl-note">Note for the team (optional)</Label>
              <Textarea id="pl-note" rows={2} value={form.note} onChange={(e) => set("note", e.target.value)} />
            </div>
            <label className="flex items-center gap-2 text-sm">
              <Checkbox checked={form.sendWelcome} onCheckedChange={(v) => set("sendWelcome", v === true)} />
              Send the welcome email now
            </label>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button
              className="font-bold"
              onClick={submitAdd}
              disabled={saving || !form.name || !form.email || (!form.complimentary && !form.amountPaid)}
            >
              {saving ? "Adding…" : form.complimentary ? "Give free access" : "Add learner"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={bookingOpen} onOpenChange={setBookingOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Live sessions booking link</DialogTitle>
            <DialogDescription>
              Paste the Google Calendar booking link for live classes and one-to-one mentorship. It shows on
              every learner's programme page and goes into the "Your live classes are waiting" email that
              learners get when they reach 80% of their online classes.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-1.5">
            <Label htmlFor="pl-booking">Booking link</Label>
            <Input
              id="pl-booking"
              type="url"
              placeholder="https://calendar.google.com/..."
              value={bookingLink}
              onChange={(e) => setBookingLink(e.target.value)}
            />
          </div>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => saveBookingLink(false)} disabled={saving}>
              Save only
            </Button>
            <Button className="font-bold" onClick={() => saveBookingLink(true)} disabled={saving || !bookingLink.trim()}>
              Save and email learners who are nearly done
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(bookFor)} onOpenChange={(open) => !open && setBookFor(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Book delivery: {bookFor?.user?.name}</DialogTitle>
            <DialogDescription>Money on the Table, free with the 12-month programme.</DialogDescription>
          </DialogHeader>
          {bookFor?.book ? (
            <dl className="grid grid-cols-[110px_1fr] gap-x-3 gap-y-2 text-sm">
              <dt className="text-muted-foreground">Name</dt>
              <dd>{bookFor.book.fullName}</dd>
              <dt className="text-muted-foreground">Phone</dt>
              <dd>{bookFor.book.phone}</dd>
              <dt className="text-muted-foreground">Address</dt>
              <dd>{bookFor.book.address}</dd>
              <dt className="text-muted-foreground">City</dt>
              <dd>{bookFor.book.city}</dd>
              <dt className="text-muted-foreground">State</dt>
              <dd>{bookFor.book.state}</dd>
              <dt className="text-muted-foreground">Sent</dt>
              <dd>{shortDate(bookFor.bookSentAt ?? null)}</dd>
            </dl>
          ) : (
            <p className="text-sm text-muted-foreground">
              They have not sent their delivery details yet. They are asked on their programme page and in the
              80% email.
            </p>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(editing)} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Edit {editing?.user?.name}</DialogTitle>
            <DialogDescription>
              Fix a wrong programme, intake, phone or name, or correct the total they&apos;ve paid. Their
              modules are matched to the new details straight away. {editing?.user?.email}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-1.5">
                <Label htmlFor="ed-name">Full name</Label>
                <Input id="ed-name" value={edit.name} onChange={(e) => setEdit((f) => ({ ...f, name: e.target.value }))} />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="ed-phone">Phone (WhatsApp)</Label>
                <Input id="ed-phone" type="tel" value={edit.phone} onChange={(e) => setEdit((f) => ({ ...f, phone: e.target.value }))} />
              </div>
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="ed-plan">Programme</Label>
              <Select value={edit.programmeSlug} onValueChange={(v) => setEdit((f) => ({ ...f, programmeSlug: v }))}>
                <SelectTrigger id="ed-plan">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(data?.programmes ?? []).map((p) => (
                    <SelectItem key={p.slug} value={p.slug}>
                      {p.name} · {naira(p.price)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-1.5">
                <Label htmlFor="ed-intake">Intake</Label>
                <Select value={edit.intake} onValueChange={(v) => setEdit((f) => ({ ...f, intake: v }))}>
                  <SelectTrigger id="ed-intake">
                    <SelectValue placeholder="Choose an intake" />
                  </SelectTrigger>
                  <SelectContent>
                    {(data?.intakes ?? []).map((i) => (
                      <SelectItem key={i.label} value={i.label}>{i.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="ed-paid">Total paid so far (₦)</Label>
                <Input id="ed-paid" inputMode="numeric" value={edit.amountPaid} onChange={(e) => setEdit((f) => ({ ...f, amountPaid: e.target.value }))} />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
            <Button className="font-bold" onClick={saveEdit} disabled={saving || !edit.name}>
              {saving ? "Saving…" : "Save changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(payFor)} onOpenChange={(open) => !open && setPayFor(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Record a payment</DialogTitle>
            <DialogDescription>
              For {payFor?.user?.name}. Use this only for money received outside Paystack. Any
              modules it covers open straight away and they get a receipt.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4">
            <div className="grid gap-1.5">
              <Label htmlFor="rp-amount">Amount received (₦)</Label>
              <Input id="rp-amount" inputMode="numeric" value={payAmount} onChange={(e) => setPayAmount(e.target.value)} />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="rp-note">Note (optional)</Label>
              <Input id="rp-note" value={payNote} onChange={(e) => setPayNote(e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPayFor(null)}>Cancel</Button>
            <Button className="font-bold" onClick={submitPayment} disabled={saving || !payAmount}>
              {saving ? "Saving…" : "Record payment"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ProgrammeLearners;
