import { useState } from "react";
import { Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { feedbackApi, type FeedbackInput, type ReadyForMore } from "@/api/feedback";

const QUESTIONS: { key: "mostUseful" | "improve" | "recommend"; label: string; placeholder: string }[] = [
  {
    key: "mostUseful",
    label: "What did you find most useful in this class?",
    placeholder: "For example, a tip, an exercise or an idea you will use",
  },
  {
    key: "improve",
    label: "What could we do better?",
    placeholder: "Anything that was unclear, too long or missing",
  },
  {
    key: "recommend",
    label: "Would you recommend School of Events Africa to a friend? Why?",
    placeholder: "Yes or no, and a few words on why",
  },
];

const READY: { value: ReadyForMore; label: string }[] = [
  { value: "yes", label: "Yes, I am ready" },
  { value: "maybe", label: "Maybe, I would like to know more" },
  { value: "not_yet", label: "Not right now" },
];

/**
 * Asked when a learner finishes the free class, before their certificate (Esther,
 * 22 December 2026): a star rating, three guided questions, "ready for more?" and an
 * optional note. Everything except the note is required.
 */
const FeedbackForm = ({
  courseId,
  courseName,
  onDone,
  compact = false,
}: {
  courseId: string;
  courseName: string;
  onDone: (input: FeedbackInput) => void;
  /** On the course page: a shorter heading, inside the reviews section. */
  compact?: boolean;
}) => {
  const [form, setForm] = useState<FeedbackInput>({
    rating: 0,
    mostUseful: "",
    improve: "",
    recommend: "",
    readyForMore: "" as ReadyForMore,
    comments: "",
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const set = <K extends keyof FeedbackInput>(key: K, value: FeedbackInput[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    setError("");
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.rating) return setError("Please choose a star rating.");
    if (QUESTIONS.some((q) => !form[q.key].trim())) return setError("Please answer the three questions.");
    if (!form.readyForMore) return setError("Please tell us if you are ready to continue with the other courses.");
    setError("");
    setSaving(true);
    try {
      await feedbackApi.give(courseId, form);
      onDone(form);
    } catch (err) {
      setError((err as { response?: { data?: { error?: string } } })?.response?.data?.error || "Something went wrong. Please try again.");
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="mx-auto max-w-2xl space-y-7 rounded-3xl border border-border bg-card p-6 md:p-8">
      <div>
        <p className="text-sm font-bold text-amber-700 dark:text-primary">Well done on finishing {compact ? "this course" : "the class"}</p>
        {compact ? (
          <h3 className="mt-1 text-xl font-extrabold leading-tight">Leave your review to unlock your certificate</h3>
        ) : (
          <h1 className="mt-1 text-2xl font-extrabold leading-tight md:text-3xl">
            Tell us how {courseName} went, then get your certificate
          </h1>
        )}
        <p className="mt-2 text-muted-foreground">
          It takes about two minutes. Your certificate is ready as soon as you send it.
        </p>
      </div>

      <fieldset>
        <legend className="font-bold">How would you rate this class?</legend>
        <div className="mt-2 flex gap-1" role="radiogroup" aria-label="Star rating">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={form.rating === n}
              aria-label={`${n} star${n === 1 ? "" : "s"}`}
              onClick={() => set("rating", n)}
              className="rounded-md p-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
            >
              <Star
                className={`h-9 w-9 ${n <= form.rating ? "fill-primary text-primary" : "text-muted-foreground/40"}`}
              />
            </button>
          ))}
        </div>
      </fieldset>

      {QUESTIONS.map((q) => (
        <label key={q.key} className="block">
          <span className="font-bold">{q.label}</span>
          <Textarea
            id={`fb-${q.key}`}
            value={form[q.key]}
            onChange={(e) => set(q.key, e.target.value)}
            placeholder={q.placeholder}
            rows={3}
            className="mt-2 text-base"
          />
        </label>
      ))}

      <fieldset>
        <legend className="font-bold">Are you ready to continue with the other courses?</legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-3">
          {READY.map((r) => (
            <label
              key={r.value}
              className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-3 text-[15px] ${
                form.readyForMore === r.value ? "border-primary bg-primary/10 font-semibold" : "border-border"
              }`}
            >
              <input
                type="radio"
                name="readyForMore"
                value={r.value}
                checked={form.readyForMore === r.value}
                onChange={() => set("readyForMore", r.value)}
                className="accent-[#F4B400]"
              />
              {r.label}
            </label>
          ))}
        </div>
      </fieldset>

      <label className="block">
        <span className="font-bold">Anything else you would like to tell us?</span>{" "}
        <span className="text-sm text-muted-foreground">(optional)</span>
        <Textarea
          id="fb-comments"
          value={form.comments}
          onChange={(e) => set("comments", e.target.value)}
          rows={3}
          className="mt-2 text-base"
        />
      </label>

      {error && <p className="font-semibold text-destructive">{error}</p>}
      <Button type="submit" size="lg" disabled={saving} className="h-auto w-full whitespace-normal py-3 sm:w-auto">
        {saving ? "Sending…" : compact ? "Send my review" : "Send feedback and get my certificate"}
      </Button>
    </form>
  );
};

export default FeedbackForm;
