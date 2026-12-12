import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function formatMoney(amount: number, currency = "NGN") {
  const symbol = currency === "USD" ? "$" : currency === "EUR" ? "€" : "₦";
  return `${symbol}${Number(amount).toLocaleString(undefined, { maximumFractionDigits: 0 })}`;
}

export function StatCard({
  label,
  value,
  trend,
  tone = "default",
  icon,
}: {
  label: string;
  value: string;
  trend?: string;
  tone?: "default" | "positive" | "negative";
  icon?: ReactNode;
}) {
  return (
    <div
      className={cn(
        "min-h-32 rounded-lg border border-border p-5",
        tone === "positive"
          ? "bg-success-soft"
          : tone === "negative"
            ? "bg-warning-soft"
            : "bg-info-soft",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          {label}
        </p>
        {icon && (
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-card/70 text-primary">
            {icon}
          </span>
        )}
      </div>
      <div className="mt-6 flex items-end justify-between gap-2">
        <p className="text-display text-2xl leading-none sm:text-3xl">{value}</p>
        {trend && (
          <span
            className={cn(
              "rounded-full bg-card/70 px-2 py-1 text-xs font-bold",
              tone === "negative" ? "text-warning-foreground" : "text-success-foreground",
            )}
          >
            {trend}
          </span>
        )}
      </div>
    </div>
  );
}

export function Panel({
  title,
  description,
  action,
  children,
  className,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("overflow-hidden rounded-lg border border-border bg-card", className)}>
      <header className="flex flex-wrap items-center justify-between gap-3 px-5 pb-2 pt-5">
        <div>
          <h2 className="text-display text-base sm:text-lg">{title.toUpperCase()}</h2>
          {description && <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>}
        </div>
        {action}
      </header>
      <div className="p-5 pt-3">{children}</div>
    </section>
  );
}

const TONES: Record<string, string> = {
  in_transit: "bg-info-soft text-primary",
  in_progress: "bg-info-soft text-primary",
  sent_out: "bg-warning-soft text-warning-foreground",
  delivered: "bg-success-soft text-success-foreground",
  paid: "bg-success-soft text-success-foreground",
  active: "bg-success-soft text-success-foreground",
  closed: "bg-success-soft text-success-foreground",
  partially_paid: "bg-warning-soft text-warning-foreground",
  pending: "bg-warning-soft text-warning-foreground",
  failed: "bg-destructive/10 text-destructive",
  cancelled: "bg-muted text-muted-foreground",
  delayed: "bg-destructive/10 text-destructive",
  overdue: "bg-destructive/10 text-destructive",
  high: "bg-destructive/10 text-destructive",
  urgent: "bg-destructive/10 text-destructive",
  suspended: "bg-destructive/10 text-destructive",
};

export function StatusBadge({ value }: { value: string }) {
  const key = value.toLowerCase();
  return (
    <span
      className={cn(
        "inline-flex items-center rounded px-2 py-0.5 text-xs font-bold uppercase tracking-wide",
        TONES[key] ?? "bg-muted text-muted-foreground",
      )}
    >
      {value.replace(/_/g, " ")}
    </span>
  );
}

export function Bar({ percent }: { percent: number }) {
  return (
    <div className="h-1.5 w-full min-w-24 overflow-hidden rounded bg-muted">
      <div
        className="h-1.5 rounded bg-primary"
        style={{ width: `${Math.max(0, Math.min(100, percent))}%` }}
      />
    </div>
  );
}

export function EmptyState({ message }: { message: string }) {
  return <p className="py-6 text-center text-sm text-muted-foreground">{message}</p>;
}

export function DashboardTabs<T extends string>({
  tabs,
  value,
  onChange,
}: {
  tabs: { id: T; label: string; hint?: string }[];
  value: T;
  onChange: (id: T) => void;
}) {
  return (
    <div role="tablist" className="flex flex-wrap gap-2">
      {tabs.map((tab) => {
        const active = tab.id === value;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(tab.id)}
            className={cn(
              "rounded-lg border px-4 py-2.5 text-left transition",
              active
                ? "border-primary bg-primary/5"
                : "border-border bg-muted/40 hover:border-primary/40",
            )}
          >
            <span className="block text-sm font-bold uppercase">{tab.label}</span>
            {tab.hint && <span className="block text-xs text-muted-foreground">{tab.hint}</span>}
          </button>
        );
      })}
    </div>
  );
}
