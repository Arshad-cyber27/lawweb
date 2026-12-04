import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Eye, EyeOff, Loader2, Mail, Scale } from "lucide-react";
import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { useAccount } from "@/components/account-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Mode = "signin" | "signup" | "forgot";

export function AccountForm() {
  const [mode, setMode] = useState<Mode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const { user, loading } = useAccount();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && user) void navigate({ to: "/dashboard", replace: true });
  }, [user, loading, navigate]);

  function changeMode(next: Mode) { setMode(next); setError(""); setNotice(""); setPassword(""); }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true); setError(""); setNotice("");
    try {
      if (mode === "forgot") {
        const result = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: `${window.location.origin}/reset-password` });
        if (result.error) throw result.error;
        setNotice("If an account exists for this email, you’ll receive a password reset link.");
      } else if (mode === "signup") {
        const result = await supabase.auth.signUp({ email: email.trim(), password, options: { emailRedirectTo: window.location.origin } });
        if (result.error) throw result.error;
        if (!result.data.session) { setNotice("Check your email to confirm your account before signing in."); setPassword(""); }
      } else {
        const result = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (result.error) throw result.error;
        await navigate({ to: "/dashboard", replace: true });
      }
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Unable to continue. Please try again."); }
    finally { setBusy(false); }
  }

  async function social(provider: "google" | "lovable") {
    setBusy(true); setError("");
    try {
      const result = await lovable.auth.signInWithOAuth(provider, { redirect_uri: `${window.location.origin}/auth` });
      if (result.error) throw result.error;
      if (!result.redirected) {
        const { data, error: accountError } = await supabase.auth.getUser();
        if (accountError) throw accountError;
        if (data.user) await navigate({ to: "/dashboard", replace: true });
      }
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Sign-in failed. Please try again."); }
    finally { setBusy(false); }
  }

  return (
    <section className="mx-auto max-w-md px-5 py-16 sm:py-20">
      <Scale className="mb-5 size-9 text-royal" aria-hidden="true" />
      <p className="mb-2 font-mono text-xs text-muted-foreground">CJ-RCR · LEGAL INTELLIGENCE</p>
      <h1 className="font-display text-4xl">{mode === "signup" ? "Create your account" : mode === "forgot" ? "Reset your password" : "Welcome back"}</h1>
      {mode !== "forgot" && <div className="my-7 grid grid-cols-2 gap-2" aria-label="Account access">
        <Button variant={mode === "signin" ? "navy" : "outline"} onClick={() => changeMode("signin")} disabled={busy} aria-pressed={mode === "signin"}>Sign in</Button>
        <Button variant={mode === "signup" ? "navy" : "outline"} onClick={() => changeMode("signup")} disabled={busy} aria-pressed={mode === "signup"}>Sign up</Button>
      </div>}
      {error && <p role="alert" className="my-4 rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">{error}</p>}
      {notice && <p role="status" className="my-4 flex items-start gap-2 rounded-md border border-border bg-muted p-3 text-sm"><Mail className="mt-0.5 size-4 shrink-0" />{notice}</p>}
      <form onSubmit={submit} className="mt-6 space-y-5">
        <div className="space-y-2"><Label htmlFor="account-email">Email address</Label><Input id="account-email" type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} disabled={busy} /></div>
        {mode !== "forgot" && <div className="space-y-2"><Label htmlFor="account-password">Password</Label><div className="relative"><Input id="account-password" type={showPassword ? "text" : "password"} autoComplete={mode === "signup" ? "new-password" : "current-password"} minLength={mode === "signup" ? 8 : 1} required value={password} onChange={e => setPassword(e.target.value)} disabled={busy} className="pr-12" /><Button type="button" variant="ghost" size="icon" className="absolute right-0 top-0" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword(v => !v)}>{showPassword ? <EyeOff /> : <Eye />}</Button></div>{mode === "signup" && <p className="text-xs text-muted-foreground">At least 8 characters</p>}</div>}
        <Button type="submit" variant="royal" className="h-11 w-full" disabled={busy || loading}>{busy && <Loader2 className="animate-spin" />}{mode === "signup" ? "Create account" : mode === "forgot" ? "Send reset link" : "Sign in with email"}</Button>
      </form>
      {mode === "signin" && <Button variant="link" className="mt-2 px-0" disabled={busy} onClick={() => changeMode("forgot")}>Forgot password?</Button>}
      {mode === "forgot" ? <Button variant="link" className="mt-4 px-0" onClick={() => changeMode("signin")}>Back to sign in</Button> : <>
        <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground"><span className="h-px flex-1 bg-border" />OR<span className="h-px flex-1 bg-border" /></div>
        <div className="space-y-3">
          <Button variant="outline" className="google-signin h-11 w-full" disabled={busy} onClick={() => social("google")}><svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="size-[18px]"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>Continue with Google</Button>
          <Button variant="outline" className="h-11 w-full" disabled={busy} onClick={() => social("lovable")}><LovableMark className="size-[18px]" />Continue with Lovable</Button>
        </div>
      </>}
    </section>
  );
}