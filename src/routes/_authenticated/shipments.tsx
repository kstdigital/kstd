import { DeleteButton } from "@/components/dashboard/delete-button";
import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Bar, EmptyState, Panel, StatCard, StatusBadge } from "@/components/dashboard/ui";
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

import { ClaimButton } from "@/components/dashboard/claim-button";
import { Textarea } from "@/components/ui/textarea";

const STATUSES = ["booking", "loading", "in_transit", "delayed", "arrived", "delivered"];

function today() {
  return new Date().toISOString().slice(0, 10);
}

function prettyStatus(value: string) {
  return value.replace(/_/g, " ");
}

export const Route = createFileRoute("/_authenticated/shipments")({
  head: () => ({
    meta: [
      { title: "Cargo Tracking — King Shipping Trading Workspace" },
      {
        name: "description",
        content: "Track every shipment, vessel, route, progress and latest position update.",
      },
      { property: "og:title", content: "Cargo Tracking — King Shipping Trading" },
      { property: "og:description", content: "Live shipment tracking for the operations team." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ShipmentsPage,
});

function ShipmentsPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [form, setForm] = useState({
    reference: "",
    origin: "",
    destination: "",
    vessel_name: "",
    customer_id: "",
  });
  const [updateForm, setUpdateForm] = useState({
    shipment_id: "",
    status: "in_transit",
    happened_on: today(),
    note: "",
  });

  const { data: shipments = [], isLoading } = useQuery({
    queryKey: ["shipments"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("shipments")
        .select("*, customers(company_name)")
        .order("updated_at", { ascending: false });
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

  const createShipment = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("shipments").insert({
        reference: form.reference.trim().toUpperCase(),
        origin: form.origin.trim(),
        destination: form.destination.trim(),
        vessel_name: form.vessel_name.trim() || null,
        customer_id: form.customer_id || null,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Shipment created");
      setForm({ reference: "", origin: "", destination: "", vessel_name: "", customer_id: "" });
      void queryClient.invalidateQueries({ queryKey: ["shipments"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const { data: updates = [] } = useQuery({
    queryKey: ["shipment-updates"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("shipment_updates")
        .select("*, shipments(reference)")
        .order("happened_on", { ascending: false })
        .order("created_at", { ascending: false })
        .limit(40);
      if (error) throw error;
      return data;
    },
  });

  const logUpdate = useMutation({
    mutationFn: async (input: {
      shipment_id: string;
      status: string;
      happened_on: string;
      note: string;
    }) => {
      const { error } = await supabase.from("shipment_updates").insert({
        shipment_id: input.shipment_id,
        status: input.status,
        happened_on: input.happened_on,
        note: input.note.trim() || null,
      });
      if (error) throw error;
      const { error: shipmentError } = await supabase
        .from("shipments")
        .update({
          status: input.status,
          last_update: input.note.trim() || `Status updated to ${input.status.replace(/_/g, " ")}`,
        })
        .eq("id", input.shipment_id);
      if (shipmentError) throw shipmentError;
    },
    onSuccess: () => {
      toast.success("Update logged — the client can see it on the booking status page");
      setUpdateForm({ shipment_id: "", status: "in_transit", happened_on: today(), note: "" });
      void queryClient.invalidateQueries({ queryKey: ["shipment-updates"] });
      void queryClient.invalidateQueries({ queryKey: ["shipments"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const updateShipment = useMutation({
    mutationFn: async (input: { id: string; status?: string; progress_percent?: number }) => {
      const { id, ...patch } = input;
      const { error } = await supabase.from("shipments").update(patch).eq("id", id);
      if (error) throw error;
      if (patch.status) {
        await supabase.from("shipment_updates").insert({
          shipment_id: id,
          status: patch.status,
          happened_on: today(),
          note: `Status set to ${patch.status.replace(/_/g, " ")} by the operations desk.`,
        });
      }
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["shipments"] });
      void queryClient.invalidateQueries({ queryKey: ["shipment-updates"] });
      void queryClient.invalidateQueries({ queryKey: ["overview"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const filtered = shipments.filter((s) =>
    `${s.reference} ${s.origin} ${s.destination} ${s.vessel_name ?? ""}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-display text-2xl sm:text-3xl">CARGO TRACKING</h1>
        <p className="text-sm text-muted-foreground">
          Every booking, vessel and position update customers can see on the website.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total" value={String(shipments.length)} />
        <StatCard
          label="In transit"
          value={String(shipments.filter((s) => s.status === "in_transit").length)}
        />
        <StatCard
          label="Delayed"
          value={String(shipments.filter((s) => s.status === "delayed").length)}
          tone="negative"
        />
        <StatCard
          label="Delivered"
          value={String(shipments.filter((s) => s.status === "delivered").length)}
        />
      </div>

      <Panel
        title="Shipments"
        action={
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search reference, port, vessel"
            className="h-9 w-full sm:w-64"
          />
        }
      >
        {isLoading ? (
          <EmptyState message="Loading shipments…" />
        ) : filtered.length === 0 ? (
          <EmptyState message="No shipments match your search." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs uppercase text-muted-foreground">
                  <th className="pb-2 pr-3">Reference</th>
                  <th className="pb-2 pr-3">Client</th>
                  <th className="pb-2 pr-3">Route</th>
                  <th className="pb-2 pr-3">Vessel</th>
                  <th className="pb-2 pr-3">Progress</th>
                  <th className="pb-2 pr-3">Status</th>
                  <th className="pb-2 pr-3">Owner</th>
                  <th className="pb-2" />
                </tr>
              </thead>
              <tbody>
                {filtered.map((s) => (
                  <tr key={s.id} className="border-b border-border/60">
                    <td className="py-3 pr-3 font-bold">{s.reference}</td>
                    <td className="py-3 pr-3">{s.customers?.company_name ?? "—"}</td>
                    <td className="py-3 pr-3">
                      {s.origin} → {s.destination}
                    </td>
                    <td className="py-3 pr-3">{s.vessel_name ?? "—"}</td>
                    <td className="py-3 pr-3">
                      <div className="flex items-center gap-2">
                        <Bar percent={s.progress_percent} />
                        <Input
                          type="number"
                          min={0}
                          max={100}
                          defaultValue={s.progress_percent}
                          className="h-8 w-16"
                          onBlur={(e) => {
                            const value = Number(e.target.value);
                            if (value !== s.progress_percent) {
                              updateShipment.mutate({ id: s.id, progress_percent: value });
                            }
                          }}
                        />
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {s.last_update ?? "No update"}
                      </p>
                    </td>
                    <td className="py-3 pr-3">
                      <Select
                        value={s.status}
                        onValueChange={(status) => updateShipment.mutate({ id: s.id, status })}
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
                      <div className="mt-1">
                        <StatusBadge value={s.status} />
                      </div>
                    </td>
                    <td className="py-3 pr-3">
                      <ClaimButton
                        table="shipments"
                        id={s.id}
                        assignedTo={s.assigned_to}
                        invalidate={["shipments", "shipment-updates", "overview"]}
                      />
                    </td>
                    <td className="py-3">
                      <DeleteButton
                        table="shipments"
                        id={s.id}
                        label={`shipment ${s.reference}`}
                        invalidate={["shipments", "shipment-updates", "overview"]}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      <Panel title="New shipment">
        <form
          className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5"
          onSubmit={(e) => {
            e.preventDefault();
            createShipment.mutate();
          }}
        >
          <div className="space-y-1.5">
            <Label htmlFor="reference">Reference</Label>
            <Input
              id="reference"
              value={form.reference}
              onChange={(e) => setForm({ ...form, reference: e.target.value })}
              placeholder="MS-4472"
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="origin">Origin</Label>
            <Input
              id="origin"
              value={form.origin}
              onChange={(e) => setForm({ ...form, origin: e.target.value })}
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="destination">Destination</Label>
            <Input
              id="destination"
              value={form.destination}
              onChange={(e) => setForm({ ...form, destination: e.target.value })}
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="vessel">Vessel</Label>
            <Input
              id="vessel"
              value={form.vessel_name}
              onChange={(e) => setForm({ ...form, vessel_name: e.target.value })}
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
          <div className="sm:col-span-2 xl:col-span-5">
            <Button type="submit" disabled={createShipment.isPending}>
              {createShipment.isPending ? "Saving…" : "Create shipment"}
            </Button>
          </div>
        </form>
      </Panel>

      <Panel title="Log a dated status update">
        <form
          className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (!updateForm.shipment_id) {
              toast.error("Pick a shipment first");
              return;
            }
            logUpdate.mutate(updateForm);
          }}
        >
          <div className="space-y-1.5">
            <Label>Shipment</Label>
            <Select
              value={updateForm.shipment_id}
              onValueChange={(shipment_id) => setUpdateForm({ ...updateForm, shipment_id })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select reference" />
              </SelectTrigger>
              <SelectContent>
                {shipments.map((s) => (
                  <SelectItem key={s.id} value={s.id}>
                    {s.reference} · {s.origin} → {s.destination}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Stage</Label>
            <Select
              value={updateForm.status}
              onValueChange={(status) => setUpdateForm({ ...updateForm, status })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {STATUSES.map((status) => (
                  <SelectItem key={status} value={status}>
                    {prettyStatus(status)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="happened_on">Date</Label>
            <Input
              id="happened_on"
              type="date"
              value={updateForm.happened_on}
              onChange={(e) => setUpdateForm({ ...updateForm, happened_on: e.target.value })}
              required
            />
          </div>
          <div className="space-y-1.5 sm:col-span-2 xl:col-span-4">
            <Label htmlFor="note">What happened</Label>
            <Textarea
              id="note"
              rows={2}
              value={updateForm.note}
              onChange={(e) => setUpdateForm({ ...updateForm, note: e.target.value })}
              placeholder="Vessel sailed from Lagos Apapa, ETA Tema 12 October."
            />
          </div>
          <div className="sm:col-span-2 xl:col-span-4">
            <Button type="submit" disabled={logUpdate.isPending}>
              {logUpdate.isPending ? "Saving…" : "Log update"}
            </Button>
          </div>
        </form>
      </Panel>

      <Panel title="Recent updates">
        {updates.length === 0 ? (
          <EmptyState message="No updates logged yet." />
        ) : (
          <ul className="divide-y divide-border">
            {updates.map((u) => (
              <li key={u.id} className="flex flex-wrap items-start justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="text-sm font-bold">
                    {u.shipments?.reference ?? "—"} · {prettyStatus(u.status)}
                  </p>
                  <p className="text-xs text-muted-foreground">{u.note ?? "No note"}</p>
                </div>
                <span className="text-xs text-muted-foreground">
                  {new Date(u.happened_on).toLocaleDateString()}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}
