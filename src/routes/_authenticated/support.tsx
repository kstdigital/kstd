import { DeleteButton } from "@/components/dashboard/delete-button";
import { BrochureActivity } from "@/components/dashboard/brochure-activity";
import { ClaimButton } from "@/components/dashboard/claim-button";
import { Fragment, useMemo, useState } from "react";
import { replyStatus, type ReplyMessage, type ReplySummary } from "@/lib/reply-status";

function ReplyBadge({ summary }: { summary: ReplySummary }) {
  if (summary.state === "not_replied")
    return <span className="inline-block border border-accent bg-accent/15 px-2 py-0.5 text-xs font-semibold text-accent-foreground">Not replied</span>;
  const when = summary.lastReplyAt
    ? new Date(summary.lastReplyAt).toLocaleString(undefined, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })
    : "";
  return (
    <span className="block text-xs">
      {summary.state === "awaiting_staff" ? (
        <span className="inline-block border border-destructive bg-destructive/10 px-2 py-0.5 font-semibold text-destructive">Client replied</span>
      ) : (
        <span className="inline-block border border-primary bg-primary/10 px-2 py-0.5 font-semibold text-primary">Replied</span>
      )}
      <span className="mt-1 block text-muted-foreground">
        Last replied {when}{summary.lastReplyBy ? ` · ${summary.lastReplyBy}` : ""}
        {summary.count > 1 ? ` · ${summary.count} replies` : ""}
      </span>
    </span>
  );
}
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Mail, Phone } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { DashboardTabs, EmptyState, Panel, StatCard, StatusBadge } from "@/components/dashboard/ui";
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
import { filterRequests, parseRequestQueue } from "@/components/dashboard/request-queues";
import { SERVICES, fieldLabel, serviceTitle } from "@/lib/service-request-fields";
import { postThreadMessage } from "@/lib/inbox.functions";
import { enquirySource } from "@/lib/enquiry-source";

const PLACEHOLDER_EMAIL = "chat-visitor@kingshippingtradings.com";

function realEmail(email: string | null | undefined) {
  return email && email !== PLACEHOLDER_EMAIL ? email : null;
}

const STATUSES = ["open", "in_progress", "waiting_customer", "closed"];
const PRIORITIES = ["low", "normal", "high", "urgent"];
const FOLLOW_UP_STAGES = [
  { id: "new", label: "Not followed up yet" },
  { id: "contacted", label: "Client contacted" },
  { id: "quote_sent", label: "Quote sent" },
  { id: "awaiting_documents", label: "Waiting on documents" },
  { id: "booked", label: "Booked / in progress" },
  { id: "resolved", label: "Resolved" },
  { id: "lost", label: "Closed — no longer proceeding" },
];

function stageLabel(id: string) {
  return FOLLOW_UP_STAGES.find((s) => s.id === id)?.label ?? id.replace(/_/g, " ");
}

export const Route = createFileRoute("/_authenticated/support")({
  validateSearch: (search: Record<string, unknown>) => ({ queue: parseRequestQueue(search["queue"]) }),
  head: () => ({
    meta: [
      { title: "Requests & Quotes — King Shipping Trading Workspace" },
      {
        name: "description",
        content:
          "Service request engine for customer support tickets, quotation requests and escalations.",
      },
      { property: "og:title", content: "Requests & Quotes — King Shipping Trading" },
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
  const { queue } = Route.useSearch();
  const navigate = Route.useNavigate();
  const [stageFilter, setStageFilter] = useState("all");
  const [openId, setOpenId] = useState<string | null>(null);
  const [serviceFilter, setServiceFilter] = useState("all");
  const [replyFilter, setReplyFilter] = useState("all");
  const [articleFilter, setArticleFilter] = useState("all");
  const [tab, setTab] = useState<"queue" | "follow" | "log" | "brochure">("queue");
  const [form, setForm] = useState({
    customer_id: "",
    service_type: "general",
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

  const { data: replyMessages = [] } = useQuery({
    queryKey: ["service-requests", "reply-messages"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("request_messages")
        .select("request_id, direction, channel, delivery_status, author_name, created_at")
        .in("direction", ["outbound", "inbound"]);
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
        customer_id: form.customer_id || null,
        service_type: form.service_type,
        subject: form.subject.trim(),
        description: form.description.trim() || null,
        priority: form.priority,
        source: "staff",
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Request logged");
      setTab("queue");
      setForm({
        customer_id: "",
        service_type: "general",
        subject: "",
        description: "",
        priority: "normal",
      });
      void queryClient.invalidateQueries({ queryKey: ["service-requests"] });
      void queryClient.invalidateQueries({ queryKey: ["overview"] });
      void queryClient.invalidateQueries({ queryKey: ["inbox-requests"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const patchRequest = useMutation({
    mutationFn: async (input: {
      id: string;
      status?: string;
      priority?: string;
      follow_up_stage?: string;
      follow_up_note?: string | null;
      follow_up_due?: string | null;
    }) => {
      const { id, ...patch } = input;
      const touchesFollowUp =
        "follow_up_stage" in patch || "follow_up_note" in patch || "follow_up_due" in patch;
      if (touchesFollowUp) Object.assign(patch, { follow_up_at: new Date().toISOString() });
      const { error } = await supabase.from("service_requests").update(patch).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["service-requests"] });
      void queryClient.invalidateQueries({ queryKey: ["overview"] });
      void queryClient.invalidateQueries({ queryKey: ["inbox-requests"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const replySummaries = useMemo(() => {
    const byRequest = new Map<string, ReplyMessage[]>();
    for (const m of replyMessages) {
      const list = byRequest.get(m.request_id) ?? [];
      list.push(m);
      byRequest.set(m.request_id, list);
    }
    const out = new Map<string, ReplySummary>();
    for (const [id, list] of byRequest) out.set(id, replyStatus(list));
    return out;
  }, [replyMessages]);

  const articles = new Map<string, string>();
  for (const request of requests) {
    const details = request.details as Record<string, unknown> | null;
    if (enquirySource(request).division === "Blog" && typeof details?.["blog_post_id"] === "string" && typeof details["blog_title"] === "string") {
      articles.set(details["blog_post_id"], details["blog_title"]);
    }
  }
  const visible = filterRequests(requests, queue, serviceFilter, stageFilter).filter((r) => {
    const details = r.details as Record<string, unknown> | null;
    return articleFilter === "all" || (enquirySource(r).division === "Blog" && (articleFilter === "blog" || details?.["blog_post_id"] === articleFilter));
  }).filter(
    (r) => replyFilter === "all" || (replySummaries.get(r.id)?.state ?? "not_replied") === replyFilter,
  );

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-display text-2xl sm:text-3xl">REQUESTS &amp; QUOTES</h1>
        <p className="text-sm text-muted-foreground">
          Customer enquiries, website quotes and chat handovers.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="All requests" value={String(requests.length)} />
        <StatCard label="Open" value={String(requests.filter((r) => r.status === "open").length)} />
        <StatCard
          label="From website"
          value={String(requests.filter((r) => r.source === "website").length)}
        />
        <StatCard
          label="High / urgent"
          value={String(
            requests.filter((r) => r.priority === "high" || r.priority === "urgent").length,
          )}
          tone="negative"
        />
      </div>

      <DashboardTabs
        value={tab}
        onChange={setTab}
        tabs={[
          { id: "queue" as const, label: "Request queue", hint: "Enquiries, quotes & replies" },
          { id: "follow" as const, label: "Follow-ups", hint: "Who you've replied to" },
          { id: "brochure" as const, label: "Brochure activity", hint: "Pop-up views & downloads" },
          { id: "log" as const, label: "Log a request or quote", hint: "Add one by hand" },
        ]}
      />

      {tab === "brochure" && <BrochureActivity />}

      {tab === "follow" && (
        <div className="grid gap-4 lg:grid-cols-3">
          {([
            ["not_replied", "Not replied yet", "No email sent to the client"],
            ["awaiting_staff", "Client replied", "Waiting for your answer"],
            ["replied", "Replied", "You've answered — track the outcome"],
          ] as const).map(([state, title, hint]) => {
            const items = requests.filter((r) => (replySummaries.get(r.id)?.state ?? "not_replied") === state && r.follow_up_stage !== "resolved" && r.follow_up_stage !== "lost");
            return (
              <Panel key={state} title={`${title} (${items.length})`}>
                <p className="-mt-2 mb-3 text-xs text-muted-foreground">{hint}</p>
                {items.length === 0 ? <EmptyState message="Nothing here — all caught up." /> : (
                  <ul className="space-y-3">
                    {items.map((r) => {
                      const src = enquirySource(r);
                      const summary = replySummaries.get(r.id) ?? replyStatus([]);
                      return (
                        <li key={r.id} className="border border-border p-3">
                          <div className="flex items-start justify-between gap-2">
                            <p className="min-w-0 text-sm font-semibold">{r.subject}</p>
                            <span className="shrink-0 text-xs text-muted-foreground">{r.request_number}</span>
                          </div>
                          <p className="mt-1 text-xs text-muted-foreground">
                            {r.contact_name ?? r.customers?.company_name ?? "Unknown"} · {src.division}{src.service ? ` · ${src.service}` : ""}
                          </p>
                          <p className="text-xs text-muted-foreground">Received {new Date(r.created_at).toLocaleDateString(undefined, { day: "numeric", month: "short" })}</p>
                          {state !== "not_replied" && <div className="mt-2"><ReplyBadge summary={summary} /></div>}
                          <div className="mt-3 flex flex-wrap items-center gap-2">
                            <Select value={r.follow_up_stage ?? "new"} onValueChange={(v) => patchRequest.mutate({ id: r.id, follow_up_stage: v })}>
                              <SelectTrigger className="h-8 w-full text-xs sm:w-56"><SelectValue /></SelectTrigger>
                              <SelectContent>
                                {FOLLOW_UP_STAGES.map((s) => <SelectItem key={s.id} value={s.id}>{s.label}</SelectItem>)}
                              </SelectContent>
                            </Select>
                            <Button size="sm" variant="outline" className="h-8" onClick={() => { setTab("queue"); setOpenId(r.id); }}>View &amp; reply</Button>
                          </div>
                          {r.follow_up_at && <p className="mt-2 text-xs text-muted-foreground">Status updated {new Date(r.follow_up_at).toLocaleString(undefined, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</p>}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </Panel>
            );
          })}
        </div>
      )}

      {tab === "queue" && (
      <Panel
        title="Request queue"

        action={
          <div className="flex flex-wrap gap-2">
          <Select value={queue} onValueChange={(value) => { setOpenId(null); void navigate({ search: { queue: parseRequestQueue(value) } }); }}>
            <SelectTrigger aria-label="Request source" className="h-9 w-48"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All sources</SelectItem>
              <SelectItem value="website">Website quotes</SelectItem>
              <SelectItem value="chatbot">Chat handovers</SelectItem>
              <SelectItem value="staff">Staff requests</SelectItem>
            </SelectContent>
          </Select>
          <Select value={stageFilter} onValueChange={setStageFilter}>
            <SelectTrigger aria-label="Follow-up stage" className="h-9 w-56"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All follow-up stages</SelectItem>
              {FOLLOW_UP_STAGES.map((stage) => <SelectItem key={stage.id} value={stage.id}>{stage.label}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={articleFilter} onValueChange={(value) => { setArticleFilter(value); setOpenId(null); }}>
            <SelectTrigger aria-label="Blog article filter" className="h-9 w-56"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All articles & services</SelectItem>
              <SelectItem value="blog">All blog enquiries</SelectItem>
              {[...articles].map(([id, title]) => <SelectItem key={id} value={id}>{title}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={replyFilter} onValueChange={setReplyFilter}>
            <SelectTrigger aria-label="Reply status" className="h-9 w-44"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Any reply status</SelectItem>
              <SelectItem value="not_replied">Not replied</SelectItem>
              <SelectItem value="replied">Replied</SelectItem>
              <SelectItem value="awaiting_staff">Awaiting you</SelectItem>
            </SelectContent>
          </Select>
          <Select value={serviceFilter} onValueChange={setServiceFilter}>
            <SelectTrigger aria-label="Service filter" className="h-9 w-56">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All services</SelectItem>
              {SERVICES.map((s) => (
                <SelectItem key={s.id} value={s.id}>
                  {s.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          </div>
        }
      >
        {isLoading ? (
          <EmptyState message="Loading requests…" />
        ) : visible.length === 0 ? (
          <EmptyState message="No service requests here yet." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[920px] text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs uppercase text-muted-foreground">
                  <th className="pb-2 pr-3">Request</th>
                  <th className="pb-2 pr-3">Service</th>
                  <th className="pb-2 pr-3">Source</th>
                  <th className="pb-2 pr-3">From</th>
                  <th className="pb-2 pr-3">Subject</th>
                  <th className="pb-2 pr-3">Priority</th>
                  <th className="pb-2 pr-3">Status</th>
                  <th className="pb-2 pr-3">Reply</th>
                  <th className="pb-2 pr-3">Owner</th>
                  <th className="pb-2" />
                </tr>
              </thead>
              <tbody>
                {visible.map((r) => {
                  const details = (r.details ?? {}) as Record<string, string>;
                  const detailEntries = Object.entries(details);
                  const contactEmail = realEmail(r.contact_email);
                  const origin = enquirySource(r);
                  return (
                    <Fragment key={r.id}>
                      <tr className="border-b border-border/60 align-top">
                        <td className="py-3 pr-3 font-bold">
                          {r.request_number}
                          <span className="block text-xs font-normal text-muted-foreground">
                            {new Date(r.created_at).toLocaleDateString()}
                          </span>
                        </td>
                        <td className="py-3 pr-3">
                          {origin.service}
                          <span className="block text-xs text-muted-foreground">
                            {r.source === "website"
                              ? "Website form"
                              : r.source === "chatbot"
                                ? "Chat handover"
                                : "Logged by staff"}
                          </span>
                        </td>
                        <td className="py-3 pr-3">
                          <span className="block font-semibold">{origin.division}</span>
                          <span className="block text-xs text-muted-foreground">{origin.channel}</span>
                          {origin.page && <a href={origin.page} target="_blank" rel="noreferrer" className="break-words text-xs text-primary hover:underline">{origin.page}</a>}
                        </td>
                        <td className="py-3 pr-3">
                          {r.customers?.company_name ?? r.contact_company ?? "—"}
                          {r.contact_name && (
                            <span className="block text-xs text-muted-foreground">
                              {r.contact_name}
                            </span>
                          )}
                        </td>
                        <td className="py-3 pr-3 max-w-xs">{r.subject}</td>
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
                          <span className="mt-1 block text-xs text-muted-foreground">
                            Follow-up: {stageLabel(r.follow_up_stage ?? "new")}
                          </span>
                        </td>
                        <td className="py-3 pr-3">
                          <ReplyBadge summary={replySummaries.get(r.id) ?? replyStatus([])} />
                        </td>
                        <td className="py-3 pr-3">
                          <ClaimButton
                            table="service_requests"
                            id={r.id}
                            assignedTo={r.assigned_to}
                            invalidate={["service-requests", "overview", "inbox-requests"]}
                          />
                        </td>
                        <td className="py-3">
                          <div className="flex items-center gap-1">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setOpenId(openId === r.id ? null : r.id)}
                            >
                              {openId === r.id ? "Hide" : "View & reply"}
                            </Button>
                            <DeleteButton
                              table="service_requests"
                              id={r.id}
                              label={`request ${r.request_number}`}
                              invalidate={["service-requests", "overview", "inbox-requests"]}
                              onDeleted={() => openId === r.id && setOpenId(null)}
                            />
                          </div>
                        </td>
                      </tr>
                      {openId === r.id && (
                        <tr className="border-b border-border/60 bg-muted/40">
                          <td colSpan={10} className="px-3 py-4">
                            <div className="grid gap-5 lg:grid-cols-3">
                              <div>
                                <p className="text-xs font-bold uppercase text-muted-foreground">
                                  Contact
                                </p>
                                <p className="mt-1 font-semibold">{r.contact_name ?? "—"}</p>
                                {r.contact_company && (
                                  <p className="text-sm text-muted-foreground">
                                    {r.contact_company}
                                  </p>
                                )}
                                {contactEmail && (
                                  <a
                                    href={`mailto:${contactEmail}`}
                                    className="mt-2 flex items-center gap-2 text-sm text-primary hover:underline"
                                  >
                                    <Mail className="size-3.5" /> {contactEmail}
                                  </a>
                                )}
                                {r.contact_phone && (
                                  <a
                                    href={`tel:${r.contact_phone}`}
                                    className="flex items-center gap-2 text-sm text-primary hover:underline"
                                  >
                                    <Phone className="size-3.5" /> {r.contact_phone}
                                  </a>
                                )}
                                {!contactEmail && !r.contact_phone && (
                                  <p className="mt-2 text-sm text-muted-foreground">
                                    The visitor did not leave contact details.
                                  </p>
                                )}
                              </div>
                              <div className="lg:col-span-2">
                                <p className="text-xs font-bold uppercase text-muted-foreground">
                                  {serviceTitle(r.service_type)} details
                                </p>
                                {detailEntries.length === 0 ? (
                                  <p className="mt-2 whitespace-pre-line text-sm">
                                    {r.description ?? "No further details provided."}
                                  </p>
                                ) : (
                                  <dl className="mt-2 grid gap-2 sm:grid-cols-2">
                                    {detailEntries.map(([key, value]) => (
                                      <div key={key} className="border border-border bg-card p-3">
                                        <dt className="text-xs uppercase text-muted-foreground">
                                          {fieldLabel(r.service_type, key)}
                                        </dt>
                                        <dd className="text-sm font-medium whitespace-pre-line">
                                          {value}
                                        </dd>
                                      </div>
                                    ))}
                                  </dl>
                                )}
                              </div>
                              <div className="lg:col-span-3">
                                <FollowUpEditor
                                  request={r}
                                  saving={patchRequest.isPending}
                                  onSave={(patch) => patchRequest.mutate({ id: r.id, ...patch })}
                                />
                              </div>
                              <div className="lg:col-span-3">
                                <RequestReplyHistory requestId={r.id} />
                                {contactEmail ? (
                                  <RequestReplyForm
                                    requestId={r.id}
                                    requestNumber={r.request_number}
                                    serviceType={r.service_type}
                                    contactEmail={contactEmail}
                                  />
                                ) : (
                                  <p className="border border-dashed border-border p-3 text-sm text-muted-foreground">
                                    No email address on this request — reply by phone
                                    {r.contact_phone ? ` (${r.contact_phone})` : ""} or ask the
                                    visitor for an email address.
                                  </p>
                                )}
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
      )}

      {tab === "log" && (
      <Panel title="Log a request or quote">
        <form
          className="grid gap-3 sm:grid-cols-2"
          onSubmit={(e) => {
            e.preventDefault();
            createRequest.mutate();
          }}
        >
          <div className="space-y-1.5">
            <Label>Service</Label>
            <Select
              value={form.service_type}
              onValueChange={(service_type) => setForm({ ...form, service_type })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SERVICES.map((s) => (
                  <SelectItem key={s.id} value={s.id}>
                    {s.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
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
              maxLength={200}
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
              maxLength={2000}
            />
          </div>
          <div className="sm:col-span-2">
            <Button type="submit" disabled={createRequest.isPending}>
              {createRequest.isPending ? "Saving…" : "Log request"}
            </Button>
          </div>
        </form>
      </Panel>
      )}
     </div>
  );
}

type FollowUpPatch = {
  status?: string;
  follow_up_stage?: string;
  follow_up_note?: string | null;
  follow_up_due?: string | null;
};

type FollowUpRequest = {
  id: string;
  follow_up_stage?: string | null;
  follow_up_note?: string | null;
  follow_up_due?: string | null;
  follow_up_at?: string | null;
};

function FollowUpEditor({
  request,
  saving,
  onSave,
}: {
  request: FollowUpRequest;
  saving: boolean;
  onSave: (patch: FollowUpPatch) => void;
}) {
  const [stage, setStage] = useState(request.follow_up_stage ?? "new");
  const [note, setNote] = useState(request.follow_up_note ?? "");
  const [due, setDue] = useState(request.follow_up_due ?? "");

  return (
    <div className="border border-border bg-card p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-bold uppercase text-muted-foreground">Follow-up</p>
        {request.follow_up_at && (
          <p className="text-xs text-muted-foreground">
            Last updated {new Date(request.follow_up_at).toLocaleString()}
          </p>
        )}
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-1.5">
          <Label>Stage</Label>
          <Select value={stage} onValueChange={setStage}>
            <SelectTrigger className="h-9">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {FOLLOW_UP_STAGES.map((s) => (
                <SelectItem key={s.id} value={s.id}>
                  {s.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label>Next follow-up date</Label>
          <Input type="date" value={due} onChange={(e) => setDue(e.target.value)} className="h-9" />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label>What happened</Label>
          <Textarea
            value={note}
            rows={2}
            maxLength={2000}
            placeholder="Called the client, quote to follow…"
            onChange={(e) => setNote(e.target.value)}
          />
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button
          size="sm"
          disabled={saving}
          onClick={() =>
            onSave({
              follow_up_stage: stage,
              follow_up_note: note.trim() || null,
              follow_up_due: due || null,
            })
          }
        >
          {saving ? "Saving…" : "Save follow-up"}
        </Button>
        <Button
          size="sm"
          variant="outline"
          disabled={saving}
          onClick={() => {
            setStage("resolved");
            onSave({
              status: "closed",
              follow_up_stage: "resolved",
              follow_up_note: note.trim() || null,
              follow_up_due: null,
            });
          }}
        >
          Mark resolved &amp; close
        </Button>
      </div>
    </div>
  );
}

function RequestReplyForm({
  requestId,
  requestNumber,
  serviceType,
  contactEmail,
}: {
  requestId: string;
  requestNumber: string;
  serviceType: string;
  contactEmail: string;
}) {
  const queryClient = useQueryClient();
  const sendReply = useServerFn(postThreadMessage);
  const [subject, setSubject] = useState(
    `Your request ${requestNumber} — ${serviceTitle(serviceType)}`,
  );
  const [message, setMessage] = useState("");
  const [stage, setStage] = useState("contacted");

  const mutation = useMutation({
    mutationFn: async () =>
      sendReply({
        data: { request_id: requestId, kind: "email", subject, body: message, follow_up_stage: stage },
      }),
    onSuccess: (result) => {
      if (result.ok) {
        toast.success(result.message);
        setMessage("");
        void queryClient.invalidateQueries({ queryKey: ["service-requests"] });
        void queryClient.invalidateQueries({ queryKey: ["overview"] });
        void queryClient.invalidateQueries({ queryKey: ["inbox-requests"] });
        void queryClient.invalidateQueries({ queryKey: ["request-thread", requestId] });
      } else {
        toast.error(result.message);
      }
    },
    onError: (error: Error) => toast.error(error.message),
  });

  return (
    <form
      className="space-y-3 border border-border bg-card p-4"
      onSubmit={(e) => {
        e.preventDefault();
        mutation.mutate();
      }}
    >
      <p className="text-xs font-bold uppercase text-muted-foreground">
        Reply to {contactEmail} from ops@kingshippingtradings.com
      </p>
      <div className="space-y-1.5">
        <Label htmlFor={`subject-${requestId}`}>Subject</Label>
        <Input
          id={`subject-${requestId}`}
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          maxLength={200}
          minLength={3}
          required
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor={`message-${requestId}`}>Message</Label>
        <Textarea
          id={`message-${requestId}`}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          rows={5}
          maxLength={6000}
          minLength={10}
          placeholder="Write your reply to this visitor…"
          required
        />
      </div>
      <div className="space-y-1.5">
        <Label>Mark follow-up as</Label>
        <Select value={stage} onValueChange={setStage}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            {FOLLOW_UP_STAGES.map((item) => <SelectItem key={item.id} value={item.id}>{item.label}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      <Button type="submit" disabled={mutation.isPending}>
        <Mail aria-hidden />{mutation.isPending ? "Sending…" : "Email client"}
      </Button>
    </form>
  );
}

function RequestReplyHistory({ requestId }: { requestId: string }) {
  const { data: messages = [], isError } = useQuery({
    queryKey: ["request-thread", requestId],
    queryFn: async () => {
      const { data, error } = await supabase.from("request_messages").select("id, body, subject, direction, author_name, delivery_status, created_at").eq("request_id", requestId).order("created_at", { ascending: true });
      if (error) throw error;
      return data;
    },
  });
  return <section aria-label="Enquiry conversation" className="mb-4 space-y-3">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h3 className="text-xs font-bold uppercase text-muted-foreground">Conversation</h3>
      <ReplyBadge summary={replyStatus(messages)} />
    </div>
    {isError && <p role="alert" className="text-sm text-destructive">Could not load previous replies.</p>}
    {messages.map((message) => <article key={message.id} className="border-l-2 border-primary pl-4">
      <p className="text-xs text-muted-foreground">{message.author_name ?? "Team"} · {new Date(message.created_at).toLocaleString()} · {message.delivery_status}</p>
      {message.subject && <p className="mt-1 font-semibold">{message.subject}</p>}
      <p className="mt-1 whitespace-pre-wrap break-words text-sm">{message.body}</p>
    </article>)}
  </section>;
}
