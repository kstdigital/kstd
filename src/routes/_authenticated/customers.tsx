import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { sendPaymentReminder } from "@/lib/reminders.functions";
import { sendPaymentReceipt } from "@/lib/receipts.functions";
import { runOverdueRemindersNow } from "@/lib/marketing.functions";
import { Checkbox } from "@/components/ui/checkbox";
import { ReminderSchedule } from "@/components/dashboard/reminder-schedule";
import { EmptyState, Panel, StatCard, StatusBadge, formatMoney } from "@/components/dashboard/ui";
import { useRoles, useSession } from "@/hooks/use-session";
import { Button } from "@/components/ui/button";
import { DeleteButton } from "@/components/dashboard/delete-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export const Route = createFileRoute("/_authenticated/customers")({
  head: () => ({
    meta: [
      { title: "Customers & Balances — King Shipping Trading Workspace" },
      {
        name: "description",
        content:
          "Customer records, outstanding balances, payments received, due dates and payment reminder history.",
      },
      { property: "og:title", content: "Customers & Balances — King Shipping Trading" },
      {
        property: "og:description",
        content: "Client accounts, balances, payments and reminder records.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: CustomersPage,
});

const METHODS = [
  { value: "bank_transfer", label: "Bank transfer" },
  { value: "cash", label: "Cash" },
  { value: "card", label: "Card" },
  { value: "cheque", label: "Cheque" },
  { value: "other", label: "Other" },
];

const today = () => new Date().toISOString().slice(0, 10);

function dueLabel(due: string | null) {
  if (!due) return { text: "—", overdue: false };
  const diff = Math.round((new Date(due).getTime() - Date.now()) / 86_400_000);
  if (diff < 0) return { text: `${due} · ${Math.abs(diff)}d overdue`, overdue: true };
  return { text: `${due} · in ${diff}d`, overdue: false };
}

function CustomersPage() {
  const queryClient = useQueryClient();
  const { user } = useSession();
  const { has } = useRoles(user?.id);
  const canEditCustomers = has("operations", "customer_service");
  const canRecordPayments = has("finance");
  const canRemind = has("finance", "customer_service");
  const sendReminder = useServerFn(sendPaymentReminder);
  const sendReceipt = useServerFn(sendPaymentReceipt);
  const runRemindersNow = useServerFn(runOverdueRemindersNow);

  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [form, setForm] = useState({
    company_name: "",
    contact_name: "",
    email: "",
    phone: "",
    country: "",
  });
  const [payment, setPayment] = useState({
    amount: "",
    currency: "NGN",
    method: "bank_transfer",
    reference: "",
    paid_on: today(),
    invoice_id: "none",
  });
  const [reminder, setReminder] = useState({
    to_email: "",
    subject: "",
    body: "",
    invoice_id: "none",
    scheduled_for: "",
  });

  const invalidateAccounts = () => {
    void queryClient.invalidateQueries({ queryKey: ["customer-accounts"] });
    void queryClient.invalidateQueries({ queryKey: ["customers"] });
    void queryClient.invalidateQueries({ queryKey: ["overview"] });
  };

  const { data: accounts = [], isLoading } = useQuery({
    queryKey: ["customer-accounts"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("customer_account_summary")
        .select("*")
        .order("company_name");
      if (error) throw error;
      return data;
    },
  });

  const selected = accounts.find((a) => a.customer_id === selectedId) ?? null;

  const { data: invoices = [] } = useQuery({
    queryKey: ["customer-invoices", selectedId],
    enabled: Boolean(selectedId),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("invoices")
        .select("id, invoice_number, amount, currency, status, due_date, paid_at")
        .eq("customer_id", selectedId!)
        .order("due_date", { ascending: true, nullsFirst: false });
      if (error) throw error;
      return data;
    },
  });

  const { data: payments = [] } = useQuery({
    queryKey: ["customer-payments", selectedId],
    enabled: Boolean(selectedId),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("payments")
        .select("id, amount, currency, method, reference, paid_on, invoice_id")
        .eq("customer_id", selectedId!)
        .order("paid_on", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const { data: reminders = [] } = useQuery({
    queryKey: ["customer-reminders", selectedId],
    enabled: Boolean(selectedId),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("payment_reminders")
        .select("id, subject, to_email, status, scheduled_for, sent_at, error, created_at")
        .eq("customer_id", selectedId!)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const createCustomer = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("customers").insert({
        company_name: form.company_name.trim(),
        contact_name: form.contact_name.trim(),
        email: form.email.trim() || null,
        phone: form.phone.trim() || null,
        country: form.country.trim() || null,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Customer added");
      setForm({ company_name: "", contact_name: "", email: "", phone: "", country: "" });
      invalidateAccounts();
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const setAccountStatus = useMutation({
    mutationFn: async (input: { id: string; account_status: string }) => {
      const { error } = await supabase
        .from("customers")
        .update({ account_status: input.account_status })
        .eq("id", input.id);
      if (error) throw error;
    },
    onSuccess: invalidateAccounts,
    onError: (error: Error) => toast.error(error.message),
  });

  const recordPayment = useMutation({
    mutationFn: async () => {
      if (!selectedId) throw new Error("Select a customer first.");
      const amount = Number(payment.amount);
      if (!Number.isFinite(amount) || amount <= 0) throw new Error("Enter a payment amount.");
      const { data: row, error } = await supabase
        .from("payments")
        .insert({
          customer_id: selectedId,
          invoice_id: payment.invoice_id === "none" ? null : payment.invoice_id,
          amount,
          currency: payment.currency,
          method: payment.method,
          reference: payment.reference.trim() || null,
          paid_on: payment.paid_on || today(),
          recorded_by: user?.id ?? null,
        })
        .select("id")
        .single();
      if (error) throw error;

      // Email the branded receipt from accounts@ straight away.
      const receipt = await sendReceipt({ data: { payment_id: row.id } }).catch((e: Error) => ({
        status: "failed" as const,
        message: e.message,
      }));
      return receipt;
    },
    onSuccess: (receipt) => {
      toast.success("Payment recorded — balance updated");
      if (receipt.status === "sent") toast.success(receipt.message);
      else if (receipt.status === "failed") toast.error(`Receipt not emailed: ${receipt.message}`);
      else toast.info(receipt.message);
      setPayment({
        amount: "",
        currency: "NGN",
        method: "bank_transfer",
        reference: "",
        paid_on: today(),
        invoice_id: "none",
      });
      void queryClient.invalidateQueries({ queryKey: ["customer-payments", selectedId] });
      void queryClient.invalidateQueries({ queryKey: ["invoices"] });
      invalidateAccounts();
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const settings = useQuery({
    queryKey: ["customer-settings", selectedId],
    enabled: Boolean(selectedId),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("customers")
        .select("reminder_emails_enabled, reminder_interval_days, marketing_opt_in")
        .eq("id", selectedId!)
        .single();
      if (error) throw error;
      return data;
    },
  });

  const updateSettings = useMutation({
    mutationFn: async (patch: {
      reminder_emails_enabled?: boolean;
      reminder_interval_days?: number;
      marketing_opt_in?: boolean;
    }) => {
      if (!selectedId) throw new Error("Select a customer first.");
      const { error } = await supabase.from("customers").update(patch).eq("id", selectedId);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Reminder settings saved");
      void queryClient.invalidateQueries({ queryKey: ["customer-settings", selectedId] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const sendNow = useMutation({
    mutationFn: async () => {
      if (!selectedId) throw new Error("Select a customer first.");
      return runRemindersNow({ data: { customer_id: selectedId, force: true } });
    },
    onSuccess: (result) => {
      toast.success(result.message);
      void queryClient.invalidateQueries({ queryKey: ["customer-reminders", selectedId] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const deletePayment = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("payments").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Payment removed");
      void queryClient.invalidateQueries({ queryKey: ["customer-payments", selectedId] });
      invalidateAccounts();
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const submitReminder = useMutation({
    mutationFn: async () => {
      if (!selected) throw new Error("Select a customer first.");
      return sendReminder({
        data: {
          customer_id: selected.customer_id!,
          invoice_id: reminder.invoice_id === "none" ? null : reminder.invoice_id,
          to_email: reminder.to_email.trim(),
          to_name: selected.contact_name,
          subject: reminder.subject.trim(),
          body: reminder.body.trim(),
          scheduled_for: reminder.scheduled_for || null,
        },
      });
    },
    onSuccess: (result) => {
      if (result.status === "failed") toast.error(result.message);
      else toast.success(result.message);
      setReminder((prev) => ({ ...prev, scheduled_for: "" }));
      void queryClient.invalidateQueries({ queryKey: ["customer-reminders", selectedId] });
      invalidateAccounts();
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const openSelection = (customerId: string) => {
    const account = accounts.find((a) => a.customer_id === customerId);
    setSelectedId(customerId);
    const outstanding = Number(account?.outstanding ?? 0);
    const due = account?.next_due_date;
    setReminder({
      to_email: account?.email ?? "",
      invoice_id: "none",
      scheduled_for: "",
      subject: `Payment reminder — outstanding ${formatMoney(outstanding)}`,
      body: `Dear ${account?.contact_name ?? "Customer"},

Our records show an outstanding balance of ${formatMoney(outstanding)} on your account with King Shipping Trading & Marine Services${due ? `, with the next payment due on ${due}` : ""}.

Kindly arrange settlement at your earliest convenience. If payment has already been made, please share the payment reference so we can match it to your account.

Thank you,
Accounts Team
King Shipping Trading & Marine Services`,
    });
  };

  const filtered = useMemo(
    () =>
      accounts.filter((a) =>
        `${a.company_name ?? ""} ${a.contact_name ?? ""} ${a.email ?? ""} ${a.country ?? ""}`
          .toLowerCase()
          .includes(search.toLowerCase()),
      ),
    [accounts, search],
  );

  const totals = accounts.reduce(
    (acc, a) => ({
      outstanding: acc.outstanding + Number(a.outstanding ?? 0),
      overdue: acc.overdue + Number(a.overdue_amount ?? 0),
      paid: acc.paid + Number(a.paid ?? 0),
    }),
    { outstanding: 0, overdue: 0, paid: 0 },
  );

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-display text-2xl sm:text-3xl">CUSTOMERS &amp; BALANCES</h1>
        <p className="text-sm text-muted-foreground">
          Client records, outstanding balances, payments received, due dates and reminder history.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Customers" value={String(accounts.length)} />
        <StatCard label="Outstanding" value={formatMoney(totals.outstanding)} />
        <StatCard label="Overdue" value={formatMoney(totals.overdue)} tone="negative" />
        <StatCard label="Received" value={formatMoney(totals.paid)} tone="positive" />
      </div>

      <div>
        <ReminderSchedule canEdit={canRecordPayments} />

      </div>

      <Panel
        title="Accounts"
        action={
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search customers"
            className="h-9 w-full sm:w-64"
          />
        }
      >
        {isLoading ? (
          <EmptyState message="Loading customers…" />
        ) : filtered.length === 0 ? (
          <EmptyState message="No customers match your search." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs uppercase text-muted-foreground">
                  <th className="pb-2 pr-3">Company</th>
                  <th className="pb-2 pr-3">Contact</th>
                  <th className="pb-2 pr-3">Status</th>
                  <th className="pb-2 pr-3">Billed</th>
                  <th className="pb-2 pr-3">Received</th>
                  <th className="pb-2 pr-3">Outstanding</th>
                  <th className="pb-2 pr-3">Next due</th>
                  <th className="pb-2 pr-3">Last reminder</th>
                  <th className="pb-2 pr-3" />
                </tr>
              </thead>
              <tbody>
                {filtered.map((a) => {
                  const due = dueLabel(a.next_due_date);
                  return (
                    <tr key={a.customer_id} className="border-b border-border/60">
                      <td className="py-3 pr-3 font-bold">{a.company_name}</td>
                      <td className="py-3 pr-3">
                        {a.contact_name}
                        <span className="block text-xs text-muted-foreground">
                          {a.email ?? "no email"}
                        </span>
                      </td>
                      <td className="py-3 pr-3">
                        <StatusBadge value={a.account_status ?? "active"} />
                      </td>
                      <td className="py-3 pr-3">{formatMoney(Number(a.billed ?? 0))}</td>
                      <td className="py-3 pr-3">{formatMoney(Number(a.paid ?? 0))}</td>
                      <td className="py-3 pr-3 font-bold">
                        {formatMoney(Number(a.outstanding ?? 0))}
                        {Number(a.overdue_amount ?? 0) > 0 && (
                          <span className="block text-xs text-destructive">
                            {formatMoney(Number(a.overdue_amount ?? 0))} overdue
                          </span>
                        )}
                      </td>
                      <td
                        className={`py-3 pr-3 text-xs ${due.overdue ? "font-bold text-destructive" : ""}`}
                      >
                        {due.text}
                      </td>
                      <td className="py-3 pr-3 text-xs text-muted-foreground">
                        {a.last_reminder_at
                          ? new Date(a.last_reminder_at).toLocaleDateString()
                          : "never"}
                      </td>
                      <td className="py-3 pr-3">
                        <Button
                          size="sm"
                          variant={selectedId === a.customer_id ? "default" : "outline"}
                          onClick={() => openSelection(a.customer_id!)}
                        >
                          Open
                        </Button>
                        <span className="ml-1 inline-block align-middle">
                          <DeleteButton
                            table="customers"
                            id={a.customer_id!}
                            label={`customer ${a.company_name ?? ""}`.trim()}
                            invalidate={["customer-accounts", "customers", "overview", "invoices"]}
                            onDeleted={() => {
                              if (selectedId === a.customer_id) setSelectedId(null);
                            }}
                          />
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      {selected && (
        <div className="grid gap-5 xl:grid-cols-2">
          <Panel
            title={`${selected.company_name} — account`}
            action={
              canEditCustomers ? (
                <Select
                  value={selected.account_status ?? "active"}
                  onValueChange={(account_status) =>
                    setAccountStatus.mutate({ id: selected.customer_id!, account_status })
                  }
                >
                  <SelectTrigger className="h-9 w-36">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {["active", "on_hold", "suspended", "closed"].map((s) => (
                      <SelectItem key={s} value={s}>
                        {s.replace(/_/g, " ")}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : undefined
            }
          >
            <dl className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <dt className="text-xs uppercase text-muted-foreground">Contact</dt>
                <dd className="font-bold">{selected.contact_name}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase text-muted-foreground">Email / phone</dt>
                <dd>
                  {selected.email ?? "—"}
                  <span className="block text-xs text-muted-foreground">
                    {selected.phone ?? "—"}
                  </span>
                </dd>
              </div>
              <div>
                <dt className="text-xs uppercase text-muted-foreground">Outstanding</dt>
                <dd className="text-display text-xl">
                  {formatMoney(Number(selected.outstanding ?? 0))}
                </dd>
              </div>
              <div>
                <dt className="text-xs uppercase text-muted-foreground">Next due date</dt>
                <dd className="font-bold">{dueLabel(selected.next_due_date).text}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase text-muted-foreground">Open invoices</dt>
                <dd>{selected.open_invoice_count ?? 0}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase text-muted-foreground">Last payment</dt>
                <dd>{selected.last_payment_on ?? "—"}</dd>
              </div>
            </dl>

            <h3 className="mt-5 text-xs font-bold uppercase text-muted-foreground">Invoices</h3>
            {invoices.length === 0 ? (
              <EmptyState message="No invoices for this client yet." />
            ) : (
              <ul className="mt-2 space-y-2">
                {invoices.map((inv) => (
                  <li
                    key={inv.id}
                    className="flex items-center justify-between gap-3 rounded-lg bg-muted/50 px-3 py-2 text-sm"
                  >
                    <span className="font-bold">{inv.invoice_number}</span>
                    <span>{formatMoney(Number(inv.amount), inv.currency)}</span>
                    <span className="text-xs text-muted-foreground">
                      due {inv.due_date ?? "—"}
                    </span>
                    <StatusBadge value={inv.status} />
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          <Panel
            title="Reminder settings"
            description="Automatic overdue reminders run once a day. Set the rhythm for this client."
            action={
              canRecordPayments ? (
                <Button
                  size="sm"
                  variant="outline"
                  disabled={sendNow.isPending}
                  onClick={() => sendNow.mutate()}
                >
                  {sendNow.isPending ? "Sending…" : "Send now"}
                </Button>
              ) : undefined
            }
          >
            {!settings.data ? (
              <EmptyState message="Loading settings…" />
            ) : (
              <div className="space-y-4 text-sm">
                <label className="flex items-start gap-3">
                  <Checkbox
                    checked={settings.data.reminder_emails_enabled !== false}
                    disabled={!canRemind}
                    onCheckedChange={(checked) =>
                      updateSettings.mutate({ reminder_emails_enabled: Boolean(checked) })
                    }
                  />
                  <span>
                    <span className="block font-bold">Automatic overdue reminders</span>
                    <span className="block text-xs text-muted-foreground">
                      Chases this client's overdue invoices without anyone pressing send.
                    </span>
                  </span>
                </label>

                <div className="space-y-1.5">
                  <Label htmlFor="rem-interval">Days between reminders</Label>
                  <Input
                    id="rem-interval"
                    type="number"
                    min={1}
                    max={90}
                    className="w-28"
                    disabled={!canRemind}
                    defaultValue={settings.data.reminder_interval_days ?? 7}
                    onBlur={(e) => {
                      const days = Number(e.target.value);
                      if (Number.isFinite(days) && days >= 1 && days <= 90) {
                        updateSettings.mutate({ reminder_interval_days: Math.round(days) });
                      }
                    }}
                  />
                </div>

                <label className="flex items-start gap-3">
                  <Checkbox
                    checked={settings.data.marketing_opt_in !== false}
                    disabled={!canRemind}
                    onCheckedChange={(checked) =>
                      updateSettings.mutate({ marketing_opt_in: Boolean(checked) })
                    }
                  />
                  <span>
                    <span className="block font-bold">Accepts marketing emails</span>
                    <span className="block text-xs text-muted-foreground">
                      Turn off and this client is left out of every marketing send.
                    </span>
                  </span>
                </label>
              </div>
            )}
          </Panel>

          <Panel title="Payments received">
            {payments.length === 0 ? (
              <EmptyState message="No payments recorded yet." />
            ) : (
              <ul className="space-y-2">
                {payments.map((p) => (
                  <li
                    key={p.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-muted/50 px-3 py-2 text-sm"
                  >
                    <span className="font-bold">{formatMoney(Number(p.amount), p.currency)}</span>
                    <span className="text-xs uppercase text-muted-foreground">
                      {p.method.replace(/_/g, " ")}
                    </span>
                    <span className="text-xs text-muted-foreground">{p.paid_on}</span>
                    <span className="text-xs text-muted-foreground">{p.reference ?? "—"}</span>
                    {canRecordPayments && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => deletePayment.mutate(p.id)}
                        disabled={deletePayment.isPending}
                      >
                        Remove
                      </Button>
                    )}
                  </li>
                ))}
              </ul>
            )}

            {canRecordPayments && (
              <form
                className="mt-5 grid gap-3 sm:grid-cols-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  recordPayment.mutate();
                }}
              >
                <div className="space-y-1.5">
                  <Label htmlFor="pay-amount">Amount received</Label>
                  <Input
                    id="pay-amount"
                    type="number"
                    min={0}
                    step="0.01"
                    value={payment.amount}
                    onChange={(e) => setPayment({ ...payment, amount: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Currency</Label>
                  <Select
                    value={payment.currency}
                    onValueChange={(currency) => setPayment({ ...payment, currency })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {["NGN", "USD", "EUR"].map((c) => (
                        <SelectItem key={c} value={c}>
                          {c}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Method</Label>
                  <Select
                    value={payment.method}
                    onValueChange={(method) => setPayment({ ...payment, method })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {METHODS.map((m) => (
                        <SelectItem key={m.value} value={m.value}>
                          {m.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="pay-date">Date received</Label>
                  <Input
                    id="pay-date"
                    type="date"
                    value={payment.paid_on}
                    onChange={(e) => setPayment({ ...payment, paid_on: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="pay-ref">Reference</Label>
                  <Input
                    id="pay-ref"
                    value={payment.reference}
                    onChange={(e) => setPayment({ ...payment, reference: e.target.value })}
                    placeholder="Bank reference / teller no."
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Against invoice</Label>
                  <Select
                    value={payment.invoice_id}
                    onValueChange={(invoice_id) => setPayment({ ...payment, invoice_id })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="On account" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">On account</SelectItem>
                      {invoices.map((inv) => (
                        <SelectItem key={inv.id} value={inv.id}>
                          {inv.invoice_number}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="sm:col-span-2">
                  <Button type="submit" disabled={recordPayment.isPending}>
                    {recordPayment.isPending ? "Saving…" : "Record payment"}
                  </Button>
                </div>
              </form>
            )}
          </Panel>

          <Panel title="Reminder records" className="xl:col-span-2">
            {reminders.length === 0 ? (
              <EmptyState message="No reminders recorded for this client yet." />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[720px] text-sm">
                  <thead>
                    <tr className="border-b border-border text-left text-xs uppercase text-muted-foreground">
                      <th className="pb-2 pr-3">Subject</th>
                      <th className="pb-2 pr-3">To</th>
                      <th className="pb-2 pr-3">Status</th>
                      <th className="pb-2 pr-3">Scheduled</th>
                      <th className="pb-2 pr-3">Sent</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reminders.map((r) => (
                      <tr key={r.id} className="border-b border-border/60">
                        <td className="py-3 pr-3 font-bold">
                          {r.subject}
                          {r.error && (
                            <span className="block text-xs font-normal text-destructive">
                              {r.error}
                            </span>
                          )}
                        </td>
                        <td className="py-3 pr-3 text-xs">{r.to_email}</td>
                        <td className="py-3 pr-3">
                          <StatusBadge value={r.status} />
                        </td>
                        <td className="py-3 pr-3 text-xs">
                          {r.scheduled_for ? new Date(r.scheduled_for).toLocaleString() : "—"}
                        </td>
                        <td className="py-3 pr-3 text-xs">
                          {r.sent_at ? new Date(r.sent_at).toLocaleString() : "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {canRemind && (
              <form
                className="mt-5 grid gap-3 lg:grid-cols-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  submitReminder.mutate();
                }}
              >
                <div className="space-y-1.5">
                  <Label htmlFor="rem-to">Send to</Label>
                  <Input
                    id="rem-to"
                    type="email"
                    value={reminder.to_email}
                    onChange={(e) => setReminder({ ...reminder, to_email: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="rem-subject">Subject</Label>
                  <Input
                    id="rem-subject"
                    value={reminder.subject}
                    onChange={(e) => setReminder({ ...reminder, subject: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-1.5 lg:col-span-2">
                  <Label htmlFor="rem-body">Message</Label>
                  <Textarea
                    id="rem-body"
                    rows={8}
                    value={reminder.body}
                    onChange={(e) => setReminder({ ...reminder, body: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>About invoice</Label>
                  <Select
                    value={reminder.invoice_id}
                    onValueChange={(invoice_id) => setReminder({ ...reminder, invoice_id })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Whole account" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Whole account</SelectItem>
                      {invoices.map((inv) => (
                        <SelectItem key={inv.id} value={inv.id}>
                          {inv.invoice_number}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="rem-when">Schedule for (optional)</Label>
                  <Input
                    id="rem-when"
                    type="datetime-local"
                    value={reminder.scheduled_for}
                    onChange={(e) => setReminder({ ...reminder, scheduled_for: e.target.value })}
                  />
                </div>
                <div className="lg:col-span-2 flex flex-wrap items-center gap-3">
                  <Button type="submit" disabled={submitReminder.isPending}>
                    {submitReminder.isPending
                      ? "Working…"
                      : reminder.scheduled_for
                        ? "Schedule reminder"
                        : "Send reminder now"}
                  </Button>
                  <p className="text-xs text-muted-foreground">
                    Sent from accounts@kingshippingtradings.com via Zoho.
                  </p>
                </div>
              </form>
            )}
          </Panel>
        </div>
      )}

      {canEditCustomers && (
        <Panel title="Add customer">
          <form
            className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5"
            onSubmit={(e) => {
              e.preventDefault();
              createCustomer.mutate();
            }}
          >
            <div className="space-y-1.5">
              <Label htmlFor="company">Company</Label>
              <Input
                id="company"
                value={form.company_name}
                onChange={(e) => setForm({ ...form, company_name: e.target.value })}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="contact">Contact person</Label>
              <Input
                id="contact"
                value={form.contact_name}
                onChange={(e) => setForm({ ...form, contact_name: e.target.value })}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cemail">Email</Label>
              <Input
                id="cemail"
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="phone">Phone</Label>
              <Input
                id="phone"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="country">Country</Label>
              <Input
                id="country"
                value={form.country}
                onChange={(e) => setForm({ ...form, country: e.target.value })}
              />
            </div>
            <div className="sm:col-span-2 xl:col-span-5">
              <Button type="submit" disabled={createCustomer.isPending}>
                {createCustomer.isPending ? "Saving…" : "Add customer"}
              </Button>
            </div>
          </form>
        </Panel>
      )}
    </div>
  );
}
