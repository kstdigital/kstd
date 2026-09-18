import { useState, type ReactNode } from "react";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { Bell, ChevronsUpDown, LockKeyhole, LogOut, Menu, Search, X } from "lucide-react";
import kingLogo from "@/assets/king-logo.png.asset.json";
import { supabase } from "@/integrations/supabase/client";
import { ROLE_LABELS, useRoles, useSession } from "@/hooks/use-session";
import { NAV_ITEMS, canAccess } from "@/components/dashboard/nav";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function DashboardShell({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useSession();
  const { roles, isLoading } = useRoles(user?.id);
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const [menuOpen, setMenuOpen] = useState(false);

  const roleLabel = roles.length
    ? roles.map((role) => ROLE_LABELS[role]).join(" · ")
    : isLoading
      ? "Loading access…"
      : "No role assigned yet";
  const initials = (user?.email ?? "?").slice(0, 2).toUpperCase();
  const currentItem = NAV_ITEMS.find((item) => item.to === pathname);

  const signOut = async () => {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    void navigate({ to: "/auth", replace: true });
  };

  const nav = (
    <nav className="flex flex-1 flex-col px-3 py-5">
      <p className="mb-2 px-2.5 text-[11px] font-semibold text-muted-foreground">
        Workspace
      </p>
      {NAV_ITEMS.map((item) => {
        const active = pathname === item.to;
        const available = canAccess(item, roles);
        const Icon = item.icon;
        if (!available) {
          return (
            <div
              key={item.to}
              title={`${item.label} is not included in your assigned role`}
              className="mb-0.5 flex min-h-10 items-center gap-3 rounded-md px-2.5 py-2 text-sm font-medium text-muted-foreground/40"
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="flex-1">{item.label}</span>
              <LockKeyhole className="h-3.5 w-3.5" />
            </div>
          );
        }
        return (
          <Link
            key={item.to}
            to={item.to}
            onClick={() => setMenuOpen(false)}
            className={cn(
              "group mb-0.5 flex min-h-10 items-center gap-3 rounded-md px-2.5 py-2 text-sm font-medium transition-colors duration-150",
              active
                ? "bg-admin-subtle text-primary"
                : "text-muted-foreground hover:bg-admin-subtle/70 hover:text-foreground",
            )}
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span className="flex-1">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="admin-workspace flex min-h-screen w-full bg-admin-canvas text-admin-ink">
      <aside className="hidden w-60 shrink-0 flex-col border-r border-border bg-admin-surface lg:flex">
        <Link to="/" className="flex h-18 items-center gap-3 border-b border-border px-5">
          <img
            src={kingLogo.url}
            alt="King Shipping Trading"
            className="h-9 w-9 object-contain"
          />
          <span className="admin-display text-[13px] leading-tight text-admin-ink">
            King Shipping Trading
            <span className="mt-0.5 block font-sans text-[10px] font-medium text-muted-foreground">Operations</span>
          </span>
        </Link>
        {nav}
        <div className="border-t border-border p-3">
          <div className="mb-1 flex items-center gap-2.5 px-2 py-2">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-primary text-[11px] font-bold text-primary-foreground">{initials}</span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold">{user?.email ?? "Staff"}</p>
              <p className="truncate text-[10px] text-muted-foreground">{roleLabel}</p>
            </div>
          </div>
          <Button type="button" variant="ghost" onClick={signOut} className="h-9 w-full justify-start px-2 text-xs text-muted-foreground">
            <LogOut className="h-4 w-4" /> Sign out
          </Button>
        </div>
      </aside>

      {menuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
           <div className="flex w-72 flex-col bg-admin-surface">
            <div className="flex items-center justify-between border-b border-border px-4 py-5">
               <span className="admin-display text-sm">King Shipping Trading</span>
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
        <header className="sticky top-0 z-30 flex h-18 items-center gap-3 border-b border-border bg-admin-surface/95 px-4 backdrop-blur sm:px-6">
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
          <div className="hidden min-w-44 md:block">
            <p className="admin-display text-sm">{currentItem?.label ?? "Operations"}</p>
            <p className="text-[11px] text-muted-foreground">{currentItem?.hint ?? "Staff workspace"}</p>
          </div>
          <div className="relative hidden max-w-sm flex-1 md:block">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input aria-label="Search workspace" placeholder="Search workspace" className="h-9 border-transparent bg-admin-subtle pl-9 text-sm shadow-none focus-visible:border-ring" />
          </div>
          <div className="min-w-0 flex-1 md:hidden">
             <p className="truncate text-sm font-semibold">{currentItem?.label ?? "Operations"}</p>
          </div>
          <Button type="button" variant="ghost" className="hidden h-9 items-center gap-2 px-2.5 text-xs font-medium sm:flex">
            KST Main Account <ChevronsUpDown className="h-3.5 w-3.5 text-muted-foreground" />
          </Button>
          <Button type="button" size="icon" variant="ghost" aria-label="Notifications" className="relative">
            <Bell className="h-4 w-4" />
            <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-brand-yellow" />
          </Button>
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
            {initials}
          </span>
        </header>

         <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-7">
          {!isLoading && roles.length === 0 ? (
             <div className="border border-border bg-admin-surface p-6">
               <h1 className="admin-display text-xl">No access yet</h1>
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
