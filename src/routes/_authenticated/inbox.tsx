import { useEffect, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import {
  Inbox as InboxIcon,
  Mail,
  MessageSquare,
  NotebookPen,
  Phone,
  Ship,
  Clock3,
} from "lucide-react";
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
import { cn } from "@/lib/utils";
import { fieldLabel, serviceTitle } from "@/lib/service-request-fields";
import { postThreadMessage } from "@/lib/inbox.functions";

const STATUSES = ["open", "in_progress", "waiting_customer", "closed"];
const FOLLOW_UP_STAGES = [
  { id: "new", label: "Not followed up yet" },
  { id: "contacted", label: "Client contacted" },
  { id: "quote_sent", label: "Quote sent" },
  { id: "awaiting_documents", label: "Waiting on documents" },
  { id: "booked", label: "Booked / in progress" },
  { id: "resolved", label: "Resolved" },
  { id: "lost", label: "Closed — no longer proceeding" },
];

const PLACEHOLDER_EMAIL = "chat-visitor@kingshippingtradings.com";

type RequestRow = {
  id: string;
  request_number: string;
  service_type: string;
  subject: string;
  description: string | null;
  status: string;
  priority: string;
  source: string;
  created_at: string;
  contact_name: string | null;
  contact_email: string | null;
  contact_phone: string | null;
  contact_company: string | null;
  follow_up_stage: string | null;
  follow_up_note: string | null;
  follow_up_at: string | null;
  details: Record<string, string> | null;
};

type ThreadMessage = {
  id: string;
  request_id: string;
  direction: string;
  channel: string;
  subject: string | null;
  body: string;
  to_email: string | null;
  author_name: string | null;
  delivery_status: string;
  created_at: string;
};

type Kind = "booking" | "quote" | "handover" | "support";

function kindOf(row: RequestRow): Kind {
  if (row.source === "chatbot") return "handover";
  if (/^(Shipment|Maritime) booking /i.test(row.subject)) return "booking";
  if (row.source === "website") return "quote";
  return "support";
}

const KIND_LABEL: Record<Kind, string> = {
  booking: "Booking",
  quote: "Quote request",
  handover: "Chat handover",
  support: "Support request",
};

function realEmail(email: string | null) {
  if (!email || email === PLACEHOLDER_EMAIL) return null;
  return email;
}

function stageLabel(id: string) {
  return FOLLOW_UP_STAGES.find((s) => s.id === id)?.label ?? id.replace(/_/g, " ");
}

export const Route = createFileRoute("/_authenticated/inbox")({
  head: () => ({
    meta: [
      { title: "Ops Inbox — King Shipping Trading Workspace" },
      {
        name: "description",
        content:
          "Every support request, quote and booking as its own thread, with replies, internal notes and status.",
      },
      { property: "og:title", content: "Ops Inbox — King Shipping Trading" },
      {
        property: "og:description",
        content: "One thread per request, with replies and status in one place.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: InboxPage,
});

function InboxPage() {
  const queryClient = useQueryClient();
  const [kindFilter, setKindFilter] = useState<"all" | Kind>("all");
  const [statusFilter, setStatusFilter] = useState<"open" | "all">("open");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const { data: requests = [], isLoading } = useQuery({
    queryKey: ["inbox-requests"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("service_requests")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(500);
      if (error) throw error;
      return data as unknown as RequestRow[];
    },
    refetchInterval: 45000,
  });

  useEffect(() => {
    const channel = supabase
      .channel("ops-inbox")
      .on("postgres_changes", { event: "*", schema: "public", table: "service_requests" }, () => {
        void queryClient.invalidateQueries({ queryKey: ["inbox-requests"] });
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "request_messages" }, () => {
        void queryClient.invalidateQueries({ queryKey: ["thread-messages"] });
      })
      .subscribe();
    return () => {
      void supabase.removeChannel(channel);
    };
  }, [queryClient]);

  const visible = useMemo(() => {
    const term = search.trim().toLowerCase();
    return requests.filter((r) => {
      if (kindFilter !== "all" && kindOf(r) !== kindFilter) return false;
      if (statusFilter === "open" && r.status === "closed") return false;
      if (!term) return true;
      return [r.request_number, r.subject, r.contact_name, r.contact_company, r.contact_email]
        .filter(Boolean)
        .some((field) => String(field).toLowerCase().includes(term));
    });
  }, [requests, kindFilter, statusFilter, search]);

  const selected = useMemo(
    () => visible.find((r) => r.id === selectedId) ?? visible[0] ?? null,
    [visible, selectedId],
  );

  const openCount = requests.filter((r) => r.status !== "closed").length;
  const unanswered = requests.filter(
    (r) => r.status !== "closed" && (r.follow_up_stage ?? "new") === "new",
  ).length;
  const bookings = requests.filter((r) => kindOf(r) === "booking" && r.status !== "closed").length;
  const handovers = requests.filter((r) => kindOf(r) === "handover" && r.status !== "closed").length;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-display text-2xl sm:text-3xl">OPS INBOX</h1>
        <p className="text-sm text-muted-foreground">
          Every support request, quote and booking as its own thread — replies, internal notes and
          status in one place.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Open threads"
          value={String(openCount)}
          icon={<InboxIcon className="h-4 w-4" />}
        />
        <StatCard
          label="Awaiting first reply"
          value={String(unanswered)}
          icon={<Clock3 className="h-4 w-4" />}
          {...(unanswered ? { tone: "negative" as const } : {})}
        />
        <StatCard label="Open bookings" value={String(bookings)} icon={<Ship className="h-4 w-4" />} />
        <StatCard
          label="Chat handovers"
          value={String(handovers)}
          icon={<MessageSquare className="h-4 w-4" />}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
        <Panel
          title="Threads"
          description={`${visible.length} shown`}
          className="h-fit"
          action={
            <Select
              value={statusFilter}
              onValueChange={(v) => setStatusFilter(v as "open" | "all")}
            >
              <SelectTrigger className="h-8 w-28">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="open">Open</SelectItem>
                <SelectItem value="all">All</SelectItem>
              </SelectContent>
            </Select>
          }
        >
          <div className="space-y-3">
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search reference, client or subject…"
              className="h-9"
            />
            <div className="flex flex-wrap gap-1.5">
              {(["all", "support", "quote", "booking", "handover"] as const).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setKindFilter(k)}
                  className={cn(
                    "rounded border border-border px-2.5 py-1 text-xs font-bold uppercase tracking-wide",
                    kindFilter === k
                      ? "bg-primary text-primary-foreground"
                      : "bg-card text-muted-foreground hover:bg-muted",
                  )}
                >
                  {k === "all" ? "All" : KIND_LABEL[k]}
                </button>
              ))}
            </div>

            {isLoading ? (
              <EmptyState message="Loading threads…" />
            ) : visible.length === 0 ? (
              <EmptyState message="Nothing in this view." />
            ) : (
              <ul className="max-h-[32rem] space-y-2 overflow-y-auto pr-1">
                {visible.map((r) => (
                  <li key={r.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedId(r.id)}
                      className={cn(
                        "w-full border border-border bg-card p-3 text-left transition-colors hover:bg-muted/60",
                        selected?.id === r.id && "border-primary bg-muted/60",
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold">{r.request_number}</span>
                        <span className="text-xs text-muted-foreground">
                          {new Date(r.created_at).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="mt-1 line-clamp-2 text-sm font-medium">{r.subject}</p>
                      <p className="text-xs text-muted-foreground">
                        {KIND_LABEL[kindOf(r)]} ·{" "}
                        {r.contact_company ?? r.contact_name ?? "Unnamed client"}
                      </p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                        <StatusBadge value={r.status} />
                        <span className="text-xs text-muted-foreground">
                          {stageLabel(r.follow_up_stage ?? "new")}
                        </span>
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Panel>

        {selected ? (
          <Thread key={selected.id} request={selected} />
        ) : (
          <Panel title="Thread">
            <EmptyState message="Pick a thread on the left to open it." />
          </Panel>
        )}
      </div>
    </div>
  );
}

function Thread({ request }: { request: RequestRow }) {
  const queryClient = useQueryClient();
  const contactEmail = realEmail(request.contact_email);

  const { data: messages = [] } = useQuery({
    queryKey: ["thread-messages", request.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("request_messages")
        .select("*")
        .eq("request_id", request.id)
        .order("created_at", { ascending: true });
      if (error) throw error;
      return data as unknown as ThreadMessage[];
    },
  });

  const patchRequest = useMutation({
    mutationFn: async (patch: { status?: string; follow_up_stage?: string }) => {
      const { error } = await supabase
        .from("service_requests")
        .update({ ...patch, follow_up_at: new Date().toISOString() })
        .eq("id", request.id);
      if (error) throw error;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["inbox-requests"] });
      void queryClient.invalidateQueries({ queryKey: ["service-requests"] });
      void queryClient.invalidateQueries({ queryKey: ["quote-requests"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  return (
    <Panel
      title={`${request.request_number} · ${KIND_LABEL[kindOf(request)]}`}
      description={request.subject}
      action={
        <div className="flex flex-wrap items-center gap-2">
          <Select value={request.status} onValueChange={(status) => patchRequest.mutate({ status })}>
            <SelectTrigger className="h-8 w-36">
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
          <Select
            value={request.follow_up_stage ?? "new"}
            onValueChange={(follow_up_stage) => patchRequest.mutate({ follow_up_stage })}
          >
            <SelectTrigger className="h-8 w-52">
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
      }
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center gap-4 border border-border bg-muted/40 p-3 text-sm">
          <span className="font-medium">{request.contact_name ?? "Unnamed client"}</span>
          {request.contact_company && (
            <span className="text-muted-foreground">{request.contact_company}</span>
          )}
          {contactEmail && (
            <a
              href={`mailto:${contactEmail}`}
              className="flex items-center gap-1.5 text-primary hover:underline"
            >
              <Mail className="size-3.5" /> {contactEmail}
            </a>
          )}
          {request.contact_phone && (
            <a
              href={`tel:${request.contact_phone}`}
              className="flex items-center gap-1.5 text-primary hover:underline"
            >
              <Phone className="size-3.5" /> {request.contact_phone}
            </a>
          )}
          {!contactEmail && !request.contact_phone && (
            <span className="text-muted-foreground">No contact details on this request.</span>
          )}
        </div>

        <div className="space-y-3">
          <p className="text-xs font-bold uppercase text-muted-foreground">Conversation</p>

          <article className="border-l-4 border-l-primary bg-muted/40 p-4">
            <p className="text-xs text-muted-foreground">
              {request.contact_name ?? "Client"} · {new Date(request.created_at).toLocaleString()} ·{" "}
              {serviceTitle(request.service_type)}
            </p>
            {request.details && Object.keys(request.details).length > 0 ? (
              <dl className="mt-2 grid gap-2 sm:grid-cols-2">
                {Object.entries(request.details).map(([key, value]) => (
                  <div key={key} className="border border-border bg-card p-3">
                    <dt className="text-xs uppercase text-muted-foreground">
                      {fieldLabel(request.service_type, key)}
                    </dt>
                    <dd className="whitespace-pre-line text-sm font-medium">{value}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p className="mt-2 whitespace-pre-line text-sm">
                {request.description ?? "No further details provided."}
              </p>
            )}
          </article>

          {messages.map((m) => (
            <article
              key={m.id}
              className={cn(
                "border p-4",
                m.direction === "outbound"
                  ? "border-border bg-card"
                  : m.direction === "note"
                    ? "border-dashed border-border bg-muted/30"
                    : "border-l-4 border-l-primary bg-muted/40",
              )}
            >
              <p className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <span className="font-bold uppercase tracking-wide">
                  {m.direction === "outbound"
                    ? `Sent by ${m.author_name ?? "team"}`
                    : m.direction === "note"
                      ? `Internal note — ${m.author_name ?? "team"}`
                      : "From the client"}
                </span>
                <span>· {m.channel}</span>
                <span>· {new Date(m.created_at).toLocaleString()}</span>
              </p>
              {m.subject && <p className="mt-1.5 text-sm font-semibold">{m.subject}</p>}
              <p className="mt-1 whitespace-pre-line text-sm">{m.body}</p>
              {m.to_email && (
                <p className="mt-2 text-xs text-muted-foreground">To {m.to_email}</p>
              )}
            </article>
          ))}
        </div>

        <Composer request={request} contactEmail={contactEmail} />

        {request.follow_up_note && (
          <div>
            <p className="text-xs font-bold uppercase text-muted-foreground">Activity log</p>
            <p className="mt-1 whitespace-pre-line text-xs text-muted-foreground">
              {request.follow_up_note}
            </p>
          </div>
        )}
      </div>
    </Panel>
  );
}

function Composer({
  request,
  contactEmail,
}: {
  request: RequestRow;
  contactEmail: string | null;
}) {
  const queryClient = useQueryClient();
  const send = useServerFn(postThreadMessage);
  const [mode, setMode] = useState<"email" | "note" | "inbound">(contactEmail ? "email" : "note");
  const [subject, setSubject] = useState(
    `Your request ${request.request_number} — ${serviceTitle(request.service_type)}`,
  );
  const [body, setBody] = useState("");
  const [stage, setStage] = useState("contacted");

  const mutation = useMutation({
    mutationFn: async () =>
      send({
        data: {
          request_id: request.id,
          kind: mode,
          body,
          ...(mode === "email" ? { subject, follow_up_stage: stage } : {}),
        },
      }),
    onSuccess: (result) => {
      if (!result.ok) {
        toast.error(result.message);
        return;
      }
      toast.success(result.message);
      setBody("");
      void queryClient.invalidateQueries({ queryKey: ["thread-messages", request.id] });
      void queryClient.invalidateQueries({ queryKey: ["inbox-requests"] });
      void queryClient.invalidateQueries({ queryKey: ["service-requests"] });
      void queryClient.invalidateQueries({ queryKey: ["quote-requests"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const MODES = [
    { id: "email" as const, label: "Reply by email", icon: Mail },
    { id: "note" as const, label: "Internal note", icon: NotebookPen },
    { id: "inbound" as const, label: "Log client message", icon: Phone },
  ];

  return (
    <form
      className="space-y-3 border border-border bg-card p-4"
      onSubmit={(e) => {
        e.preventDefault();
        mutation.mutate();
      }}
    >
      <div className="flex flex-wrap gap-1.5">
        {MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => setMode(m.id)}
            className={cn(
              "flex items-center gap-1.5 rounded border border-border px-2.5 py-1 text-xs font-bold uppercase tracking-wide",
              mode === m.id
                ? "bg-primary text-primary-foreground"
                : "bg-card text-muted-foreground hover:bg-muted",
            )}
          >
            <m.icon className="size-3.5" /> {m.label}
          </button>
        ))}
      </div>

      {mode === "email" && (
        <>
          <div className="space-y-1.5">
            <Label htmlFor={`inbox-subject-${request.id}`}>Subject</Label>
            <Input
              id={`inbox-subject-${request.id}`}
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              maxLength={200}
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label>Mark follow-up as</Label>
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
        </>
      )}

      <div className="space-y-1.5">
        <Label htmlFor={`inbox-body-${request.id}`}>
          {mode === "email"
            ? "Message"
            : mode === "note"
              ? "Note for the team (not sent to the client)"
              : "What the client told you"}
        </Label>
        <Textarea
          id={`inbox-body-${request.id}`}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          rows={6}
          maxLength={6000}
          required
        />
      </div>

      <p className="text-xs text-muted-foreground">
        {mode === "email"
          ? contactEmail
            ? `Sends from ops@kingshippingtradings.com to ${contactEmail}.`
            : "No email address on this request — reply by phone or log a note instead."
          : "Saved on this thread only."}
      </p>

      <Button type="submit" disabled={mutation.isPending || (mode === "email" && !contactEmail)}>
        {mutation.isPending
          ? "Saving…"
          : mode === "email"
            ? "Send reply"
            : mode === "note"
              ? "Add note"
              : "Log message"}
      </Button>
    </form>
  );
}
