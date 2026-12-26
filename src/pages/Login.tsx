import { useState } from "react";
import { takeAfterLogin } from "@/lib/afterLogin";
import { errorField, errorMessage } from "@/lib/utils";
import { Link, useNavigate } from "react-router-dom";
import { Mail, Lock, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { useAuthStore } from "@/stores/authStore";
import { useToast } from "@/hooks/use-toast";
import { useEffect, useRef } from "react";
import { useTTS } from "@/hooks/useTTS";
// import { useVoiceCommands } from "@/hooks/useVoiceCommands";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  // A new phone or computer: the server emails a 6-digit code once.
  const [needCode, setNeedCode] = useState(false);
  const [deviceCode, setDeviceCode] = useState("");
  const login = useAuthStore((s) => s.login);
  const navigate = useNavigate();
  const { toast } = useToast();

  const normalized_email_ref = useRef("");

  const flowStep = useRef(localStorage.getItem("voice_flow_step") || "idle");
  const voiceActive =
    flowStep.current === "login-email" ||
    flowStep.current === "login-password" ||
    flowStep.current === "login-ready";

  useEffect(() => {
    if (flowStep.current !== "login-email") return;
  }, []);

  const isEmail = (val: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);

  // Normalize speech-to-text email: "john at gmail dot com" → "john@gmail.com"
  const normalizeEmail = (val: string) =>
    val
      .toLowerCase()
      .replace(/\s+at\s+/g, "@")
      .replace(/\s+dot\s+/g, ".")
      .replace(/\s/g, "");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast({
        title: "Error",
        description: "Please fill in all fields.",
        variant: "destructive",
      });
      return;
    }
    if (needCode && !/^\d{6}$/.test(deviceCode.trim())) {
      toast({ title: "Enter your code", description: "Please enter the 6-digit code from your email.", variant: "destructive" });
      return;
    }
    setLoading(true);
    try {
      const user = await login(email, password, needCode ? deviceCode.trim() : undefined);
      toast({
        title: "Welcome back!",
        description: "You have been logged in successfully.",
        duration: 1000,
      });
      const next = takeAfterLogin();
      if (user.role === "admin" || user.role === "super-admin") {
        navigate("/dashboard");
      } else {
        navigate(next || "/");
      }
    } catch (err: unknown) {
      if (errorField(err, "code") === "DEVICE_CODE_REQUIRED") {
        setNeedCode(true);
        setDeviceCode("");
        toast({
          title: "Check your email",
          description: "This is a new device. We have emailed you a 6-digit code to confirm it is you.",
        });
        return;
      }
      if (errorField(err, "code") === "EMAIL_NOT_VERIFIED") {
        toast({
          title: "Email not verified",
          description: "Please verify your email to continue. We've taken you to the verification page.",
          variant: "destructive",
        });
        navigate(`/verify-email?email=${encodeURIComponent(email)}`);
        return;
      }
      toast({
        title: "Error",
        description: errorMessage(err, "Invalid credentials."),
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-background dark:bg-gradient-to-br dark:from-black dark:via-gray-900 dark:to-black">
      <Card className="w-full max-w-md dark:border-white/10 dark:bg-[#151517]/5 backdrop-blur-sm dark:text-white">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <Link to="/" className="flex flex-col items-center gap-2 text-xl font-bold text-foreground dark:text-white tracking-tight">
              <img src="/school-logo.jpeg" alt="" className="h-12 w-12 rounded-full object-cover" />
              School of Events Africa
            </Link>
          </div>
          <CardTitle className="text-2xl dark:text-white">Welcome Back</CardTitle>
          <CardDescription className="dark:text-gray-400">
            Sign in to continue your learning journey
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email" className="dark:text-gray-300">
                Email
              </Label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground dark:text-white/60" />
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  className="pl-9 dark:bg-[#151517]/10 dark:border-white/20 dark:text-white dark:placeholder:text-white/60 focus-visible:ring-primary"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="password" className="dark:text-gray-300">
                Password
              </Label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground dark:text-white/60" />
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  className="pl-9 pr-9 dark:bg-[#151517]/10 dark:border-white/20 dark:text-white dark:placeholder:text-white/60 focus-visible:ring-primary"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  className="absolute right-3 top-3"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label="Toggle password"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4 text-muted-foreground dark:text-white/60" />
                  ) : (
                    <Eye className="h-4 w-4 text-muted-foreground dark:text-white/60" />
                  )}
                </button>
              </div>
            </div>
            <div className="text-right">
              <Link
                to="/forgot-password"
                className="text-sm font-semibold text-amber-700 hover:text-amber-800 dark:text-primary"
              >
                Forgot password?
              </Link>
            </div>
            {needCode && (
              <div className="space-y-2 rounded-xl border border-primary/50 bg-primary/10 p-4">
                <Label htmlFor="device-code" className="font-bold dark:text-white">
                  Enter the 6-digit code we emailed you
                </Label>
                <p className="text-sm text-muted-foreground dark:text-gray-300">
                  This is a new phone or computer for your account. You only need to do this once on this device. The
                  code expires in 15 minutes.
                </p>
                <Input
                  id="device-code"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  value={deviceCode}
                  onChange={(e) => setDeviceCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  placeholder="123456"
                  className="text-center text-xl tracking-[0.4em] dark:bg-white/5 dark:border-white/10"
                  autoFocus
                />
              </div>
            )}
            <Button
              type="submit"
              className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold border-0 rounded-full"
              disabled={loading}
            >
              {loading ? "Signing in..." : needCode ? "Confirm and sign in" : "Sign In"}
            </Button>
          </form>
          <p className="text-center text-sm text-muted-foreground dark:text-gray-400 mt-6">
            Don't have an account?{" "}
            <Link
              to="/signup"
              className="font-semibold text-amber-700 hover:text-amber-800 dark:text-primary"
            >
              Sign Up
            </Link>
          </p>
          <div className="mt-4 rounded-xl bg-amber-50 px-4 py-3 text-center text-sm text-amber-950 dark:bg-amber-950/30 dark:text-amber-100">
            Paid for a programme already?{" "}
            <Link to="/forgot-password" className="font-bold underline">
              Set your password
            </Link>{" "}
            with the email you paid with.
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Login;
