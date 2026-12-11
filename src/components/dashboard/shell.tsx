import { useState, type ReactNode } from "react";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { Bell, ChevronDown, LogOut, Menu, Search, X } from "lucide-react";
import kingLogo from "@/assets/king-logo.png";
import { supabase } from "@/integrations/supabase/client";
import { ROLE_LABELS, useRoles, useSession } from "@/hooks/use-session";
import { NAV_GROUPS, NAV_ITEMS, canAccess } from "@/components/dashboard/nav";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function DashboardShell({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useSession();
  const { roles, isLoading } = useRoles(user?.id);
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const storeSearch = useRouterState({ select: (state) => state.location.search as { tab?: string } });
  const storeTab = storeSearch.tab ?? "products";
  const [menuOpen, setMenuOpen] = useState(false);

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
    <nav className="flex flex-1 flex-col overflow-y-auto px-4 py-4">
      {NAV_GROUPS.map((group) => {
        const items = NAV_ITEMS.filter((item) => item.group === group && canAccess(item, roles));
        if (!items.length) return null;
        return (
          <div key={group} className="mb-4">
            {group !== "Overview" ? (
              <p className="mb-1 px-3 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                {group}
              </p>
            ) : null}
            {items.map((item) => {
              const active = item.tab ? pathname === item.to && (storeTab === item.tab || (item.tab === "products" && ["edit", "preview"].includes(storeTab))) : pathname === item.to;
              const Icon = item.icon;
              const className = cn(
                "group mb-0.5 flex min-h-10 items-center gap-3 rounded-lg px-3 py-2 text-sm font-semibold transition",
                active
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              );
              const content = (
                <>
                  <Icon className="h-5 w-5 shrink-0" />
                  <span className="flex-1">{item.label}</span>
                </>
              );
              return item.tab ? (
                <Link
                  key={item.label}
                  to="/store-admin"
                  search={{ tab: item.tab }}
                  preload="intent"
                  onClick={() => setMenuOpen(false)}
                  title={item.hint}
                  className={className}
                >
                  {content}
                </Link>
              ) : (
                <Link
                  key={item.label}
                  to={item.to}
                  preload="intent"
                  onClick={() => setMenuOpen(false)}
                  title={item.hint}
                  className={className}
                >
                  {content}
                </Link>
              );
            })}
          </div>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-screen w-full bg-muted/50">
      <aside className="hidden w-64 shrink-0 flex-col border-r border-border bg-card lg:flex">
        <Link to="/" className="flex items-center gap-3 border-b border-border px-5 py-5">
          <img
            src={kingLogo}
            alt="King Shipping Trading"
            className="h-10 w-10 object-contain"
          />
          <span className="text-display text-sm leading-tight text-foreground">
            KING SHIPPING
            <br />
            TRADING
          </span>
        </Link>
        <div className="mx-4 mt-5 flex items-center gap-3 rounded-lg bg-muted/70 p-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
            {initials}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold">{user?.email?.split("@")[0] ?? "Staff"}</p>
            <p className="truncate text-xs text-muted-foreground">{roleLabel}</p>
          </div>
        </div>
        {nav}
        <Button
          type="button"
          variant="ghost"
          onClick={signOut}
          className="m-4 justify-start text-muted-foreground"
        >
          <LogOut className="h-5 w-5" /> Sign out
        </Button>
      </aside>

      {menuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="flex w-72 flex-col bg-card">
            <div className="flex items-center justify-between border-b border-border px-4 py-5">
              <span className="text-display text-sm">KING SHIPPING</span>
              <Button type="button" size="icon" variant="ghost" aria-label="Close menu" onClick={() => setMenuOpen(false)}>
                <X className="h-5 w-5" />
              </Button>
            </div>
            {nav}
            <Button
              type="button"
              variant="ghost"
              onClick={signOut}
              className="m-4 justify-start text-muted-foreground"
            >
              <LogOut className="h-5 w-5" /> Sign out
            </Button>
          </div>
          <Button
            type="button"
            aria-label="Close menu"
            variant="ghost"
            className="h-auto flex-1 rounded-none bg-foreground/50 hover:bg-foreground/50"
            onClick={() => setMenuOpen(false)}
          />
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex min-h-18 items-center gap-3 border-b border-border bg-card/95 px-4 py-3 backdrop-blur sm:px-6">
          <Button
            type="button"
            size="icon"
            variant="ghost"
            aria-label="Open menu"
            className="lg:hidden"
            onClick={() => setMenuOpen(true)}
          >
            <Menu className="h-6 w-6" />
          </Button>
          <div className="relative hidden max-w-md flex-1 md:block">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input aria-label="Search workspace" placeholder="Search shipments, customers, invoices" className="h-10 bg-muted/60 pl-9" />
          </div>
          <div className="min-w-0 flex-1 md:hidden">
            <p className="truncate text-sm font-bold">Operations workspace</p>
          </div>
          <Button type="button" variant="ghost" className="hidden items-center gap-2 bg-muted/60 px-3 text-xs font-semibold sm:flex">
            KST Main Account <ChevronDown className="h-3.5 w-3.5" />
          </Button>
          <Button type="button" size="icon" variant="ghost" aria-label="Notifications" className="relative">
            <Bell className="h-4 w-4" />
            <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-brand-yellow" />
          </Button>
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
            {initials}
          </span>
        </header>

        <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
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
