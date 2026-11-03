import { useEffect, useState } from "react";
import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { requestStaffLoginCode, verifyStaffLoginCode } from "@/lib/staff-auth.functions";
import kingLogo from "@/assets/king-logo.png";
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
  const requestCode = useServerFn(requestStaffLoginCode);
  const verifyCode = useServerFn(verifyStaffLoginCode);

  const [step, setStep] = useState<"password" | "code">("password");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) void navigate({ to: "/dashboard", replace: true });
    });
  }, [navigate]);

  const submitPassword = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    try {
      const result = await requestCode({ data: { email, password } });
      if (!result.ok) {
        toast.error(result.message);
        return;
      }
      setNotice(result.message);
      setStep("code");
    } catch {
      toast.error("Could not start sign-in. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const submitCode = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    try {
      const result = await verifyCode({ data: { email, code } });
      if (!result.ok) {
        toast.error(result.message);
        return;
      }
      const { error } = await supabase.auth.setSession({
        access_token: result.accessToken,
        refresh_token: result.refreshToken,
      });
      if (error) throw error;
      await ensureProfile();
      toast.success("Welcome back");
      void navigate({ to: "/dashboard", replace: true });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Sign in failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="hidden flex-col justify-between bg-primary p-10 text-primary-foreground lg:flex">
        <Link to="/" className="flex items-center gap-3">
          <img
            src={kingLogo}
            alt="King Shipping Trading"
            className="h-11 w-11 bg-white/95 object-contain p-1"
          />
          <span className="text-display text-lg">KING SHIPPING TRADING</span>
        </Link>
        <div>
          <h1 className="text-display text-4xl leading-tight">STAFF OPERATIONS WORKSPACE</h1>
          <p className="mt-4 max-w-md text-sm text-primary-foreground/80">
            Shipments and live tracking, customer balances, invoices and receipts, service requests,
            client onboarding progress and staff access — one command centre.
          </p>
        </div>
        <p className="text-xs uppercase tracking-widest text-primary-foreground/60">
          Lagos · West Africa · Global network
        </p>
      </div>

      <div className="flex items-center justify-center bg-muted/40 p-6">
        <div className="w-full max-w-sm border border-border bg-card p-8">
          <img
            src={kingLogo}
            alt="King Shipping Trading"
            className="mb-4 h-10 w-10 object-contain lg:hidden"
          />
          <h2 className="text-display text-2xl">
            {step === "password" ? "STAFF SIGN IN" : "ENTER YOUR EMAIL CODE"}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {step === "password"
              ? "Use your work email and password. Accounts are created by the Super Admin only."
              : notice}
          </p>

          {step === "password" ? (
            <form className="mt-6 space-y-4" onSubmit={submitPassword}>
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
                  autoComplete="current-password"
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
              <Button type="submit" className="w-full" disabled={busy}>
                {busy ? "Checking…" : "Continue"}
              </Button>
            </form>
          ) : (
            <form className="mt-6 space-y-4" onSubmit={submitCode}>
              <div className="space-y-1.5">
                <Label htmlFor="code">Sign-in code</Label>
                <Input
                  id="code"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={8}
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                  className="text-center text-lg tracking-[0.5em]"
                  required
                />
              </div>
              <Button type="submit" className="w-full" disabled={busy || code.length < 6}>
                {busy ? "Verifying…" : "Sign in"}
              </Button>
              <p className="text-xs text-muted-foreground">
                Type the code from your newest email. Don’t click the link in that email — it uses up the code.
              </p>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  className="text-sm font-semibold text-primary hover:underline"
                  onClick={() => {
                    setStep("password");
                    setCode("");
                    setPassword("");
                  }}
                >
                  ← Start again
                </button>
                <button
                  type="button"
                  className="text-sm font-semibold text-primary hover:underline disabled:opacity-50"
                  disabled={busy}
                  onClick={async () => {
                    setBusy(true);
                    try {
                      const result = await requestCode({ data: { email, password } });
                      if (!result.ok) {
                        toast.error(result.message);
                        return;
                      }
                      setCode("");
                      setNotice(`${result.message} Use the code in this newest email.`);
                      toast.success("New code sent");
                    } catch {
                      toast.error("Could not send a new code. Please try again.");
                    } finally {
                      setBusy(false);
                    }
                  }}
                >
                  Send a new code
                </button>
              </div>
            </form>
          )}

          <Link
            to="/"
            className="mt-4 block text-xs uppercase tracking-widest text-muted-foreground hover:text-foreground"
          >
            ← Back to website
          </Link>
        </div>
      </div>
    </div>
  );
}

async function ensureProfile() {
  const { data } = await supabase.auth.getUser();
  const user = data.user;
  if (!user) return;
  await supabase.from("profiles").upsert(
    {
      id: user.id,
      full_name: (user.user_metadata["full_name"] as string) || user.email || "",
    },
    { onConflict: "id" },
  );
  await supabase.rpc("bootstrap_first_admin", { p_user_id: user.id });
}
