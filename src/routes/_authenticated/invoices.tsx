import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Download, FileText, Mail, Plus, Receipt, Trash2, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useRoles, useSession } from "@/hooks/use-session";
import { buildInvoiceDocument, emailInvoiceDocument } from "@/lib/invoices.functions";
import { DashboardTabs, EmptyState, Panel, StatCard, StatusBadge, formatMoney } from "@/components/dashboard/ui";
import { Button } from "@/components/ui/button";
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

const STATUSES = ["draft", "sent", "partially_paid", "paid", "overdue", "cancelled"];
const CURRENCIES = ["NGN", "USD", "EUR"];

type LineDraft = { description: string; quantity: string; unit_price: string };

const emptyLine: LineDraft = { description: "", quantity: "1", unit_price: "" };

export const Route = createFileRoute("/_authenticated/invoices")({
  head: () => ({
    meta: [
      { title: "Invoices & Receipts — King Shipping Trading Workspace" },
      {
        name: "description",
        content: "Raise invoices with charges, mark them paid or partially paid, and send PDF invoices and receipts.",
      },
      { property: "og:title", content: "Invoices & Receipts — King Shipping Trading" },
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
  const { user } = useSession();
  const { has } = useRoles(user?.id);
  const canManage = has("finance");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [tab, setTab] = useState<"ledger" | "new">("ledger");

  const [form, setForm] = useState({
    invoice_number: "",
    customer_id: "",
    shipment_id: "",
    currency: "NGN",
    issued_on: new Date().toISOString().slice(0, 10),
    due_date: "",
    status: "sent",
    notes: "",
  });
  const [lines, setLines] = useState<LineDraft[]>([{ ...emptyLine }]);

  const invoicesQuery = useQuery({
    queryKey: ["invoices"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("invoices")
        .select("*, customers(company_name, contact_name, email), shipments(reference)")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
  const invoices = invoicesQuery.data ?? [];

  const { data: customers = [] } = useQuery({
    queryKey: ["customers-lite"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("customers")
        .select("id, company_name, contact_name, email")
        .order("company_name");
      if (error) throw error;
      return data;
    },
  });

  const { data: shipments = [] } = useQuery({
    queryKey: ["shipments-lite"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("shipments")
        .select("id, reference, origin, destination, customer_id")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const selected = invoices.find((inv) => inv.id === selectedId) ?? null;

  const { data: items = [] } = useQuery({
    queryKey: ["invoice-items", selectedId],
    enabled: Boolean(selectedId),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("invoice_items")
        .select("*")
        .eq("invoice_id", selectedId!)
        .order("position");
      if (error) throw error;
      return data;
    },
  });

  const { data: invoicePayments = [] } = useQuery({
    queryKey: ["invoice-payments", selectedId],
    enabled: Boolean(selectedId),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("payments")
        .select("*")
        .eq("invoice_id", selectedId!)
        .order("paid_on", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const paidOnInvoice = invoicePayments.reduce((sum, row) => sum + Number(row.amount), 0);
  const draftTotal = lines.reduce(
    (sum, line) => sum + Number(line.quantity || 0) * Number(line.unit_price || 0),
    0,
  );

  const shipmentOptions = useMemo(
    () => (form.customer_id ? shipments.filter((s) => !s.customer_id || s.customer_id === form.customer_id) : shipments),
    [shipments, form.customer_id],
  );

  const createInvoice = useMutation({
    mutationFn: async () => {
      const clean = lines
        .map((line) => ({
          description: line.description.trim(),
          quantity: Number(line.quantity || 0),
          unit_price: Number(line.unit_price || 0),
        }))
        .filter((line) => line.description && line.quantity > 0);
      if (clean.length === 0) throw new Error("Add at least one service or charge with a quantity.");

      const { data: invoice, error } = await supabase
        .from("invoices")
        .insert({
          invoice_number: form.invoice_number.trim().toUpperCase(),
          customer_id: form.customer_id || null,
          shipment_id: form.shipment_id || null,
          amount: 0,
          currency: form.currency,
          issued_on: form.issued_on || new Date().toISOString().slice(0, 10),
          due_date: form.due_date || null,
          status: form.status,
          notes: form.notes.trim() || null,
        })
        .select("id")
        .single();
      if (error) throw error;

      const { error: itemsError } = await supabase.from("invoice_items").insert(
        clean.map((line, index) => ({ ...line, invoice_id: invoice.id, position: index })),
      );
      if (itemsError) throw itemsError;
      return invoice.id;
    },
    onSuccess: (id) => {
      toast.success("Invoice created");
      setForm({
        invoice_number: "",
        customer_id: "",
        shipment_id: "",
        currency: "NGN",
        issued_on: new Date().toISOString().slice(0, 10),
        due_date: "",
        status: "sent",
        notes: "",
      });
      setLines([{ ...emptyLine }]);
      setSelectedId(id);
      setTab("ledger");
      void queryClient.invalidateQueries({ queryKey: ["invoices"] });
      void queryClient.invalidateQueries({ queryKey: ["customer-accounts"] });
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
      void queryClient.invalidateQueries({ queryKey: ["customer-accounts"] });
      void queryClient.invalidateQueries({ queryKey: ["overview"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const addItem = useMutation({
    mutationFn: async (input: LineDraft) => {
      const { error } = await supabase.from("invoice_items").insert({
        invoice_id: selectedId!,
        description: input.description.trim(),
        quantity: Number(input.quantity || 0),
        unit_price: Number(input.unit_price || 0),
        position: items.length,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Charge added");
      setNewItem({ ...emptyLine });
      void queryClient.invalidateQueries({ queryKey: ["invoice-items", selectedId] });
      void queryClient.invalidateQueries({ queryKey: ["invoices"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const removeItem = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("invoice_items").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["invoice-items", selectedId] });
      void queryClient.invalidateQueries({ queryKey: ["invoices"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const [newItem, setNewItem] = useState<LineDraft>({ ...emptyLine });

  const buildPdf = useServerFn(buildInvoiceDocument);
  const emailPdf = useServerFn(emailInvoiceDocument);

  const download = useMutation({
    mutationFn: async (kind: "invoice" | "receipt") =>
      await buildPdf({ data: { invoice_id: selectedId!, kind } }),
    onSuccess: (doc) => {
      const bytes = Uint8Array.from(atob(doc.base64), (char) => char.charCodeAt(0));
      const url = URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }));
      const link = document.createElement("a");
      link.href = url;
      link.download = doc.filename;
      link.click();
      URL.revokeObjectURL(url);
      toast.success(`${doc.filename} downloaded`);
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const [emailForm, setEmailForm] = useState({ to_email: "", subject: "", kind: "invoice" });

  const sendEmail = useMutation({
    mutationFn: async () =>
      await emailPdf({
        data: {
          invoice_id: selectedId!,
          kind: emailForm.kind as "invoice" | "receipt",
          to_email: emailForm.to_email.trim(),
          to_name: selected?.customers?.contact_name ?? null,
          subject: emailForm.subject.trim(),
        },
      }),
    onSuccess: (result) => {
      if (result.status === "sent") toast.success(result.message);
      else if (result.status === "pending") toast.info(result.message);
      else toast.error(result.message);
      void queryClient.invalidateQueries({ queryKey: ["customer-accounts"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const openInvoice = (id: string) => {
    setSelectedId(id);
    const invoice = invoices.find((inv) => inv.id === id);
    setEmailForm({
      to_email: invoice?.customers?.email ?? "",
      subject: `${invoice?.invoice_number ?? "Invoice"} from King Shipping Trading`,
      kind: invoice?.status === "paid" ? "receipt" : "invoice",
    });
    setNewItem({ ...emptyLine });
  };

  const total = (predicate?: (row: (typeof invoices)[number]) => boolean) =>
    invoices.filter((row) => (predicate ? predicate(row) : true)).reduce((sum, row) => sum + Number(row.amount), 0);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-display text-2xl sm:text-3xl">INVOICES &amp; RECEIPTS</h1>
        <p className="text-sm text-muted-foreground">
          Raise invoices with itemised charges, track paid, part-paid and unpaid, and send PDF invoices and receipts.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Invoices" value={String(invoices.length)} icon={<FileText className="size-4" />} />
        <StatCard
          label="Billed"
          value={formatMoney(total((r) => r.status !== "cancelled"))}
          icon={<Receipt className="size-4" />}
        />
        <StatCard label="Settled" value={formatMoney(total((r) => r.status === "paid"))} tone="positive" />
        <StatCard
          label="Overdue"
          value={formatMoney(
            total(
              (r) =>
                ["sent", "overdue", "partially_paid"].includes(r.status) &&
                Boolean(r.due_date) &&
                new Date(r.due_date!) < new Date(),
            ),
          )}
          tone="negative"
        />
      </div>

      {canManage && (
        <DashboardTabs
          value={tab}
          onChange={setTab}
          tabs={[
            { id: "ledger" as const, label: "Ledger", hint: "All invoices, charges & receipts" },
            { id: "new" as const, label: "New invoice", hint: "Client, charges & due date" },
          ]}
        />
      )}

      {tab === "ledger" && (
      <Panel title="Ledger" description="Select an invoice to open its charges, payments and documents.">
        {invoicesQuery.isLoading ? (
          <EmptyState message="Loading invoices…" />
        ) : invoices.length === 0 ? (
          <EmptyState message="No invoices yet." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[880px] text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs uppercase text-muted-foreground">
                  <th className="pb-2 pr-3">Invoice</th>
                  <th className="pb-2 pr-3">Client</th>
                  <th className="pb-2 pr-3">Shipment</th>
                  <th className="pb-2 pr-3">Amount</th>
                  <th className="pb-2 pr-3">Due</th>
                  <th className="pb-2 pr-3">Status</th>
                  <th className="pb-2" />
                </tr>
              </thead>
              <tbody>
                {invoices.map((inv) => (
                  <tr
                    key={inv.id}
                    className={`border-b border-border/60 ${selectedId === inv.id ? "bg-muted/60" : ""}`}
                  >
                    <td className="py-3 pr-3 font-bold">{inv.invoice_number}</td>
                    <td className="py-3 pr-3">{inv.customers?.company_name ?? "—"}</td>
                    <td className="py-3 pr-3 text-muted-foreground">{inv.shipments?.reference ?? "—"}</td>
                    <td className="py-3 pr-3 font-bold">{formatMoney(Number(inv.amount), inv.currency)}</td>
                    <td className="py-3 pr-3">{inv.due_date ?? "—"}</td>
                    <td className="py-3 pr-3">
                      {canManage ? (
                        <Select
                          value={inv.status}
                          onValueChange={(status) => setStatus.mutate({ id: inv.id, status })}
                        >
                          <SelectTrigger className="h-8 w-36">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {STATUSES.map((status) => (
                              <SelectItem key={status} value={status}>
                                {status.replace(/_/g, " ")}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      ) : (
                        <StatusBadge value={inv.status} />
                      )}
                    </td>
                    <td className="py-3">
                      <Button variant="outline" size="sm" onClick={() => openInvoice(inv.id)}>
                        Open
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
      )}

      {tab === "ledger" && selected && (
        <Panel
          title={`${selected.invoice_number} · ${selected.customers?.company_name ?? "No client"}`}
          description={`${selected.status.replace(/_/g, " ")} · issued ${selected.issued_on ?? "—"} · due ${selected.due_date ?? "—"}`}
          action={
            <Button variant="ghost" size="sm" onClick={() => setSelectedId(null)}>
              <X className="size-4" /> Close
            </Button>
          }
        >
          <div className="grid gap-5 lg:grid-cols-2">
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase text-muted-foreground">Services &amp; charges</h3>
              {items.length === 0 ? (
                <EmptyState message="No charges on this invoice yet." />
              ) : (
                <table className="w-full text-sm">
                  <tbody>
                    {items.map((item) => (
                      <tr key={item.id} className="border-b border-border/60">
                        <td className="py-2 pr-2">{item.description}</td>
                        <td className="py-2 pr-2 text-muted-foreground">
                          {Number(item.quantity)} × {formatMoney(Number(item.unit_price), selected.currency)}
                        </td>
                        <td className="py-2 pr-2 text-right font-bold">
                          {formatMoney(Number(item.amount), selected.currency)}
                        </td>
                        <td className="py-2 text-right">
                          {canManage && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => removeItem.mutate(item.id)}
                              aria-label="Remove charge"
                            >
                              <Trash2 className="size-4" />
                            </Button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              <div className="rounded-lg bg-muted/60 p-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total</span>
                  <span className="font-bold">{formatMoney(Number(selected.amount), selected.currency)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Paid</span>
                  <span className="font-bold">{formatMoney(paidOnInvoice, selected.currency)}</span>
                </div>
                <div className="mt-1 flex justify-between border-t border-border pt-1">
                  <span className="text-muted-foreground">Amount due</span>
                  <span className="font-bold">
                    {formatMoney(Math.max(Number(selected.amount) - paidOnInvoice, 0), selected.currency)}
                  </span>
                </div>
              </div>

              {canManage && (
                <form
                  className="grid gap-2 sm:grid-cols-[1fr_70px_110px_auto]"
                  onSubmit={(e) => {
                    e.preventDefault();
                    addItem.mutate(newItem);
                  }}
                >
                  <Input
                    placeholder="Service or charge"
                    value={newItem.description}
                    onChange={(e) => setNewItem({ ...newItem, description: e.target.value })}
                    required
                  />
                  <Input
                    type="number"
                    min={0}
                    step="0.01"
                    placeholder="Qty"
                    value={newItem.quantity}
                    onChange={(e) => setNewItem({ ...newItem, quantity: e.target.value })}
                    required
                  />
                  <Input
                    type="number"
                    min={0}
                    step="0.01"
                    placeholder="Unit price"
                    value={newItem.unit_price}
                    onChange={(e) => setNewItem({ ...newItem, unit_price: e.target.value })}
                    required
                  />
                  <Button type="submit" size="sm" disabled={addItem.isPending}>
                    <Plus className="size-4" /> Add
                  </Button>
                </form>
              )}

              <h3 className="pt-2 text-xs font-bold uppercase text-muted-foreground">Payments on this invoice</h3>
              {invoicePayments.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  None yet — record payments on the Customers &amp; balances page.
                </p>
              ) : (
                <ul className="space-y-1 text-sm">
                  {invoicePayments.map((payment) => (
                    <li key={payment.id} className="flex justify-between border-b border-border/60 pb-1">
                      <span className="text-muted-foreground">
                        {payment.paid_on} · {payment.method.replace(/_/g, " ")} · {payment.reference ?? "no ref"}
                      </span>
                      <span className="font-bold">{formatMoney(Number(payment.amount), payment.currency)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase text-muted-foreground">Documents</h3>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => download.mutate("invoice")}
                  disabled={download.isPending}
                >
                  <Download className="size-4" /> Invoice PDF
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => download.mutate("receipt")}
                  disabled={download.isPending}
                >
                  <Download className="size-4" /> Receipt PDF
                </Button>
              </div>

              <form
                className="space-y-3 rounded-lg border border-border p-3"
                onSubmit={(e) => {
                  e.preventDefault();
                  sendEmail.mutate();
                }}
              >
                <div className="space-y-1.5">
                  <Label>Send as</Label>
                  <Select value={emailForm.kind} onValueChange={(kind) => setEmailForm({ ...emailForm, kind })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="invoice">Invoice</SelectItem>
                      <SelectItem value="receipt">Receipt</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="to">Send to</Label>
                  <Input
                    id="to"
                    type="email"
                    value={emailForm.to_email}
                    onChange={(e) => setEmailForm({ ...emailForm, to_email: e.target.value })}
                    placeholder="client@company.com"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="subject">Subject</Label>
                  <Input
                    id="subject"
                    value={emailForm.subject}
                    onChange={(e) => setEmailForm({ ...emailForm, subject: e.target.value })}
                    required
                  />
                </div>
                <Button type="submit" disabled={sendEmail.isPending}>
                  <Mail className="size-4" /> {sendEmail.isPending ? "Sending…" : "Email PDF to client"}
                </Button>
                <p className="text-xs text-muted-foreground">
                  Sent from accounts@kingshippingtradings.com and logged against the client's record.
                </p>
              </form>

              {selected.notes && (
                <div>
                  <h3 className="text-xs font-bold uppercase text-muted-foreground">Notes</h3>
                  <p className="whitespace-pre-line text-sm">{selected.notes}</p>
                </div>
              )}
            </div>
          </div>
        </Panel>
      )}

      {tab === "new" && canManage && (
        <Panel title="New invoice" description="Add the client, shipment, charges and due date.">
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              createInvoice.mutate();
            }}
          >
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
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
                  onValueChange={(customer_id) => setForm({ ...form, customer_id, shipment_id: "" })}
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
                <Label>Shipment (optional)</Label>
                <Select
                  value={form.shipment_id}
                  onValueChange={(shipment_id) => setForm({ ...form, shipment_id })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Link a shipment" />
                  </SelectTrigger>
                  <SelectContent>
                    {shipmentOptions.map((s) => (
                      <SelectItem key={s.id} value={s.id}>
                        {s.reference} · {s.origin} → {s.destination}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Currency</Label>
                <Select value={form.currency} onValueChange={(currency) => setForm({ ...form, currency })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CURRENCIES.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="issued">Issue date</Label>
                <Input
                  id="issued"
                  type="date"
                  value={form.issued_on}
                  onChange={(e) => setForm({ ...form, issued_on: e.target.value })}
                />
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
            </div>

            <div className="space-y-2">
              <Label>Services &amp; charges</Label>
              {lines.map((line, index) => (
                <div key={index} className="grid gap-2 sm:grid-cols-[1fr_80px_130px_auto]">
                  <Input
                    placeholder="e.g. Ocean freight, Lagos → Rotterdam"
                    value={line.description}
                    onChange={(e) =>
                      setLines(lines.map((l, i) => (i === index ? { ...l, description: e.target.value } : l)))
                    }
                  />
                  <Input
                    type="number"
                    min={0}
                    step="0.01"
                    placeholder="Qty"
                    value={line.quantity}
                    onChange={(e) =>
                      setLines(lines.map((l, i) => (i === index ? { ...l, quantity: e.target.value } : l)))
                    }
                  />
                  <Input
                    type="number"
                    min={0}
                    step="0.01"
                    placeholder="Unit price"
                    value={line.unit_price}
                    onChange={(e) =>
                      setLines(lines.map((l, i) => (i === index ? { ...l, unit_price: e.target.value } : l)))
                    }
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setLines(lines.length === 1 ? [{ ...emptyLine }] : lines.filter((_, i) => i !== index))}
                    aria-label="Remove line"
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              ))}
              <div className="flex flex-wrap items-center gap-3">
                <Button type="button" variant="outline" size="sm" onClick={() => setLines([...lines, { ...emptyLine }])}>
                  <Plus className="size-4" /> Add charge
                </Button>
                <span className="text-sm text-muted-foreground">
                  Invoice total: <strong className="text-foreground">{formatMoney(draftTotal, form.currency)}</strong>
                </span>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Status</Label>
                <Select value={form.status} onValueChange={(status) => setForm({ ...form, status })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {["draft", "sent"].map((status) => (
                      <SelectItem key={status} value={status}>
                        {status}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="notes">Notes on the invoice</Label>
                <Textarea
                  id="notes"
                  rows={2}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Payment terms, bank details reference, etc."
                />
              </div>
            </div>

            <Button type="submit" disabled={createInvoice.isPending}>
              {createInvoice.isPending ? "Saving…" : "Create invoice"}
            </Button>
          </form>
        </Panel>
      )}
    </div>
  );
}
