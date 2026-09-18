import { useEffect, useState } from "react";
import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { ArrowLeft, LockKeyhole } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import kingLogo from "@/assets/king-logo.png.asset.json";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Staff Sign In — King Shipping Trading Workspace" },
      {
        name: "description",
        content:
          "Sign in to the King Shipping Trading staff workspace for shipments, tracking, customers, invoices and support.",
      },
      { property: "og:title", content: "Staff Sign In — King Shipping Trading" },
      {
        property: "og:description",
        content: "Secure access to the King Shipping Trading operations workspace.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [busy, setBusy] = useState(false);
  const [sentConfirmation, setSentConfirmation] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) void navigate({ to: "/dashboard", replace: true });
    });
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (session && (event === "SIGNED_IN" || event === "INITIAL_SESSION")) {
        void navigate({ to: "/dashboard", replace: true });
      }
    });
    return () => sub.subscription.unsubscribe();
  }, [navigate]);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    try {
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: window.location.origin + "/auth",
            data: { full_name: fullName },
          },
        });
        if (error) throw error;
        if (!data.session) {
          setSentConfirmation(true);
          toast.success("Account created. Check your email to confirm it.");
          return;
        }
        await afterSignIn(fullName);
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        await afterSignIn();
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Sign in failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="admin-workspace grid min-h-screen bg-admin-canvas lg:grid-cols-[minmax(0,1.1fr)_minmax(420px,.9fr)]">
      <div className="relative hidden flex-col justify-between overflow-hidden bg-primary p-12 text-primary-foreground lg:flex">
        <Link to="/" className="flex items-center gap-3" aria-label="King Shipping Trading home">
          <img
            src={kingLogo.url}
            alt="King Shipping Trading"
            className="h-10 w-10 bg-primary-foreground object-contain p-1"
          />
          <span className="admin-display text-sm">King Shipping Trading</span>
        </Link>
        <div className="max-w-xl">
          <div className="mb-6 flex h-10 w-10 items-center justify-center rounded-md border border-primary-foreground/20 bg-primary-foreground/10">
            <LockKeyhole className="h-5 w-5" />
          </div>
          <h1 className="admin-display max-w-lg text-4xl leading-tight">Your operations, in one precise view.</h1>
          <p className="mt-5 max-w-lg text-sm leading-6 text-primary-foreground/70">
            Coordinate cargo movements, customer accounts, finance, service requests and onboarding from a secure staff workspace.
          </p>
          <div className="mt-10 grid grid-cols-3 border-y border-primary-foreground/15 py-5">
            <div><p className="admin-display text-lg">Live</p><p className="mt-1 text-xs text-primary-foreground/55">Cargo visibility</p></div>
            <div className="border-x border-primary-foreground/15 px-5"><p className="admin-display text-lg">Role-based</p><p className="mt-1 text-xs text-primary-foreground/55">Staff access</p></div>
            <div className="pl-5"><p className="admin-display text-lg">Secure</p><p className="mt-1 text-xs text-primary-foreground/55">Customer data</p></div>
          </div>
        </div>
        <p className="text-xs text-primary-foreground/55">Lagos · West Africa · Global network</p>
      </div>

      <div className="flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-[420px]">
          <div className="mb-10 flex items-center gap-3 lg:hidden">
            <img src={kingLogo.url} alt="King Shipping Trading" className="h-10 w-10 object-contain" />
            <span className="admin-display text-sm">King Shipping Trading</span>
          </div>
          <p className="mb-2 text-xs font-semibold text-primary">Staff workspace</p>
          <h2 className="admin-display text-2xl text-admin-ink">
            {mode === "signin" ? "Sign in to continue" : "Create staff account"}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {mode === "signin"
              ? "Use your work email and password."
              : "The first account created becomes Super Admin."}
          </p>

          {sentConfirmation ? (
            <p className="mt-6 border border-primary/30 bg-info-soft p-4 text-sm">
              We sent a confirmation link to <strong>{email}</strong>. Click it, then sign in.
            </p>
          ) : (
            <form className="mt-7 space-y-5" onSubmit={submit}>
              {mode === "signup" && (
                <div className="space-y-1.5">
                  <Label htmlFor="fullName">Full name</Label>
                  <Input
                    id="fullName"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                  />
                </div>
              )}
              <div className="space-y-1.5">
                <Label htmlFor="email">Work email</Label>
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  autoComplete={mode === "signin" ? "current-password" : "new-password"}
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
              <Button type="submit" className="mt-2 w-full" disabled={busy}>
                {busy ? "Please wait…" : mode === "signin" ? "Sign in" : "Create account"}
              </Button>
            </form>
          )}

          <Button
            type="button"
            variant="link"
            className="mt-4 h-auto px-0 text-sm"
            onClick={() => {
              setMode(mode === "signin" ? "signup" : "signin");
              setSentConfirmation(false);
            }}
          >
            {mode === "signin"
              ? "No account yet? Create one"
              : "Already have an account? Sign in"}
          </Button>

          <Link
            to="/"
            className="mt-8 inline-flex items-center gap-2 text-xs font-medium text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to website
          </Link>
        </div>
      </div>
    </div>
  );
}

async function afterSignIn(fullName?: string) {
  const { data } = await supabase.auth.getUser();
  const user = data.user;
  if (!user) return;
  await supabase.from("profiles").upsert(
    {
      id: user.id,
      full_name: fullName || (user.user_metadata["full_name"] as string) || user.email || "",
    },
    { onConflict: "id" },
  );
  await supabase.rpc("bootstrap_first_admin", { p_user_id: user.id });
}
