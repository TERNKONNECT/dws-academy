import { useEffect, useMemo, useState } from "react";
import { Eye, EyeOff, Star } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/shared/EmptyState";
import { TableSkeleton } from "@/components/shared/SkeletonLoader";
import { feedbackApi, type AdminFeedback } from "@/api/feedback";
import { errorMessage } from "@/lib/utils";
import { plural } from "@/lib/plural";

const READY_CLS: Record<string, string> = {
  yes: "bg-green-100 text-green-900 dark:bg-green-500/20 dark:text-green-200",
  maybe: "bg-amber-100 text-amber-900 dark:bg-amber-500/20 dark:text-amber-200",
  not_yet: "bg-muted text-muted-foreground",
};

/** What learners said when they finished a course, newest first. */
const Feedback = () => {
  const [rows, setRows] = useState<AdminFeedback[]>([]);
  const [loading, setLoading] = useState(true);
  const [readyOnly, setReadyOnly] = useState(false);
  const [saving, setSaving] = useState("");

  const toggleShown = async (r: AdminFeedback) => {
    setSaving(r.id);
    try {
      const res = await feedbackApi.setHidden(r.id, !r.hidden);
      setRows((list) => list.map((x) => (x.id === r.id ? { ...x, hidden: res.hidden } : x)));
      toast.success(res.hidden ? "Hidden from the course page" : "Showing on the course page");
    } catch (err) {
      toast.error(errorMessage(err, "Couldn't change that. Please try again."));
    } finally {
      setSaving("");
    }
  };

  useEffect(() => {
    feedbackApi
      .adminList()
      .then(setRows)
      .catch((err) => toast.error(errorMessage(err, "Couldn't load feedback")))
      .finally(() => setLoading(false));
  }, []);

  const shown = useMemo(() => (readyOnly ? rows.filter((r) => r.readyForMore === "yes") : rows), [rows, readyOnly]);
  const average = rows.length ? (rows.reduce((n, r) => n + r.rating, 0) / rows.length).toFixed(1) : "–";
  const ready = rows.filter((r) => r.readyForMore === "yes").length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Feedback</h1>
        <p className="text-muted-foreground">
          What learners said when they finished a class. Each star rating and "most useful" answer shows on its course
          page with the learner's first name and initial, unless you hide it. "Could be better" and the other answers
          are never shown.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <Card><CardContent className="p-5"><p className="text-sm text-muted-foreground">Responses</p><p className="text-3xl font-extrabold">{rows.length}</p></CardContent></Card>
        <Card><CardContent className="p-5"><p className="text-sm text-muted-foreground">Average rating</p><p className="text-3xl font-extrabold">{average} <span className="text-base font-semibold text-muted-foreground">out of 5</span></p></CardContent></Card>
        <Card><CardContent className="p-5"><p className="text-sm text-muted-foreground">Ready for more courses</p><p className="text-3xl font-extrabold">{ready}</p></CardContent></Card>
      </div>

      <div className="flex gap-2">
        <Button size="sm" variant={readyOnly ? "outline" : "default"} onClick={() => setReadyOnly(false)}>All</Button>
        <Button size="sm" variant={readyOnly ? "default" : "outline"} onClick={() => setReadyOnly(true)}>Ready for more ({ready})</Button>
      </div>

      {loading ? (
        <TableSkeleton rows={4} />
      ) : shown.length === 0 ? (
        <EmptyState title="No feedback yet" description="Feedback appears here when learners finish the free class." />
      ) : (
        <div className="grid gap-4">
          {shown.map((r) => (
            <Card key={r.id}>
              <CardContent className="space-y-3 p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-bold">
                      {r.user?.name || "Learner"}
                      {r.hidden && <span className="ml-2 text-xs font-semibold text-muted-foreground">(hidden from course page)</span>}
                    </p>
                    <p className="text-sm text-muted-foreground break-words">
                      {r.user?.email} · {r.course?.title} · {new Date(r.createdAt).toLocaleDateString("en-GB")}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="flex" aria-label={`${plural(r.rating, "star")} out of 5`}>
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star key={n} className={`h-4 w-4 ${n <= r.rating ? "fill-primary text-primary" : "text-muted-foreground/30"}`} />
                      ))}
                    </span>
                    <Badge className={READY_CLS[r.readyForMore]}>{r.readyLabel}</Badge>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={saving === r.id}
                      onClick={() => toggleShown(r)}
                      aria-label={r.hidden ? "Show this review on the course page" : "Hide this review from the course page"}
                    >
                      {r.hidden ? <Eye className="mr-1.5 h-4 w-4" /> : <EyeOff className="mr-1.5 h-4 w-4" />}
                      {r.hidden ? "Show on course page" : "Hide from course page"}
                    </Button>
                  </div>
                </div>
                <dl className="grid gap-3 text-sm md:grid-cols-3">
                  <div><dt className="font-semibold text-muted-foreground">Most useful</dt><dd>{r.mostUseful}</dd></div>
                  <div><dt className="font-semibold text-muted-foreground">Could be better</dt><dd>{r.improve}</dd></div>
                  <div><dt className="font-semibold text-muted-foreground">Would recommend?</dt><dd>{r.recommend}</dd></div>
                </dl>
                {r.comments && <p className="text-sm"><span className="font-semibold text-muted-foreground">Anything else: </span>{r.comments}</p>}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default Feedback;
