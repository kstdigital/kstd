import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { EmptyState, Panel, StatCard } from "@/components/dashboard/ui";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useRoles, useSession } from "@/hooks/use-session";
import {
  deleteDemoRecords,
  importClientsAndInvoices,
  type ImportOutcome,
  type ImportRow,
} from "@/lib/data-import.functions";

const COLUMNS = [
  "company_name",
  "contact_name",
  "email",
  "phone",
  "country",
  "invoice_number",
  "amount",
  "currency",
  "issued_on",
  "due_date",
  "status",
] as const;

const TEMPLATE = `company_name,contact_name,email,phone,country,invoice_number,amount,currency,issued_on,due_date,status
Meridian Freight Ltd,Amina Bello,amina@meridian.com,+2348012345678,Nigeria,INV-3001,1850000,NGN,2026-09-01,2026-09-30,sent`;

export const Route = createFileRoute("/_authenticated/import")({
  head: () => ({
    meta: [
      { title: "Import Clients & Invoices — King Shipping Trading Workspace" },
      {
        name: "description",
        content:
          "Bring real client records and outstanding invoices into the King Shipping workspace in one go.",
      },
      { property: "og:title", content: "Import Clients & Invoices — King Shipping Trading" },
      { property: "og:description", content: "Bulk-load client and invoice records." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ImportPage,
});

function splitLine(line: string) {
  const cells: string[] = [];
  let current = "";
  let quoted = false;
  for (const char of line) {
    if (char === '"') {
      quoted = !quoted;
    } else if ((char === "," || char === "\t") && !quoted) {
      cells.push(current);
      current = "";
    } else {
      current += char;
    }
  }
  cells.push(current);
  return cells.map((cell) => cell.trim());
}

function parseRows(text: string): { rows: ImportRow[]; problems: string[] } {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  if (lines.length === 0) return { rows: [], problems: [] };

  const first = splitLine(lines[0]!).map((cell) => cell.toLowerCase().replace(/\s+/g, "_"));
  const hasHeader = first.includes("company_name");
  const header = hasHeader ? first : [...COLUMNS];
  const body = hasHeader ? lines.slice(1) : lines;

  const rows: ImportRow[] = [];
  const problems: string[] = [];

  body.forEach((line, index) => {
    const cells = splitLine(line);
    const record: Record<string, string> = {};
    header.forEach((key, position) => {
      if ((COLUMNS as readonly string[]).includes(key)) record[key] = cells[position] ?? "";
    });
    if (!record["company_name"]) {
      problems.push(`Line ${index + (hasHeader ? 2 : 1)}: no company name`);
      return;
    }
    rows.push({
      company_name: record["company_name"] ?? "",
      contact_name: record["contact_name"] ?? "",
      email: record["email"] ?? "",
      phone: record["phone"] ?? "",
      country: record["country"] ?? "",
      invoice_number: record["invoice_number"] ?? "",
      amount: record["amount"] ?? "",
      currency: record["currency"] ?? "",
      issued_on: record["issued_on"] ?? "",
      due_date: record["due_date"] ?? "",
      status: record["status"] ?? "",
    });
  });

  return { rows, problems };
}

function ImportPage() {
  const queryClient = useQueryClient();
  const { user } = useSession();
  const { has } = useRoles(user?.id);
  const canImport = has("finance");
  const runImport = useServerFn(importClientsAndInvoices);
  const runCleanup = useServerFn(deleteDemoRecords);

  const [text, setText] = useState("");
  const [result, setResult] = useState<ImportOutcome | null>(null);

  const parsed = useMemo(() => parseRows(text), [text]);

  const refresh = () => {
    void queryClient.invalidateQueries();
  };

  const importAll = useMutation({
    mutationFn: async () => runImport({ data: { rows: parsed.rows } }),
    onSuccess: (outcome) => {
      setResult(outcome);
      toast.success(outcome.message);
      refresh();
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const clearDemo = useMutation({
    mutationFn: async () => runCleanup({}),
    onSuccess: (outcome) => {
      toast.success(outcome.message);
      refresh();
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    setText(await file.text());
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-display text-2xl sm:text-3xl">IMPORT CLIENTS &amp; INVOICES</h1>
        <p className="text-sm text-muted-foreground">
          Paste your client list or upload a spreadsheet saved as CSV. Clients already on file are
          updated, invoices already on file are left alone.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard label="Rows detected" value={String(parsed.rows.length)} />
        <StatCard
          label="With an invoice"
          value={String(parsed.rows.filter((r) => r.invoice_number).length)}
        />
        <StatCard
          label="Lines skipped"
          value={String(parsed.problems.length)}
          tone={parsed.problems.length > 0 ? "negative" : "default"}
        />
      </div>

      <Panel
        title="Your list"
        description="Columns: company name, contact name, email, phone, country, invoice number, amount, currency, issue date, due date, status."
        action={
          <Button variant="outline" size="sm" onClick={() => setText(TEMPLATE)}>
            Load example
          </Button>
        }
      >
        <div className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor="file">Upload a CSV file</Label>
            <input
              id="file"
              type="file"
              accept=".csv,.txt,text/csv"
              disabled={!canImport}
              className="block w-full cursor-pointer border border-border bg-card p-2 text-sm"
              onChange={(e) => void onFile(e.target.files?.[0])}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="rows">Or paste the rows</Label>
            <Textarea
              id="rows"
              rows={10}
              value={text}
              disabled={!canImport}
              placeholder={TEMPLATE}
              onChange={(e) => setText(e.target.value)}
              className="font-mono text-xs"
            />
          </div>
          {parsed.problems.length > 0 && (
            <ul className="space-y-1 text-xs text-destructive">
              {parsed.problems.slice(0, 8).map((problem) => (
                <li key={problem}>{problem}</li>
              ))}
            </ul>
          )}
          <div className="flex flex-wrap gap-2">
            <Button
              disabled={!canImport || parsed.rows.length === 0 || importAll.isPending}
              onClick={() => importAll.mutate()}
            >
              {importAll.isPending
                ? "Importing…"
                : `Import ${parsed.rows.length} row${parsed.rows.length === 1 ? "" : "s"}`}
            </Button>
            <Button variant="outline" disabled={!text} onClick={() => setText("")}>
              Clear
            </Button>
          </div>
          {!canImport && (
            <p className="text-xs text-muted-foreground">
              Only Finance and Super Admin can import client and invoice records.
            </p>
          )}
        </div>
      </Panel>

      {parsed.rows.length > 0 && (
        <Panel title="Preview" description="Check a few rows before importing.">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs uppercase text-muted-foreground">
                  <th className="pb-2 pr-3">Client</th>
                  <th className="pb-2 pr-3">Contact</th>
                  <th className="pb-2 pr-3">Email</th>
                  <th className="pb-2 pr-3">Invoice</th>
                  <th className="pb-2 pr-3">Amount</th>
                  <th className="pb-2">Due</th>
                </tr>
              </thead>
              <tbody>
                {parsed.rows.slice(0, 25).map((row, index) => (
                  <tr key={`${row.company_name}-${index}`} className="border-b border-border/60">
                    <td className="py-2 pr-3 font-semibold">{row.company_name}</td>
                    <td className="py-2 pr-3">{row.contact_name || "—"}</td>
                    <td className="py-2 pr-3">{row.email || "—"}</td>
                    <td className="py-2 pr-3">{row.invoice_number || "—"}</td>
                    <td className="py-2 pr-3">
                      {row.amount ? `${row.currency || "NGN"} ${row.amount}` : "—"}
                    </td>
                    <td className="py-2">{row.due_date || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {parsed.rows.length > 25 && (
            <p className="mt-2 text-xs text-muted-foreground">
              Showing the first 25 of {parsed.rows.length} rows.
            </p>
          )}
        </Panel>
      )}

      {result && (
        <Panel title="Last import">
          <ul className="space-y-1 text-sm">
            <li>{result.clientsCreated} new clients added</li>
            <li>{result.clientsUpdated} existing clients updated</li>
            <li>{result.invoicesCreated} invoices added</li>
          </ul>
          {result.skipped.length > 0 ? (
            <div className="mt-3">
              <p className="text-xs font-bold uppercase text-muted-foreground">Skipped</p>
              <ul className="mt-1 space-y-1 text-xs text-muted-foreground">
                {result.skipped.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ) : (
            <EmptyState message="Nothing was skipped." />
          )}
        </Panel>
      )}

      <Panel
        title="Remove the demo records"
        description="Deletes the sample clients that came with the build, along with their invoices, payments and reminder history, so nothing fake is ever emailed."
      >
        <Button
          variant="destructive"
          disabled={!canImport || clearDemo.isPending}
          onClick={() => clearDemo.mutate()}
        >
          {clearDemo.isPending ? "Removing…" : "Delete demo clients"}
        </Button>
      </Panel>
    </div>
  );
}
