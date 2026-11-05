import { useEffect, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Megaphone, MailCheck, Users, AlertTriangle, Trash2, Upload } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { EmptyState, Panel, StatCard, StatusBadge } from "@/components/dashboard/ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { BROADCAST_DESIGNS, BROADCAST_DESIGN_INFO, renderBroadcastDesign, type BroadcastDesign } from "@/lib/broadcast-designs";
import { RichTextEditor, richTextLength } from "@/components/dashboard/rich-text-editor";
import { Checkbox } from "@/components/ui/checkbox";
import { listMarketingAudience, sendMarketingCampaign, sendMarketingBroadcast } from "@/lib/marketing.functions";

export const Route = createFileRoute("/_authenticated/marketing")({
  head: () => ({
    meta: [
      { title: "Marketing Emails — King Shipping Trading Workspace" },
      {
        name: "description",
        content:
          "Send branded client emails from marketing@: new client welcome, overdue balance notices and shipping updates.",
      },
      { property: "og:title", content: "Marketing Emails — King Shipping Trading" },
      { property: "og:description", content: "Branded client email campaigns and send history." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: MarketingPage,
});

const TEMPLATES = [
  {
    id: "new_client" as const,
    title: "New client welcome",
    blurb: "Accounts opened in the last 90 days. Introduces the company and its services.",
    subject: "Welcome to King Shipping Trading & Marine Services",
    message:
      "Thank you for choosing King Shipping Trading & Marine Services. Your account is now open and our operations desk is ready to move your cargo. This note sets out what we handle and who to reach.",
  },
  {
    id: "overdue_balance" as const,
    title: "Overdue balance notice",
    blurb: "Clients with an amount past its due date. Shows what is outstanding.",
    subject: "Your account balance with King Shipping Trading",
    message:
      "Our accounts team has reviewed your file and there is an amount still outstanding. Kindly arrange settlement, or reply to this email if payment is already on the way.",
  },
  {
    id: "shipping_update" as const,
    title: "Shipping update",
    blurb: "Clients with cargo in motion. Lists each shipment's route, vessel, progress and ETA.",
    subject: "Latest update on your shipments",
    message:
      "Here is the latest position of the cargo we are currently moving for you. Reply to this email if you need documents, a revised ETA or delivery arrangements.",
  },
];

type TemplateId = (typeof TEMPLATES)[number]["id"];

function MarketingPage() {
  const queryClient = useQueryClient();
  const loadAudience = useServerFn(listMarketingAudience);
  const sendCampaign = useServerFn(sendMarketingCampaign);

  const [tab, setTab] = useState<"campaigns" | "contacts" | "broadcast">("campaigns");
  const [template, setTemplate] = useState<TemplateId>("new_client");
  const active = TEMPLATES.find((t) => t.id === template)!;
  const [subject, setSubject] = useState(active.subject);
  const [message, setMessage] = useState(active.message);
  const [picked, setPicked] = useState<string[]>([]);

  const audience = useQuery({
    queryKey: ["marketing-audience", template],
    queryFn: () => loadAudience({ data: { template } }),
  });

  const history = useQuery({
    queryKey: ["marketing-sends"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("marketing_sends")
        .select("id, template, subject, to_email, status, error, created_at, created_by")
        .order("created_at", { ascending: false })
        .limit(100);
      if (error) throw error;
      const ids = [...new Set(data.map((r) => r.created_by).filter(Boolean))] as string[];
      const names = new Map<string, string>();
      if (ids.length) {
        const { data: profs } = await supabase.from("profiles").select("id, full_name").in("id", ids);
        for (const p of profs ?? []) names.set(p.id, p.full_name);
      }
      return data.map((r) => ({
        ...r,
        sender: r.created_by ? names.get(r.created_by) ?? "Staff member" : "Unknown",
      }));
    },
  });

  useEffect(() => {
    const next = TEMPLATES.find((t) => t.id === template)!;
    setSubject(next.subject);
    setMessage(next.message);
    setPicked([]);
  }, [template]);

  useEffect(() => {
    if (audience.data) setPicked(audience.data.map((r) => r.customer_id));
  }, [audience.data]);

  const send = useMutation({
    mutationFn: async () => {
      if (picked.length === 0) throw new Error("Choose at least one client.");
      return sendCampaign({ data: { template, subject, message, customer_ids: picked } });
    },
    onSuccess: (result) => {
      toast.success(result.message);
      void queryClient.invalidateQueries({ queryKey: ["marketing-sends"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const sentCount = useMemo(
    () => (history.data ?? []).filter((row) => row.status === "sent").length,
    [history.data],
  );
  const failedCount = useMemo(
    () => (history.data ?? []).filter((row) => row.status === "failed").length,
    [history.data],
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-display text-2xl sm:text-3xl">Marketing emails</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Branded client emails sent from marketing@kingshippingtradings.com. Clients who opt out are
          never included.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Templates"
          value={String(TEMPLATES.length)}
          icon={<Megaphone className="h-4 w-4" />}
        />
        <StatCard
          label="Clients in audience"
          value={String(audience.data?.length ?? 0)}
          icon={<Users className="h-4 w-4" />}
        />
        <StatCard
          label="Emails sent (recent)"
          value={String(sentCount)}
          icon={<MailCheck className="h-4 w-4" />}
          tone="positive"
        />
        <StatCard
          label="Failed (recent)"
          value={String(failedCount)}
          icon={<AlertTriangle className="h-4 w-4" />}
          tone="negative"
        />
      </div>

      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: "campaigns" as const, label: "Client campaigns", hint: "Templates & audiences" },
            { id: "contacts" as const, label: "Contacts", hint: "Saved addresses & lists" },
            { id: "broadcast" as const, label: "Marketing broadcast", hint: "Send to a list" },
          ]
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded-lg border px-4 py-2.5 text-left transition ${
              tab === t.id
                ? "border-primary bg-primary/5"
                : "border-border bg-muted/40 hover:border-primary/40"
            }`}
          >
            <span className="block text-sm font-bold uppercase">{t.label}</span>
            <span className="block text-xs text-muted-foreground">{t.hint}</span>
          </button>
        ))}
      </div>

      {tab === "campaigns" && (
      <>
      <Panel title="Choose a template" description="Each template picks its own audience automatically.">
        <div className="grid gap-3 md:grid-cols-3">
          {TEMPLATES.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTemplate(t.id)}
              className={`rounded-lg border p-4 text-left transition ${
                t.id === template
                  ? "border-primary bg-primary/5"
                  : "border-border bg-muted/40 hover:border-primary/40"
              }`}
            >
              <span className="block text-sm font-bold uppercase">{t.title}</span>
              <span className="mt-1 block text-xs text-muted-foreground">{t.blurb}</span>
            </button>
          ))}
        </div>
      </Panel>

      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <Panel title="Write the email" description="The template adds the account details automatically.">
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              send.mutate();
            }}
          >
            <div className="space-y-1.5">
              <Label htmlFor="mk-subject">Subject</Label>
              <Input id="mk-subject" value={subject} onChange={(e) => setSubject(e.target.value)} required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="mk-message">Message</Label>
              <Textarea
                id="mk-message"
                rows={7}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                required
              />
            </div>
            <Button type="submit" disabled={send.isPending || picked.length === 0}>
              {send.isPending ? "Sending…" : `Send to ${picked.length} client${picked.length === 1 ? "" : "s"}`}
            </Button>
          </form>
        </Panel>

        <Panel
          title="Audience"
          description="Only clients who accept marketing emails and have an email address."
          action={
            <Button
              size="sm"
              variant="ghost"
              onClick={() =>
                setPicked(
                  picked.length === (audience.data?.length ?? 0)
                    ? []
                    : (audience.data ?? []).map((r) => r.customer_id),
                )
              }
            >
              {picked.length === (audience.data?.length ?? 0) ? "Clear all" : "Select all"}
            </Button>
          }
        >
          {audience.isLoading ? (
            <EmptyState message="Loading clients…" />
          ) : (audience.data ?? []).length === 0 ? (
            <EmptyState message="No clients match this template right now." />
          ) : (
            <ul className="space-y-2">
              {(audience.data ?? []).map((r) => (
                <li
                  key={r.customer_id}
                  className="flex items-start gap-3 rounded-lg bg-muted/50 px-3 py-2 text-sm"
                >
                  <Checkbox
                    id={`aud-${r.customer_id}`}
                    checked={picked.includes(r.customer_id)}
                    onCheckedChange={(checked) =>
                      setPicked((prev) =>
                        checked ? [...prev, r.customer_id] : prev.filter((id) => id !== r.customer_id),
                      )
                    }
                  />
                  <label htmlFor={`aud-${r.customer_id}`} className="flex-1 cursor-pointer">
                    <span className="block font-bold">{r.company_name}</span>
                    <span className="block text-xs text-muted-foreground">
                      {r.contact_name ? `${r.contact_name} · ` : ""}
                      {r.email}
                    </span>
                    <span className="block text-xs text-muted-foreground">
                      {template === "shipping_update"
                        ? `${r.active_shipments} active shipment${r.active_shipments === 1 ? "" : "s"}`
                        : `Outstanding ${r.outstanding.toLocaleString("en-NG")}`}
                    </span>
                  </label>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
      </>
      )}

      {tab === "contacts" && <ContactsPanel />}
      {tab === "broadcast" && <BroadcastPanel onManageList={() => setTab("contacts")} />}

      <Panel title="Send history" description="Every marketing email and how it was received.">

        {(history.data ?? []).length === 0 ? (
          <EmptyState message="No marketing emails sent yet." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
              <thead className="text-left text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="pb-2">Sent</th>
                  <th className="pb-2">Sent by</th>
                  <th className="pb-2">Template</th>
                  <th className="pb-2">Recipient</th>
                  <th className="pb-2">Subject</th>
                  <th className="pb-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {(history.data ?? []).map((row) => (
                  <tr key={row.id} className="border-t border-border/60">
                    <td className="py-2 text-xs text-muted-foreground">
                      {new Date(row.created_at).toLocaleString()}
                    </td>
                    <td className="py-2">{row.sender}</td>
                    <td className="py-2">{row.template.replace(/_/g, " ")}</td>
                    <td className="py-2">{row.to_email}</td>
                    <td className="py-2 max-w-[260px] truncate">{row.subject}</td>
                    <td className="py-2">
                      <StatusBadge value={row.status} />
                      {row.error && (
                        <span className="mt-1 block text-xs text-muted-foreground">{row.error}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </div>
  );
}

type SavedContact = {
  id: string;
  email: string;
  name: string | null;
  company: string | null;
};

type ParsedContact = { email: string; name: string | null; company: string | null };

function parseContactLines(text: string): ParsedContact[] {
  const seen = new Set<string>();
  const out: ParsedContact[] = [];
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) continue;
    const parts = line.split(/[,;\t]/).map((p) => p.trim());
    const emailIdx = parts.findIndex((p) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p));
    if (emailIdx === -1) continue;
    const email = (parts[emailIdx] ?? "").toLowerCase();
    if (seen.has(email)) continue;
    seen.add(email);
    const others = parts.filter((_, i) => i !== emailIdx).filter(Boolean);
    out.push({ email, name: others[0] ?? null, company: others[1] ?? null });
  }
  return out;
}


type ContactList = { id: string; name: string; description: string | null; members: string[] };

function useContacts() {
  return useQuery({
    queryKey: ["marketing-contacts"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("marketing_contacts")
        .select("id, email, name, company")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as SavedContact[];
    },
  });
}

function useLists() {
  return useQuery({
    queryKey: ["marketing-lists"],
    queryFn: async (): Promise<ContactList[]> => {
      const { data, error } = await supabase
        .from("marketing_lists")
        .select("id, name, description, marketing_list_members(contact_id)")
        .order("name");
      if (error) throw error;
      return (data ?? []).map((l) => ({
        id: l.id,
        name: l.name,
        description: l.description,
        members: ((l.marketing_list_members ?? []) as { contact_id: string }[]).map((m) => m.contact_id),
      }));
    },
  });
}

function ContactsPanel() {
  const queryClient = useQueryClient();
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [bulkText, setBulkText] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [listName, setListName] = useState("");
  const [listDesc, setListDesc] = useState("");
  const [activeList, setActiveList] = useState<string>("all");
  const [addToList, setAddToList] = useState("");
  const [newListName, setNewListName] = useState("");
  const [newListDesc, setNewListDesc] = useState("");

  const contacts = useContacts();
  const lists = useLists();
  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: ["marketing-contacts"] });
    void queryClient.invalidateQueries({ queryKey: ["marketing-lists"] });
  };

  const ensureTargetList = async (): Promise<string | null> => {
    const target = addToList || (current ? current.id : "");
    if (!target) return null;
    if (target !== "__new__") return target;
    const n = newListName.trim();
    if (n.length < 2) throw new Error("Give the new list a name before saving contacts into it.");
    const { data: u } = await supabase.auth.getUser();
    const { data, error } = await supabase
      .from("marketing_lists")
      .insert({ name: n, description: newListDesc.trim() || null, created_by: u.user?.id ?? null })
      .select("id")
      .single();
    if (error) throw new Error(error.message.includes("duplicate") ? "A list with that name already exists." : error.message);
    return data.id;
  };

  const saveContact = useMutation({
    mutationFn: async () => {
      const listId = await ensureTargetList();
      const clean = email.trim().toLowerCase();
      if (!clean.includes("@")) throw new Error("Enter a valid email address.");
      const { data, error } = await supabase
        .from("marketing_contacts")
        .insert({ email: clean, name: name.trim() || null, company: company.trim() || null })
        .select("id")
        .single();
      if (error) throw new Error(error.message.includes("duplicate") ? "That address is already saved." : error.message);
      if (listId && data) {
        const { error: memberError } = await supabase
          .from("marketing_list_members")
          .insert({ list_id: listId, contact_id: data.id });
        if (memberError) throw new Error(`Contact saved, but not added to the list: ${memberError.message}`);
      }
      return listId;
    },
    onSuccess: (listId) => {
      toast.success(listId ? "Contact saved and added to the list." : "Contact saved.");
      setEmail("");
      setName("");
      setCompany("");
      if (listId) {
        setActiveList(listId);
        if (addToList === "__new__") setAddToList(listId);
      }
      setNewListName("");
      setNewListDesc("");
      refresh();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const saveBulk = useMutation({
    mutationFn: async (rows: ParsedContact[]) => {
      if (rows.length === 0) throw new Error("No valid email addresses found.");
      const listId = await ensureTargetList();
      const { error } = await supabase
        .from("marketing_contacts")
        .upsert(rows, { onConflict: "email", ignoreDuplicates: true });
      if (error) throw new Error(error.message);
      if (listId) {
        const { data: found } = await supabase
          .from("marketing_contacts")
          .select("id")
          .in("email", rows.map((r) => r.email));
        if (found?.length) {
          const { error: memberError } = await supabase
            .from("marketing_list_members")
            .upsert(found.map((f) => ({ list_id: listId, contact_id: f.id })), {
              onConflict: "list_id,contact_id",
              ignoreDuplicates: true,
            });
          if (memberError) throw new Error(`Contacts saved, but not added to the list: ${memberError.message}`);
        }
      }
      return { count: rows.length, listId };
    },
    onSuccess: ({ count, listId }) => {
      toast.success(
        listId
          ? `${count} contact${count === 1 ? "" : "s"} saved and added to the list.`
          : `${count} contact${count === 1 ? "" : "s"} saved.`,
      );
      setBulkText("");
      if (listId) {
        setActiveList(listId);
        if (addToList === "__new__") setAddToList(listId);
      }
      setNewListName("");
      setNewListDesc("");
      refresh();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const removeContact = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("marketing_contacts").delete().eq("id", id);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => {
      toast.success("Contact removed.");
      setSelected([]);
      refresh();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const createList = useMutation({
    mutationFn: async () => {
      const n = listName.trim();
      if (n.length < 2) throw new Error("Give the list a name.");
      const { data: u } = await supabase.auth.getUser();
      const { data, error } = await supabase
        .from("marketing_lists")
        .insert({ name: n, description: listDesc.trim() || null, created_by: u.user?.id ?? null })
        .select("id")
        .single();
      if (error) throw new Error(error.message.includes("duplicate") ? "A list with that name exists." : error.message);
      if (selected.length) {
        const { error: memberError } = await supabase
          .from("marketing_list_members")
          .insert(selected.map((contact_id) => ({ list_id: data.id, contact_id })));
        if (memberError) {
          await supabase.from("marketing_lists").delete().eq("id", data.id);
          throw new Error(`Could not add contacts to the list: ${memberError.message}`);
        }
      }
      return { id: data.id, count: selected.length };
    },
    onSuccess: ({ id, count }) => {
      toast.success(
        count
          ? `List created with ${count} contact${count === 1 ? "" : "s"}.`
          : "Empty list created — tick contacts and use “Add ticked to list”.",
      );
      setListName("");
      setListDesc("");
      setSelected([]);
      setActiveList(id);
      refresh();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const deleteList = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("marketing_lists").delete().eq("id", id);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => {
      toast.success("List deleted. Contacts are kept.");
      setActiveList("all");
      setSelected([]);
      refresh();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const membership = useMutation({
    mutationFn: async ({ listId, add }: { listId: string; add: boolean }) => {
      if (selected.length === 0) throw new Error("Tick at least one contact.");
      const { error } = add
        ? await supabase
            .from("marketing_list_members")
            .upsert(selected.map((contact_id) => ({ list_id: listId, contact_id })), {
              onConflict: "list_id,contact_id",
              ignoreDuplicates: true,
            })
        : await supabase
            .from("marketing_list_members")
            .delete()
            .eq("list_id", listId)
            .in("contact_id", selected);
      if (error) throw new Error(error.message);
      return add;
    },
    onSuccess: (add) => {
      toast.success(add ? "Added to list." : "Removed from list.");
      setSelected([]);
      refresh();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const allLists = lists.data ?? [];
  const current = allLists.find((l) => l.id === activeList);
  const all = contacts.data ?? [];
  const list = current ? all.filter((c) => current.members.includes(c.id)) : all;
  const [addTarget, setAddTarget] = useState("");
  const chosenList = addToList || (current ? current.id : "");

  return (
    <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
      <div className="space-y-6">
        <Panel title="Add contacts" description="Saved here, reused in every broadcast. Pick a list to file new contacts into.">
          <form
            className="grid gap-3 sm:grid-cols-2"
            onSubmit={(e) => {
              e.preventDefault();
              saveContact.mutate();
            }}
          >
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="ct-email">Email address</Label>
              <Input id="ct-email" type="email" placeholder="name@company.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="ct-name">Name (optional)</Label>
              <Input id="ct-name" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="ct-company">Company (optional)</Label>
              <Input id="ct-company" value={company} onChange={(e) => setCompany(e.target.value)} />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="ct-list">Add to list</Label>
              <select
                id="ct-list"
                className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                value={chosenList}
                onChange={(e) => setAddToList(e.target.value)}
              >
                <option value="">Contacts only — no list</option>
                {allLists.map((l) => (
                  <option key={l.id} value={l.id}>{l.name}</option>
                ))}
                <option value="__new__">+ Create a new list…</option>
              </select>
              {addToList === "__new__" && (
                <div className="grid gap-2 sm:grid-cols-2">
                  <Input
                    placeholder="New list name (required)"
                    value={newListName}
                    onChange={(e) => setNewListName(e.target.value)}
                  />
                  <Input
                    placeholder="Description (optional)"
                    value={newListDesc}
                    onChange={(e) => setNewListDesc(e.target.value)}
                  />
                </div>
              )}
            </div>
            <div className="sm:col-span-2">
              <Button type="submit" variant="secondary" disabled={saveContact.isPending}>
                {saveContact.isPending ? "Saving…" : "Save contact"}
              </Button>
            </div>
          </form>

          <div className="mt-5 space-y-2 rounded-lg border border-dashed border-border p-4">
            <Label htmlFor="ct-bulk">Upload many at once</Label>
            <Textarea
              id="ct-bulk"
              rows={4}
              value={bulkText}
              onChange={(e) => setBulkText(e.target.value)}
              placeholder={"Paste one per line: email, name, company\njane@acme.com, Jane Doe, Acme Ltd"}
            />
            <div className="flex flex-wrap items-center gap-2">
              <Button type="button" variant="secondary" disabled={saveBulk.isPending || !bulkText.trim()} onClick={() => saveBulk.mutate(parseContactLines(bulkText))}>
                {saveBulk.isPending ? "Saving…" : "Save pasted list"}
              </Button>
              <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-bold text-primary">
                <Upload className="h-4 w-4" />
                Upload CSV file
                <input
                  type="file"
                  accept=".csv,.txt,text/csv,text/plain"
                  className="sr-only"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    e.target.value = "";
                    if (!file) return;
                    saveBulk.mutate(parseContactLines(await file.text()));
                  }}
                />
              </label>
            </div>
            <p className="text-xs text-muted-foreground">One address per line or CSV rows like "email, name, company". Duplicates are skipped.</p>
            {chosenList && (
              <p className="text-xs font-bold text-primary">
                {addToList === "__new__"
                  ? `These contacts will also go into the new list${newListName.trim() ? ` “${newListName.trim()}”` : ""}.`
                  : `These contacts will also be added to “${allLists.find((l) => l.id === chosenList)?.name ?? ""}”.`}
              </p>
            )}
          </div>
        </Panel>

        <Panel
          title="Create contact list"
          description="Tick contacts on the right first — they go straight into the new list."
        >
          <form
            className="space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              createList.mutate();
            }}
          >
            <div className="space-y-1.5">
              <Label htmlFor="ls-name">List name</Label>
              <Input id="ls-name" value={listName} onChange={(e) => setListName(e.target.value)} placeholder="e.g. Port agents" required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="ls-desc">Description (optional)</Label>
              <Input id="ls-desc" value={listDesc} onChange={(e) => setListDesc(e.target.value)} />
            </div>
            <p className="text-xs text-muted-foreground">
              {selected.length
                ? `${selected.length} ticked contact${selected.length === 1 ? "" : "s"} will be added.`
                : "No contacts ticked — the list will start empty."}
            </p>
            <Button type="submit" disabled={createList.isPending}>
              {createList.isPending
                ? "Creating…"
                : `Create list${selected.length ? ` with ${selected.length} contact${selected.length === 1 ? "" : "s"}` : ""}`}
            </Button>
          </form>
        </Panel>
      </div>

      <Panel title="Saved contacts" description="Filter by list, tick contacts to group them.">
        <div className="mb-4 flex flex-wrap gap-2">
          {[{ id: "all", name: `All (${all.length})` }, ...allLists.map((l) => ({ id: l.id, name: `${l.name} (${l.members.length})` }))].map((l) => (
            <button
              key={l.id}
              type="button"
              onClick={() => {
                setActiveList(l.id);
                setSelected([]);
              }}
              className={`rounded-full border px-3 py-1 text-xs font-bold ${activeList === l.id ? "border-primary bg-primary/10 text-primary" : "border-border bg-muted/40"}`}
            >
              {l.name}
            </button>
          ))}
        </div>
        {current && (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-muted/50 px-3 py-2 text-sm">
            <span>{current.description ?? "Contact list"}</span>
            <div className="flex gap-2">
              <Button size="sm" variant="secondary" disabled={!selected.length || membership.isPending} onClick={() => membership.mutate({ listId: current.id, add: false })}>
                Remove ticked from list
              </Button>
              <Button size="sm" variant="ghost" onClick={() => confirm(`Delete list “${current.name}”?`) && deleteList.mutate(current.id)}>
                <Trash2 className="h-4 w-4" /> Delete list
              </Button>
            </div>
          </div>
        )}
        {!current && allLists.length > 0 && (
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <select className="h-9 rounded-md border border-input bg-background px-2 text-sm" value={addTarget} onChange={(e) => setAddTarget(e.target.value)}>
              <option value="">Add ticked to list…</option>
              {allLists.map((l) => (
                <option key={l.id} value={l.id}>{l.name}</option>
              ))}
            </select>
            <Button size="sm" variant="secondary" disabled={!addTarget || !selected.length || membership.isPending} onClick={() => membership.mutate({ listId: addTarget, add: true })}>
              Add {selected.length || ""}
            </Button>
          </div>
        )}
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-bold uppercase text-muted-foreground">{list.length} contact{list.length === 1 ? "" : "s"}</span>
          {list.length > 0 && (
            <Button size="sm" variant="ghost" onClick={() => setSelected(selected.length === list.length ? [] : list.map((c) => c.id))}>
              {selected.length === list.length ? "Clear all" : "Select all"}
            </Button>
          )}
        </div>
        {contacts.isLoading ? (
          <EmptyState message="Loading contacts…" />
        ) : list.length === 0 ? (
          <EmptyState message={current ? "No contacts in this list yet." : "No saved contacts yet."} />
        ) : (
          <ul className="max-h-[32rem] space-y-2 overflow-y-auto pr-1">
            {list.map((c) => {
              const inLists = allLists.filter((l) => l.members.includes(c.id)).map((l) => l.name);
              return (
                <li key={c.id} className="flex items-start gap-3 rounded-lg bg-muted/50 px-3 py-2 text-sm">
                  <Checkbox
                    id={`ct-${c.id}`}
                    checked={selected.includes(c.id)}
                    onCheckedChange={(checked) => setSelected((prev) => (checked ? [...prev, c.id] : prev.filter((id) => id !== c.id)))}
                  />
                  <label htmlFor={`ct-${c.id}`} className="flex-1 cursor-pointer">
                    <span className="block font-bold">{c.name ?? c.email}</span>
                    <span className="block text-xs text-muted-foreground">
                      {c.name ? c.email : ""}
                      {c.company ? `${c.name ? " · " : ""}${c.company}` : ""}
                    </span>
                    {inLists.length > 0 && <span className="block text-xs text-primary">{inLists.join(", ")}</span>}
                  </label>
                  <Button size="icon" variant="ghost" aria-label={`Remove ${c.email}`} onClick={() => removeContact.mutate(c.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </li>
              );
            })}
          </ul>
        )}
      </Panel>
    </div>
  );
}

function BroadcastPanel({ onManageList }: { onManageList?: () => void }) {
  const queryClient = useQueryClient();
  const sendBroadcast = useServerFn(sendMarketingBroadcast);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [listId, setListId] = useState("all");
  const [design, setDesign] = useState<BroadcastDesign>("classic");

  const contacts = useContacts();
  const lists = useLists();
  const allLists = lists.data ?? [];
  const current = allLists.find((l) => l.id === listId);
  const all = contacts.data ?? [];
  const list = current ? all.filter((c) => current.members.includes(c.id)) : all;
  const listSelected = listId !== "all" && !!current;

  const broadcast = useMutation({
    mutationFn: async () => {
      if (list.length === 0) throw new Error("No contacts to send to yet.");
      return sendBroadcast({ data: { design, subject, message, recipients: list.map((c) => ({ email: c.email, name: c.name })) } });
    },
    onSuccess: (result) => {
      toast.success(result.message);
      void queryClient.invalidateQueries({ queryKey: ["marketing-sends"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <Panel title="Marketing broadcast" description="Pick a contact list, then send a branded email from marketing@.">
      <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <div className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor="bc-list">Send to</Label>
            <select
              id="bc-list"
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
              value={listId}
              onChange={(e) => setListId(e.target.value)}
            >
              <option value="all">All contacts ({all.length})</option>
              {allLists.map((l) => (
                <option key={l.id} value={l.id}>{l.name} ({l.members.length})</option>
              ))}
            </select>
          </div>
          {contacts.isLoading ? (
            <EmptyState message="Loading contacts…" />
          ) : list.length === 0 ? (
            <EmptyState message={listSelected ? "This list has no contacts yet — add them in the Contacts tab." : "No contacts here yet — add them in the Contacts tab."} />
          ) : (
            <div className="rounded-lg border border-dashed border-border bg-muted/40 px-4 py-4 text-sm">
              <p className="font-bold">{listSelected ? current?.name : "All contacts"}</p>
              <p className="mt-1 text-muted-foreground">
                {`Everyone here (${list.length} contact${list.length === 1 ? "" : "s"}) will receive the email.`}
              </p>
              {onManageList && (
                <button
                  type="button"
                  onClick={onManageList}
                  className="mt-3 text-xs font-bold uppercase text-primary underline underline-offset-4"
                >
                  {listSelected ? "Manage this list" : "Manage contacts"}
                </button>
              )}
            </div>
          )}
        </div>

        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            broadcast.mutate();
          }}
        >
          <fieldset className="space-y-2">
            <legend className="text-sm font-medium">Email design</legend>
            <div className="grid gap-2 sm:grid-cols-3">
              {BROADCAST_DESIGNS.map((d) => (
                <label
                  key={d}
                  className={`cursor-pointer rounded-md border p-3 text-sm transition-colors ${design === d ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"}`}
                >
                  <input type="radio" name="bc-design" value={d} checked={design === d} onChange={() => setDesign(d)} className="sr-only" />
                  <span className="block font-bold">{BROADCAST_DESIGN_INFO[d].title}</span>
                  <span className="mt-1 block text-xs text-muted-foreground">{BROADCAST_DESIGN_INFO[d].blurb}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className="space-y-1.5">
            <Label htmlFor="bc-subject">Subject</Label>
            <Input id="bc-subject" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="News from King Shipping Trading" required />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="bc-message">Message</Label>
            <RichTextEditor id="bc-message" value={message} onChange={setMessage} placeholder="Write the email your recipients will read." />
          </div>
          <div className="space-y-1.5">
            <p className="text-sm font-medium">Preview</p>
            <iframe
              title="Email preview"
              sandbox=""
              className="h-[520px] w-full rounded-md border border-border bg-background"
              srcDoc={renderBroadcastDesign({
                design,
                subject,
                contentHtml: message || "<p>Your message will appear here.</p>",
                recipientName: "Client name",
              })}
            />
          </div>
          <Button type="submit" disabled={broadcast.isPending || list.length === 0 || richTextLength(message) < 10}>
            {broadcast.isPending ? "Sending…" : `Send to ${list.length} contact${list.length === 1 ? "" : "s"}`}
          </Button>
        </form>
      </div>
    </Panel>
  );
}
