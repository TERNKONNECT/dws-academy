import { useCallback, useEffect, useState } from "react";
import { Handshake } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/shared/EmptyState";
import { TableSkeleton } from "@/components/shared/SkeletonLoader";
import { partnersApi, type PartnerEnquiry } from "@/api/partners";
import { errorMessage, shortDate } from "@/api/programmes";

const STATUS = {
  new: { label: "New", className: "bg-yellow-100 text-yellow-900 hover:bg-yellow-100" },
  contacted: { label: "Contacted", className: "bg-sky-100 text-sky-900 hover:bg-sky-100" },
  closed: { label: "Closed", className: "bg-muted text-muted-foreground hover:bg-muted" },
} as const;

/** Enquiries from the "Partner with us" page. */
const PartnerEnquiries = () => {
  const [rows, setRows] = useState<PartnerEnquiry[] | null>(null);

  const load = useCallback(() => {
    partnersApi
      .adminList()
      .then((r) => setRows(r.enquiries))
      .catch((err) => {
        toast.error(errorMessage(err, "Couldn't load enquiries"));
        setRows([]);
      });
  }, []);
  useEffect(load, [load]);

  const setStatus = async (id: string, status: PartnerEnquiry["status"]) => {
    try {
      await partnersApi.update(id, { status });
      load();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <div className="mb-1 flex items-center gap-3">
          <Handshake className="h-6 w-6 text-muted-foreground" aria-hidden="true" />
          <h1 className="text-2xl font-bold text-foreground">Partner enquiries</h1>
        </div>
        <p className="ml-9 text-sm text-muted-foreground">
          From the Partner with us page. The team gets an email for each one, and the sender gets a reply saying we
          will reach out within five working days.
        </p>
      </div>
      {!rows ? (
        <TableSkeleton />
      ) : rows.length === 0 ? (
        <EmptyState title="No enquiries yet" description="They appear here as soon as someone sends the form." />
      ) : (
        <div className="grid gap-4">
          {rows.map((r) => (
            <Card key={r.id}>
              <CardContent className="space-y-3 p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold text-foreground">{r.organisation}</h2>
                    <p className="text-sm text-muted-foreground">
                      {r.orgType} · {r.learners} learners · {shortDate(r.createdAt)}
                    </p>
                  </div>
                  <Badge className={STATUS[r.status].className}>{STATUS[r.status].label}</Badge>
                </div>
                <p className="text-sm">
                  <span className="font-semibold">{r.contactName}</span> ·{" "}
                  <a className="underline" href={`mailto:${r.email}`}>{r.email}</a> ·{" "}
                  <a className="underline" href={`tel:${r.phone}`}>{r.phone}</a>
                </p>
                <p className="whitespace-pre-line rounded-lg bg-muted/50 p-3 text-sm">{r.goals}</p>
                <div className="flex flex-wrap gap-2" role="group" aria-label={`Status of ${r.organisation}`}>
                  {(Object.keys(STATUS) as PartnerEnquiry["status"][]).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setStatus(r.id, s)}
                      aria-pressed={r.status === s}
                      className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                        r.status === s ? "border-foreground bg-foreground text-background" : "border-border"
                      }`}
                    >
                      {STATUS[s].label}
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default PartnerEnquiries;
