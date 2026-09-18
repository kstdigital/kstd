import { useState, type ReactNode } from "react";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { LogOut, Menu, X } from "lucide-react";
import kingLogo from "@/assets/king-logo.png.asset.json";
import { supabase } from "@/integrations/supabase/client";
import { ROLE_LABELS, useRoles, useSession } from "@/hooks/use-session";
import { NAV_ITEMS, canAccess } from "@/components/dashboard/nav";
import { cn } from "@/lib/utils";

export function DashboardShell({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useSession();
  const { roles, isLoading } = useRoles(user?.id);
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const [menuOpen, setMenuOpen] = useState(false);

  const items = NAV_ITEMS.filter((item) => canAccess(item, roles));
  const roleLabel = roles.length
    ? roles.map((role) => ROLE_LABELS[role]).join(" · ")
    : isLoading
      ? "Loading access…"
      : "No role assigned yet";
  const initials = (user?.email ?? "?").slice(0, 2).toUpperCase();

  const signOut = async () => {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    void navigate({ to: "/auth", replace: true });
  };

  const nav = (
    <nav className="flex flex-1 flex-col gap-1 p-3">
      {items.map((item) => {
        const active = pathname === item.to;
        const Icon = item.icon;
        return (
          <Link
            key={item.to}
            to={item.to}
            onClick={() => setMenuOpen(false)}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition",
              active
                ? "bg-white/15 text-white"
                : "text-white/70 hover:bg-white/10 hover:text-white",
            )}
          >
            <Icon className="h-5 w-5 shrink-0" />
            <span className="flex-1">{item.label}</span>
            <span className="hidden text-[10px] uppercase tracking-wide text-white/40 xl:inline">
              {item.hint}
            </span>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-screen w-full bg-muted/40">
      <aside className="hidden w-64 shrink-0 flex-col bg-primary lg:flex">
        <Link to="/" className="flex items-center gap-3 px-4 py-5">
          <img
            src={kingLogo.url}
            alt="King Shipping Trading"
            className="h-10 w-10 bg-white/95 object-contain p-1"
          />
          <span className="text-display text-sm leading-tight text-primary-foreground">
            KING SHIPPING
            <br />
            TRADING
          </span>
        </Link>
        {nav}
        <button
          type="button"
          onClick={signOut}
          className="m-3 flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-white/70 transition hover:bg-white/10 hover:text-white"
        >
          <LogOut className="h-5 w-5" /> Sign out
        </button>
      </aside>

      {menuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="flex w-72 flex-col bg-primary">
            <div className="flex items-center justify-between px-4 py-5">
              <span className="text-display text-sm text-primary-foreground">KING SHIPPING</span>
              <button type="button" aria-label="Close menu" onClick={() => setMenuOpen(false)}>
                <X className="h-5 w-5 text-white" />
              </button>
            </div>
            {nav}
            <button
              type="button"
              onClick={signOut}
              className="m-3 flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-white/70"
            >
              <LogOut className="h-5 w-5" /> Sign out
            </button>
          </div>
          <button
            type="button"
            aria-label="Close menu"
            className="flex-1 bg-foreground/50"
            onClick={() => setMenuOpen(false)}
          />
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center gap-3 border-b border-border bg-card px-4 py-3">
          <button
            type="button"
            aria-label="Open menu"
            className="lg:hidden"
            onClick={() => setMenuOpen(true)}
          >
            <Menu className="h-6 w-6" />
          </button>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold">{user?.email}</p>
            <p className="truncate text-xs text-muted-foreground">{roleLabel}</p>
          </div>
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-xs font-bold text-primary-foreground">
            {initials}
          </span>
        </header>

        <main className="min-w-0 flex-1 p-4 sm:p-6">
          {!isLoading && roles.length === 0 ? (
            <div className="rounded-lg border border-border bg-card p-6">
              <h1 className="text-display text-xl">NO ACCESS YET</h1>
              <p className="mt-2 max-w-prose text-sm text-muted-foreground">
                Your account has no role assigned. A Super Admin must give you Operations, Finance,
                Customer Service or Content Manager access before the workspace modules appear.
              </p>
            </div>
          ) : (
            children
          )}
        </main>
      </div>
    </div>
  );
}
