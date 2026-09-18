import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { EmptyState, Panel, StatCard, StatusBadge } from "@/components/dashboard/ui";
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

const STATUSES = ["open", "in_progress", "waiting_customer", "closed"];
const PRIORITIES = ["low", "normal", "high", "urgent"];

export const Route = createFileRoute("/_authenticated/support")({
  head: () => ({
    meta: [
      { title: "Support, Requests & Quotes — King Shipping Trading Workspace" },
      {
        name: "description",
        content:
          "Service request engine for customer support tickets, quotation requests and escalations.",
      },
      { property: "og:title", content: "Support & Quotes — King Shipping Trading" },
      { property: "og:description", content: "Handle customer requests, quotes and escalations." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: SupportPage,
});

function SupportPage() {
  const queryClient = useQueryClient();
  const [openId, setOpenId] = useState<string | null>(null);
  const [serviceFilter, setServiceFilter] = useState("all");
  const [form, setForm] = useState({
    customer_id: "",
    subject: "",
    description: "",
    priority: "normal",
  });

  const { data: requests = [], isLoading } = useQuery({
    queryKey: ["service-requests"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("service_requests")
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

  const createRequest = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("service_requests").insert({
        request_number: form.request_number.trim().toUpperCase(),
        customer_id: form.customer_id || null,
        subject: form.subject.trim(),
        description: form.description.trim() || null,
        priority: form.priority,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Request logged");
      setForm({
        request_number: "",
        customer_id: "",
        subject: "",
        description: "",
        priority: "normal",
      });
      void queryClient.invalidateQueries({ queryKey: ["service-requests"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const patchRequest = useMutation({
    mutationFn: async (input: { id: string; status?: string; priority?: string }) => {
      const { id, ...patch } = input;
      const { error } = await supabase.from("service_requests").update(patch).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["service-requests"] });
      void queryClient.invalidateQueries({ queryKey: ["overview"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-display text-2xl sm:text-3xl">SUPPORT, REQUESTS &amp; QUOTES</h1>
        <p className="text-sm text-muted-foreground">
          Every customer request — including the ones King Assist escalates from the website chat.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="All requests" value={String(requests.length)} />
        <StatCard
          label="Open"
          value={String(requests.filter((r) => r.status === "open").length)}
        />
        <StatCard
          label="In progress"
          value={String(requests.filter((r) => r.status === "in_progress").length)}
        />
        <StatCard
          label="High / urgent"
          value={String(
            requests.filter((r) => r.priority === "high" || r.priority === "urgent").length,
          )}
          tone="negative"
        />
      </div>

      <Panel title="Request queue">
        {isLoading ? (
          <EmptyState message="Loading requests…" />
        ) : requests.length === 0 ? (
          <EmptyState message="No service requests yet." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs uppercase text-muted-foreground">
                  <th className="pb-2 pr-3">Request</th>
                  <th className="pb-2 pr-3">Client</th>
                  <th className="pb-2 pr-3">Subject</th>
                  <th className="pb-2 pr-3">Priority</th>
                  <th className="pb-2 pr-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {requests.map((r) => (
                  <tr key={r.id} className="border-b border-border/60 align-top">
                    <td className="py-3 pr-3 font-bold">{r.request_number}</td>
                    <td className="py-3 pr-3">{r.customers?.company_name ?? "—"}</td>
                    <td className="py-3 pr-3">
                      {r.subject}
                      {r.description && (
                        <span className="block max-w-sm text-xs text-muted-foreground">
                          {r.description}
                        </span>
                      )}
                    </td>
                    <td className="py-3 pr-3">
                      <Select
                        value={r.priority}
                        onValueChange={(priority) => patchRequest.mutate({ id: r.id, priority })}
                      >
                        <SelectTrigger className="h-8 w-28">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {PRIORITIES.map((p) => (
                            <SelectItem key={p} value={p}>
                              {p}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </td>
                    <td className="py-3 pr-3">
                      <Select
                        value={r.status}
                        onValueChange={(status) => patchRequest.mutate({ id: r.id, status })}
                      >
                        <SelectTrigger className="h-8 w-40">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {STATUSES.map((s) => (
                            <SelectItem key={s} value={s}>
                              {s.replace(/_/g, " ")}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <div className="mt-1">
                        <StatusBadge value={r.status} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      <Panel title="Log a request or quote">
        <form
          className="grid gap-3 sm:grid-cols-2"
          onSubmit={(e) => {
            e.preventDefault();
            createRequest.mutate();
          }}
        >
          <div className="space-y-1.5">
            <Label htmlFor="rnumber">Request number</Label>
            <Input
              id="rnumber"
              value={form.request_number}
              onChange={(e) => setForm({ ...form, request_number: e.target.value })}
              placeholder="REQ-1093"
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
            <Label htmlFor="subject">Subject</Label>
            <Input
              id="subject"
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label>Priority</Label>
            <Select
              value={form.priority}
              onValueChange={(priority) => setForm({ ...form, priority })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PRIORITIES.map((p) => (
                  <SelectItem key={p} value={p}>
                    {p}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="desc">Details</Label>
            <Textarea
              id="desc"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={3}
            />
          </div>
          <div className="sm:col-span-2">
            <Button type="submit" disabled={createRequest.isPending}>
              {createRequest.isPending ? "Saving…" : "Log request"}
            </Button>
          </div>
        </form>
      </Panel>
    </div>
  );
}
