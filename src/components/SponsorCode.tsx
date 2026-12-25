import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Loader2, Ticket } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuthStore } from "@/stores/authStore";
import { useEnrollmentStore } from "@/stores/enrollmentStore";
import { rememberAfterLogin } from "@/lib/afterLogin";
import { couponsApi, type CouponCheck } from "@/api/coupons";
import { errorMessage } from "@/api/programmes";

/**
 * "Have a sponsor code?" A partner or sponsor has paid for places; their people
 * enter the code here and join for free. A code in the link (?code=…) is filled in.
 */
const SponsorCode = ({ className = "" }: { className?: string }) => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const refreshFromServer = useEnrollmentStore((s) => s.refreshFromServer);
  const [open, setOpen] = useState(Boolean(params.get("code")));
  const [code, setCode] = useState(params.get("code") ?? "");
  const [checked, setChecked] = useState<CouponCheck | null>(null);
  const [busy, setBusy] = useState(false);
  const [picked, setPicked] = useState<string[]>([]);

  useEffect(() => {
    setChecked(null);
    setPicked([]);
  }, [code]);

  const need = checked?.appliesTo === "starter" ? checked.courseChoices ?? 3 : 0;
  const toggle = (id: string) =>
    setPicked((list) => (list.includes(id) ? list.filter((x) => x !== id) : list.length < need ? [...list, id] : list));

  const check = async () => {
    setBusy(true);
    try {
      setChecked(await couponsApi.check(code));
    } catch (err) {
      toast.error(errorMessage(err, "This code is not valid."));
    } finally {
      setBusy(false);
    }
  };

  const use = async () => {
    if (!isAuthenticated) {
      rememberAfterLogin(`${window.location.pathname}?code=${encodeURIComponent(code.trim())}`);
      navigate("/signup");
      return;
    }
    setBusy(true);
    try {
      const res = await couponsApi.redeem(code, picked);
      toast.success(res.message);
      await refreshFromServer().catch(() => undefined);
      navigate(res.redirect);
    } catch (err) {
      toast.error(errorMessage(err, "Couldn't use this code."));
    } finally {
      setBusy(false);
    }
  };

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`inline-flex items-center gap-1.5 text-sm font-semibold underline underline-offset-4 ${className}`}
      >
        <Ticket className="h-4 w-4" aria-hidden="true" /> Have a sponsor code?
      </button>
    );
  }

  return (
    <div className={`rounded-2xl border border-border bg-card p-5 text-foreground ${className}`}>
      <Label htmlFor="sponsor-code" className="flex items-center gap-1.5 font-bold">
        <Ticket className="h-4 w-4" aria-hidden="true" /> Sponsor code
      </Label>
      <p className="mt-1 text-[13.5px] text-muted-foreground">
        If an organisation is sponsoring your place, enter the code they gave you.
      </p>
      <div className="mt-3 flex gap-2">
        <Input
          id="sponsor-code"
          value={code}
          autoCapitalize="characters"
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          placeholder="For example: LSETF-2027"
        />
        <Button variant="outline" onClick={check} disabled={busy || code.trim().length < 4}>
          {busy && !checked ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : "Check"}
        </Button>
      </div>
      {checked && (
        <div role="status" className="mt-3 rounded-xl bg-green-50 p-3 text-[14px] text-green-950">
          This code gives you a free place on <strong>{checked.gives}</strong>
          {checked.sponsor ? `, from ${checked.sponsor}` : ""}.
          {need > 0 && isAuthenticated && (
            <fieldset className="mt-3">
              <legend className="font-semibold">
                Choose {need} courses ({picked.length} of {need} chosen)
              </legend>
              <div className="mt-2 grid gap-1.5">
                {(checked.courses ?? []).map((c) => (
                  <label key={c.id} className="flex items-start gap-2 rounded-lg bg-white/70 px-2 py-1.5">
                    <input
                      type="checkbox"
                      className="mt-1 accent-[#F4B400]"
                      checked={picked.includes(c.id)}
                      disabled={!picked.includes(c.id) && picked.length >= need}
                      onChange={() => toggle(c.id)}
                    />
                    <span>{c.title}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          )}
          <Button onClick={use} disabled={busy || (isAuthenticated && need > 0 && picked.length !== need)} className="mt-3 w-full rounded-full font-bold">
            {busy ? "Joining…" : isAuthenticated ? "Use my code" : "Create my account to use it"}
          </Button>
        </div>
      )}
    </div>
  );
};

export default SponsorCode;
