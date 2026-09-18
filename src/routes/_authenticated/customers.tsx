import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { EmptyState, Panel, StatCard, StatusBadge, formatMoney } from "@/components/dashboard/ui";
import { useRoles, useSession } from "@/hooks/use-session";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/_authenticated/customers")({
  head: () => ({
    meta: [
      { title: "Customers & Balances — King Shipping Trading Workspace" },
      {
        name: "description",
        content: "Customer accounts, contacts, account status and outstanding balances.",
      },
      { property: "og:title", content: "Customers & Balances — King Shipping Trading" },
      { property: "og:description", content: "Manage client accounts and balances." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: CustomersPage,
});

function CustomersPage() {
  const queryClient = useQueryClient();
  const { user } = useSession();
  const { has } = useRoles(user?.id);
  const canEdit = has("operations", "customer_service");
  const [search, setSearch] = useState("");
  const [form, setForm] = useState({
    company_name: "",
    contact_name: "",
    email: "",
    phone: "",
    country: "",
  });

  const { data: customers = [], isLoading } = useQuery({
    queryKey: ["customers"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("customers")
        .select("*")
        .order("company_name");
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
      void queryClient.invalidateQueries({ queryKey: ["customers"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const updateCustomer = useMutation({
    mutationFn: async (input: { id: string; balance?: number; account_status?: string }) => {
      const { id, ...patch } = input;
      const { error } = await supabase.from("customers").update(patch).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["customers"] });
      void queryClient.invalidateQueries({ queryKey: ["overview"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const filtered = customers.filter((c) =>
    `${c.company_name} ${c.contact_name} ${c.email ?? ""} ${c.country ?? ""}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );
  const totalBalance = customers.reduce((sum, c) => sum + Number(c.balance), 0);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-display text-2xl sm:text-3xl">CUSTOMERS &amp; BALANCES</h1>
        <p className="text-sm text-muted-foreground">
          Accounts, contacts and how much each client currently owes.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard label="Customers" value={String(customers.length)} />
        <StatCard
          label="Active accounts"
          value={String(customers.filter((c) => c.account_status === "active").length)}
        />
        <StatCard label="Total balance" value={formatMoney(totalBalance)} />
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
            <table className="w-full min-w-[760px] text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs uppercase text-muted-foreground">
                  <th className="pb-2 pr-3">Company</th>
                  <th className="pb-2 pr-3">Contact</th>
                  <th className="pb-2 pr-3">Country</th>
                  <th className="pb-2 pr-3">Status</th>
                  <th className="pb-2 pr-3">Balance</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((c) => (
                  <tr key={c.id} className="border-b border-border/60">
                    <td className="py-3 pr-3 font-bold">{c.company_name}</td>
                    <td className="py-3 pr-3">
                      {c.contact_name}
                      <span className="block text-xs text-muted-foreground">{c.email ?? "—"}</span>
                    </td>
                    <td className="py-3 pr-3">{c.country ?? "—"}</td>
                    <td className="py-3 pr-3">
                      <StatusBadge value={c.account_status} />
                    </td>
                    <td className="py-3 pr-3">
                      {canEdit ? (
                        <Input
                          type="number"
                          defaultValue={Number(c.balance)}
                          className="h-8 w-32"
                          onBlur={(e) => {
                            const balance = Number(e.target.value);
                            if (balance !== Number(c.balance)) {
                              updateCustomer.mutate({ id: c.id, balance });
                            }
                          }}
                        />
                      ) : (
                        <span className="font-bold">{formatMoney(Number(c.balance))}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      {canEdit && (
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
