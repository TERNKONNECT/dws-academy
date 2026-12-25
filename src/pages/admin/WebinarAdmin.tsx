import { useCallback, useEffect, useState } from "react";
import { Send, Video } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { EmptyState } from "@/components/shared/EmptyState";
import { webinarApi, type WebinarDetails, type WebinarRegistration } from "@/api/webinar";
import { errorMessage, shortDate } from "@/api/programmes";

/** The free webinar: its details, the sign-ups, and an email to everyone with the details. */
const WebinarAdmin = () => {
  const [details, setDetails] = useState<WebinarDetails | null>(null);
  const [rows, setRows] = useState<WebinarRegistration[]>([]);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    webinarApi
      .admin()
      .then((r) => {
        setDetails(r.details);
        setRows(r.registrations);
      })
      .catch((err) => toast.error(errorMessage(err, "Couldn't load the webinar")));
  }, []);
  useEffect(load, [load]);

  const set = (key: keyof WebinarDetails, value: string) => setDetails((d) => (d ? { ...d, [key]: value } : d));

  const save = async () => {
    if (!details) return;
    setBusy(true);
    try {
      const r = await webinarApi.save(details);
      toast.success(r.message);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const send = async () => {
    setBusy(true);
    try {
      if (details) await webinarApi.save(details);
      const r = await webinarApi.sendUpdate(message);
      toast.success(r.message);
      setMessage("");
      load();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const field = (key: keyof WebinarDetails, label: string, placeholder = "") => (
    <div className="grid gap-1.5">
      <Label htmlFor={`wa-${key}`}>{label}</Label>
      <Input id={`wa-${key}`} placeholder={placeholder} value={details?.[key] ?? ""} onChange={(e) => set(key, e.target.value)} />
    </div>
  );

  return (
    <div className="space-y-6">
      <div>
        <div className="mb-1 flex items-center gap-3">
          <Video className="h-6 w-6 text-muted-foreground" aria-hidden="true" />
          <h1 className="text-2xl font-bold text-foreground">Webinar</h1>
        </div>
        <p className="ml-9 text-sm text-muted-foreground">
          The sign-up page is at /webinar. Fill in the details when they are confirmed, then email them to everyone
          who registered.
        </p>
      </div>

      <Card>
        <CardContent className="grid gap-4 p-5 md:grid-cols-2">
          {field("title", "Title")}
          {field("date", "Date", "For example: Thursday 8 January 2027 (blank shows 'to be announced')")}
          {field("time", "Time", "For example: 7 pm (Lagos time)")}
          {field("host", "Host")}
          <div className="md:col-span-2">{field("link", "Joining link (only sent by email)", "https://...")}</div>
          <label className="flex items-center gap-2 text-sm md:col-span-2">
            <Checkbox
              checked={details?.open !== "no"}
              onCheckedChange={(v) => set("open", v === true ? "yes" : "no")}
            />
            Registration is open
          </label>
          <div className="md:col-span-2">
            <Button onClick={save} disabled={busy || !details} className="font-bold">Save details</Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-3 p-5">
          <h2 className="font-bold text-foreground">Email the details to everyone registered</h2>
          <p className="text-sm text-muted-foreground">
            Sends the title, date, time, host and joining link to all {rows.length} people below. Add a short note if
            you like.
          </p>
          <Textarea rows={3} placeholder="Optional note" value={message} onChange={(e) => setMessage(e.target.value)} />
          <Button onClick={send} disabled={busy || rows.length === 0 || !details?.date} className="gap-2 font-bold">
            <Send className="h-4 w-4" aria-hidden="true" /> Send to {rows.length} {rows.length === 1 ? "person" : "people"}
          </Button>
          {!details?.date && <p className="text-[13px] text-muted-foreground">Add the date first.</p>}
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          {rows.length === 0 ? (
            <EmptyState title="No sign-ups yet" description="People who register on /webinar appear here." />
          ) : (
            <div className="overflow-x-auto">
              <Table className="min-w-[640px]">
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>WhatsApp</TableHead>
                    <TableHead>What they do</TableHead>
                    <TableHead>Registered</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rows.map((r) => (
                    <TableRow key={r.id}>
                      <TableCell className="font-semibold">{r.name}</TableCell>
                      <TableCell>{r.email}</TableCell>
                      <TableCell>{r.whatsapp}</TableCell>
                      <TableCell>{r.role || "—"}</TableCell>
                      <TableCell>{shortDate(r.createdAt)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default WebinarAdmin;
