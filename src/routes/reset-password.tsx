import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { useAccount } from "@/components/account-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/reset-password")({
  head: () => ({ meta: [
    { title: "Reset Your Password — CJ-RCR" },
    { name: "description", content: "Set a new password for your CJ-RCR account using your recovery email." },
    { property: "og:title", content: "Password Recovery — CJ-RCR" },
    { property: "og:description", content: "Securely reset your CJ-RCR account password." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const { user, loading } = useAccount();
  const navigate = useNavigate();
  const [recovery, setRecovery] = useState(false);
  const [checked, setChecked] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  useEffect(() => {
    const hash = new URLSearchParams(window.location.hash.slice(1));
    if (hash.get("type") === "recovery") sessionStorage.setItem("cj-rcr-recovery", "true");
    setRecovery(sessionStorage.getItem("cj-rcr-recovery") === "true");
    setError(hash.get("error_description") ?? "");
    setChecked(true);
  }, []);

  async function submit(event: FormEvent) {
    event.preventDefault(); setError("");
    if (password !== confirmation) { setError("Passwords do not match."); return; }
    setBusy(true);
    try {
      const result = await supabase.auth.updateUser({ password });
      if (result.error) throw result.error;
      sessionStorage.removeItem("cj-rcr-recovery"); setDone(true);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Unable to update your password."); }
    finally { setBusy(false); }
  }
  return <section className="mx-auto max-w-md px-5 py-16"><h1 className="font-display text-4xl">Set a new password</h1>
    {error && <p role="alert" className="mt-5 text-sm text-destructive">{error}</p>}
    {done ? <div className="mt-6 space-y-5"><p role="status">Your password has been updated.</p><Button onClick={() => navigate({ to: "/dashboard" })}>Continue to dashboard</Button></div> : !checked || loading ? <p className="mt-6 text-muted-foreground">Checking your reset link…</p> : !recovery || !user ? <div className="mt-6 space-y-5"><p>This reset link is invalid or expired. Request a new link to continue.</p><Button asChild><Link to="/auth">Back to sign in</Link></Button></div> : <form onSubmit={submit} className="mt-7 space-y-5"><div className="space-y-2"><Label htmlFor="new-password">New password</Label><Input id="new-password" type="password" autoComplete="new-password" minLength={8} required value={password} onChange={e => setPassword(e.target.value)} disabled={busy} /><p className="text-xs text-muted-foreground">At least 8 characters</p></div><div className="space-y-2"><Label htmlFor="confirm-password">Confirm new password</Label><Input id="confirm-password" type="password" autoComplete="new-password" minLength={8} required value={confirmation} onChange={e => setConfirmation(e.target.value)} disabled={busy} /></div><Button className="w-full" type="submit" disabled={busy}>{busy ? "Updating…" : "Update password"}</Button></form>}
  </section>;
}