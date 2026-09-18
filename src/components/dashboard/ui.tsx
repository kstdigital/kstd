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
}: {
  label: string;
  value: string;
  trend?: string;
  tone?: "default" | "positive" | "negative";
}) {
  return (
    <div className="rounded-lg border border-border bg-card p-4">
      <div className="flex items-center gap-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          {label}
        </p>
        {trend && (
          <span
            className={cn(
              "text-xs font-bold",
              tone === "negative" ? "text-destructive" : "text-primary",
            )}
          >
            {trend}
          </span>
        )}
      </div>
      <p className="mt-2 text-display text-2xl leading-none sm:text-3xl">{value}</p>
    </div>
  );
}

export function Panel({
  title,
  action,
  children,
  className,
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("rounded-lg border border-border bg-card", className)}>
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3">
        <h2 className="text-display text-sm sm:text-base">{title.toUpperCase()}</h2>
        {action}
      </header>
      <div className="p-4">{children}</div>
    </section>
  );
}

const TONES: Record<string, string> = {
  in_transit: "bg-primary/10 text-primary",
  delivered: "bg-emerald-500/10 text-emerald-700",
  paid: "bg-emerald-500/10 text-emerald-700",
  active: "bg-emerald-500/10 text-emerald-700",
  closed: "bg-emerald-500/10 text-emerald-700",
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
    <div className="h-2 w-full min-w-24 rounded bg-muted">
      <div
        className="h-2 rounded bg-primary"
        style={{ width: `${Math.max(0, Math.min(100, percent))}%` }}
      />
    </div>
  );
}

export function EmptyState({ message }: { message: string }) {
  return <p className="py-6 text-center text-sm text-muted-foreground">{message}</p>;
}
