import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { EmptyState, Panel, StatCard, StatusBadge, formatMoney } from "@/components/dashboard/ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const STATUSES = ["draft", "sent", "paid", "overdue", "cancelled"];

export const Route = createFileRoute("/_authenticated/invoices")({
  head: () => ({
    meta: [
      { title: "Invoices & Payments — King Shipping Trading Workspace" },
      {
        name: "description",
        content: "Raise invoices, record payments and receipts, and track overdue amounts.",
      },
      { property: "og:title", content: "Invoices & Payments — King Shipping Trading" },
      { property: "og:description", content: "Finance module for invoices, receipts and balances." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: InvoicesPage,
});

function InvoicesPage() {
  const queryClient = useQueryClient();
  const [form, setForm] = useState({
    invoice_number: "",
    customer_id: "",
    amount: "",
    currency: "NGN",
    due_date: "",
  });

  const { data: invoices = [], isLoading } = useQuery({
    queryKey: ["invoices"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("invoices")
        .select("*, customers(company_name)")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const { data: customers = [] } = useQuery({
    queryKey: ["customers-lite"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("customers")
        .select("id, company_name")
        .order("company_name");
      if (error) throw error;
      return data;
    },
  });

  const createInvoice = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("invoices").insert({
        invoice_number: form.invoice_number.trim().toUpperCase(),
        customer_id: form.customer_id || null,
        amount: Number(form.amount || 0),
        currency: form.currency,
        due_date: form.due_date || null,
        status: "sent",
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Invoice created");
      setForm({ invoice_number: "", customer_id: "", amount: "", currency: "NGN", due_date: "" });
      void queryClient.invalidateQueries({ queryKey: ["invoices"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const setStatus = useMutation({
    mutationFn: async (input: { id: string; status: string }) => {
      const { error } = await supabase
        .from("invoices")
        .update({
          status: input.status,
          paid_at: input.status === "paid" ? new Date().toISOString() : null,
        })
        .eq("id", input.id);
      if (error) throw error;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["invoices"] });
      void queryClient.invalidateQueries({ queryKey: ["overview"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const total = (status?: string) =>
    invoices
      .filter((inv) => (status ? inv.status === status : true))
      .reduce((sum, inv) => sum + Number(inv.amount), 0);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-display text-2xl sm:text-3xl">INVOICES &amp; PAYMENTS</h1>
        <p className="text-sm text-muted-foreground">
          Raise invoices, mark payments received and keep receipts in one ledger.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Invoices" value={String(invoices.length)} />
        <StatCard label="Billed" value={formatMoney(total())} />
        <StatCard label="Collected" value={formatMoney(total("paid"))} />
        <StatCard label="Overdue" value={formatMoney(total("overdue"))} tone="negative" />
      </div>

      <Panel title="Ledger">
        {isLoading ? (
          <EmptyState message="Loading invoices…" />
        ) : invoices.length === 0 ? (
          <EmptyState message="No invoices yet." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs uppercase text-muted-foreground">
                  <th className="pb-2 pr-3">Invoice</th>
                  <th className="pb-2 pr-3">Client</th>
                  <th className="pb-2 pr-3">Amount</th>
                  <th className="pb-2 pr-3">Due</th>
                  <th className="pb-2 pr-3">Paid</th>
                  <th className="pb-2 pr-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {invoices.map((inv) => (
                  <tr key={inv.id} className="border-b border-border/60">
                    <td className="py-3 pr-3 font-bold">{inv.invoice_number}</td>
                    <td className="py-3 pr-3">{inv.customers?.company_name ?? "—"}</td>
                    <td className="py-3 pr-3 font-bold">
                      {formatMoney(Number(inv.amount), inv.currency)}
                    </td>
                    <td className="py-3 pr-3">{inv.due_date ?? "—"}</td>
                    <td className="py-3 pr-3">
                      {inv.paid_at ? new Date(inv.paid_at).toLocaleDateString() : "—"}
                    </td>
                    <td className="py-3 pr-3">
                      <Select
                        value={inv.status}
                        onValueChange={(status) => setStatus.mutate({ id: inv.id, status })}
                      >
                        <SelectTrigger className="h-8 w-32">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {STATUSES.map((status) => (
                            <SelectItem key={status} value={status}>
                              {status}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <div className="mt-1">
                        <StatusBadge value={inv.status} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      <Panel title="New invoice">
        <form
          className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5"
          onSubmit={(e) => {
            e.preventDefault();
            createInvoice.mutate();
          }}
        >
          <div className="space-y-1.5">
            <Label htmlFor="number">Invoice number</Label>
            <Input
              id="number"
              value={form.invoice_number}
              onChange={(e) => setForm({ ...form, invoice_number: e.target.value })}
              placeholder="INV-2052"
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label>Client</Label>
            <Select
              value={form.customer_id}
              onValueChange={(customer_id) => setForm({ ...form, customer_id })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select client" />
              </SelectTrigger>
              <SelectContent>
                {customers.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.company_name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="amount">Amount</Label>
            <Input
              id="amount"
              type="number"
              min={0}
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label>Currency</Label>
            <Select
              value={form.currency}
              onValueChange={(currency) => setForm({ ...form, currency })}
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
            <Label htmlFor="due">Due date</Label>
            <Input
              id="due"
              type="date"
              value={form.due_date}
              onChange={(e) => setForm({ ...form, due_date: e.target.value })}
            />
          </div>
          <div className="sm:col-span-2 xl:col-span-5">
            <Button type="submit" disabled={createInvoice.isPending}>
              {createInvoice.isPending ? "Saving…" : "Create invoice"}
            </Button>
          </div>
        </form>
      </Panel>
    </div>
  );
}
