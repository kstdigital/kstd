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
        "min-h-28 border border-border bg-admin-surface p-4 shadow-[0_1px_2px_color-mix(in_oklab,var(--foreground)_5%,transparent)]",
        tone === "positive"
          ? "border-l-2 border-l-success"
          : tone === "negative"
            ? "border-l-2 border-l-warning"
            : "border-l-2 border-l-primary/45",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-semibold text-muted-foreground">
          {label}
        </p>
        {icon && (
          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-admin-subtle text-primary">
            {icon}
          </span>
        )}
      </div>
      <div className="mt-5 flex items-end justify-between gap-2">
        <p className="admin-display text-2xl leading-none text-admin-ink">{value}</p>
        {trend && (
          <span
            className={cn(
              "text-[11px] font-semibold",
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
    <section className={cn("overflow-hidden border border-border bg-admin-surface", className)}>
      <header className="flex min-h-14 flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3 sm:px-5">
        <h2 className="admin-display text-sm text-admin-ink">{title}</h2>
        {action}
      </header>
      <div className="p-4 sm:p-5">{children}</div>
    </section>
  );
}

const TONES: Record<string, string> = {
  in_transit: "bg-info-soft text-primary",
  delivered: "bg-success-soft text-success-foreground",
  paid: "bg-success-soft text-success-foreground",
  active: "bg-success-soft text-success-foreground",
  closed: "bg-success-soft text-success-foreground",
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
        "inline-flex items-center rounded px-2 py-0.5 text-[11px] font-semibold",
        TONES[key] ?? "bg-muted text-muted-foreground",
      )}
    >
      {value.replace(/_/g, " ")}
    </span>
  );
}

export function Bar({ percent }: { percent: number }) {
  return (
    <div className="h-1.5 w-full min-w-24 overflow-hidden rounded bg-admin-subtle">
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
