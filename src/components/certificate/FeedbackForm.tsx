import { useState } from "react";
import { Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { feedbackApi, type FeedbackInput, type ReadyForMore } from "@/api/feedback";
import { STARTERS, MIN_WORDS, answerProblem, ownWords } from "@/lib/reviewAnswers";

const QUESTIONS: { key: "mostUseful" | "improve" | "recommend"; label: string; hint: string; example: string }[] = [
  {
    key: "mostUseful",
    label: "1. Your journey",
    hint: "Finish the sentence in your own words. This answer and your stars may appear on the course page.",
    example: "Before this course, I priced events by guessing. Now, I build a budget with a profit margin before I quote.",
  },
  {
    key: "improve",
    label: "2. What would make it better?",
    hint: "Private: only our team reads this.",
    example: "This course would be even better if it had a downloadable budget template and a real wedding example.",
  },
  {
    key: "recommend",
    label: "3. Would you recommend it?",
    hint: "Private: only our team reads this.",
    example: "I would recommend this course to new planners because it explains pricing in a simple, practical way.",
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
    mostUseful: STARTERS.mostUseful,
    improve: STARTERS.improve,
    recommend: STARTERS.recommend,
    readyForMore: "" as ReadyForMore,
    comments: "",
  });
  const [error, setError] = useState("");
  const [badField, setBadField] = useState("");
  const [saving, setSaving] = useState(false);
  const set = <K extends keyof FeedbackInput>(key: K, value: FeedbackInput[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    setError("");
    setBadField("");
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.rating) return setError("Please choose a star rating.");
    for (const q of QUESTIONS) {
      const problem = answerProblem(form[q.key]);
      if (problem) {
        setBadField(q.key);
        document.getElementById(`fb-${q.key}`)?.focus();
        return setError(`${q.label.replace(/^\d+\.\s*/, "")}: ${problem}`);
      }
    }
    if (!form.readyForMore) return setError("Please tell us if you are ready to continue with the other courses.");
    setError("");
    setSaving(true);
    try {
      await feedbackApi.give(courseId, form);
      onDone(form);
    } catch (err) {
      const data = (err as { response?: { data?: { error?: string; field?: string } } })?.response?.data;
      setError(data?.error || "Something went wrong. Please try again.");
      if (data?.field) setBadField(data.field);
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
        <p className="mt-2 text-sm text-muted-foreground">
          Your star rating and your answer to the first question may appear on the course page with your first name
          and initial, to help others choose. Your other answers stay private with our team.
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

      {QUESTIONS.map((q) => {
        const words = ownWords(form[q.key]);
        const left = Math.max(0, MIN_WORDS - words);
        const dots = form[q.key].includes("…");
        return (
          <div key={q.key}>
            <label htmlFor={`fb-${q.key}`} className="font-bold">
              {q.label}
            </label>
            <p id={`fb-${q.key}-hint`} className="mt-0.5 text-sm text-muted-foreground">
              {q.hint}
            </p>
            <Textarea
              id={`fb-${q.key}`}
              value={form[q.key]}
              onChange={(e) => set(q.key, e.target.value)}
              aria-describedby={`fb-${q.key}-hint fb-${q.key}-count`}
              aria-invalid={badField === q.key}
              rows={3}
              className={`mt-2 text-base ${badField === q.key ? "border-destructive" : ""}`}
            />
            <div className="mt-1 flex flex-wrap items-start justify-between gap-x-4 gap-y-1 text-[13px]">
              <span className="text-muted-foreground">
                <span className="font-semibold">Example:</span> {q.example}
              </span>
              <span
                id={`fb-${q.key}-count`}
                aria-live="polite"
                className={left === 0 && !dots ? "font-semibold text-green-700 dark:text-green-400" : "text-muted-foreground"}
              >
                {dots
                  ? "Replace the dots (…) with your words"
                  : left > 0
                    ? `${left} more ${left === 1 ? "word" : "words"} to go`
                    : "Great, thank you"}
              </span>
            </div>
          </div>
        );
      })}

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
