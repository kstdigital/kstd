import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { CircleDollarSign, Clock3, Mail, MailQuestion, Phone, Send } from "lucide-react";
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
import { fieldLabel, serviceTitle } from "@/lib/service-request-fields";
import { replyToQuoteRequest } from "@/lib/quotes.functions";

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

function stageLabel(id: string) {
  return FOLLOW_UP_STAGES.find((s) => s.id === id)?.label ?? id.replace(/_/g, " ");
}

export const Route = createFileRoute("/_authenticated/quotes")({
  head: () => ({
    meta: [
      { title: "Quote Requests — King Shipping Trading Workspace" },
      {
        name: "description",
        content:
          "Every quote request submitted through the website, with status, follow-up stage and a direct email reply from ops@.",
      },
      { property: "og:title", content: "Quote Requests — King Shipping Trading" },
      {
        property: "og:description",
        content: "Track and reply to website quote requests in one place.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: QuotesPage,
});

type QuoteRow = {
  id: string;
  request_number: string;
  service_type: string;
  subject: string;
  description: string | null;
  status: string;
  priority: string;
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

function QuotesPage() {
  const queryClient = useQueryClient();
  const [openId, setOpenId] = useState<string | null>(null);
  const [stageFilter, setStageFilter] = useState("all");

  const { data: quotes = [], isLoading } = useQuery({
    queryKey: ["quote-requests"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("service_requests")
        .select("*")
        .eq("source", "website")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as unknown as QuoteRow[];
    },
  });

  const patchQuote = useMutation({
    mutationFn: async (input: { id: string; status?: string; follow_up_stage?: string }) => {
      const { id, ...patch } = input;
      if ("follow_up_stage" in patch) {
        Object.assign(patch, { follow_up_at: new Date().toISOString() });
      }
      const { error } = await supabase.from("service_requests").update(patch).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["quote-requests"] });
      void queryClient.invalidateQueries({ queryKey: ["service-requests"] });
      void queryClient.invalidateQueries({ queryKey: ["overview"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const visible = useMemo(
    () =>
      stageFilter === "all"
        ? quotes
        : quotes.filter((q) => (q.follow_up_stage ?? "new") === stageFilter),
    [quotes, stageFilter],
  );

  const awaiting = quotes.filter((q) => (q.follow_up_stage ?? "new") === "new").length;
  const quoted = quotes.filter((q) => q.follow_up_stage === "quote_sent").length;
  const won = quotes.filter((q) => q.follow_up_stage === "booked").length;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-display text-2xl sm:text-3xl">QUOTE REQUESTS</h1>
        <p className="text-sm text-muted-foreground">
          Every “Get a quote” submission from the website — with the client’s answers, a status and a
          direct reply from ops@kingshippingtradings.com.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Quote requests"
          value={String(quotes.length)}
          icon={<MailQuestion className="h-4 w-4" />}
        />
        <StatCard
          label="Awaiting first contact"
          value={String(awaiting)}
          icon={<Clock3 className="h-4 w-4" />}
          {...(awaiting ? { tone: "negative" as const } : {})}
        />
        <StatCard
          label="Quotes sent"
          value={String(quoted)}
          icon={<CircleDollarSign className="h-4 w-4" />}
        />
        <StatCard label="Booked" value={String(won)} icon={<Send className="h-4 w-4" />} />
      </div>

      <Panel
        title="Requests from the website"
        description="Open a request to see the client's answers and send them a reply by email."
        action={
          <Select value={stageFilter} onValueChange={setStageFilter}>
            <SelectTrigger className="h-9 w-60">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All follow-up stages</SelectItem>
              {FOLLOW_UP_STAGES.map((s) => (
                <SelectItem key={s.id} value={s.id}>
                  {s.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        }
      >
        {isLoading ? (
          <EmptyState message="Loading quote requests…" />
        ) : visible.length === 0 ? (
          <EmptyState message="No quote requests here yet." />
        ) : (
          <div className="space-y-3">
            {visible.map((q) => (
              <article key={q.id} className="border border-border bg-card">
                <div className="flex flex-wrap items-start justify-between gap-3 p-4">
                  <div className="min-w-0">
                    <p className="font-bold">
                      {q.request_number}
                      <span className="ml-2 text-xs font-normal text-muted-foreground">
                        {new Date(q.created_at).toLocaleString()}
                      </span>
                    </p>
                    <p className="mt-1 text-sm font-medium">{q.subject}</p>
                    <p className="text-xs text-muted-foreground">
                      {serviceTitle(q.service_type)} ·{" "}
                      {q.contact_company ?? q.contact_name ?? "Unnamed client"}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-4 text-xs">
                      {q.contact_email && (
                        <a
                          href={`mailto:${q.contact_email}`}
                          className="flex items-center gap-1.5 text-primary hover:underline"
                        >
                          <Mail className="size-3.5" /> {q.contact_email}
                        </a>
                      )}
                      {q.contact_phone && (
                        <a
                          href={`tel:${q.contact_phone}`}
                          className="flex items-center gap-1.5 text-primary hover:underline"
                        >
                          <Phone className="size-3.5" /> {q.contact_phone}
                        </a>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <div className="space-y-1">
                      <Select
                        value={q.status}
                        onValueChange={(status) => patchQuote.mutate({ id: q.id, status })}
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
                      <StatusBadge value={q.status} />
                    </div>
                    <Select
                      value={q.follow_up_stage ?? "new"}
                      onValueChange={(follow_up_stage) =>
                        patchQuote.mutate({ id: q.id, follow_up_stage })
                      }
                    >
                      <SelectTrigger className="h-8 w-56">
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
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setOpenId(openId === q.id ? null : q.id)}
                    >
                      {openId === q.id ? "Hide" : "Open & reply"}
                    </Button>
                  </div>
                </div>

                {openId === q.id && (
                  <div className="grid gap-5 border-t border-border bg-muted/40 p-4 lg:grid-cols-2">
                    <div>
                      <p className="text-xs font-bold uppercase text-muted-foreground">
                        {serviceTitle(q.service_type)} details
                      </p>
                      {q.details && Object.keys(q.details).length > 0 ? (
                        <dl className="mt-2 grid gap-2 sm:grid-cols-2">
                          {Object.entries(q.details).map(([key, value]) => (
                            <div key={key} className="border border-border bg-card p-3">
                              <dt className="text-xs uppercase text-muted-foreground">
                                {fieldLabel(q.service_type, key)}
                              </dt>
                              <dd className="whitespace-pre-line text-sm font-medium">{value}</dd>
                            </div>
                          ))}
                        </dl>
                      ) : (
                        <p className="mt-2 whitespace-pre-line text-sm">
                          {q.description ?? "No further details provided."}
                        </p>
                      )}
                      {q.follow_up_note && (
                        <div className="mt-4">
                          <p className="text-xs font-bold uppercase text-muted-foreground">
                            Follow-up history
                          </p>
                          <p className="mt-1 whitespace-pre-line text-sm text-muted-foreground">
                            {q.follow_up_note}
                          </p>
                        </div>
                      )}
                    </div>
                    <ReplyForm quote={q} />
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </Panel>
    </div>
  );
}

function ReplyForm({ quote }: { quote: QuoteRow }) {
  const queryClient = useQueryClient();
  const sendReply = useServerFn(replyToQuoteRequest);
  const [subject, setSubject] = useState(
    `Your request ${quote.request_number} — ${serviceTitle(quote.service_type)}`,
  );
  const [message, setMessage] = useState("");
  const [stage, setStage] = useState("quote_sent");

  const mutation = useMutation({
    mutationFn: async () =>
      sendReply({
        data: { request_id: quote.id, subject, message, follow_up_stage: stage },
      }),
    onSuccess: (result) => {
      if (result.ok) {
        toast.success(result.message);
        setMessage("");
        void queryClient.invalidateQueries({ queryKey: ["quote-requests"] });
        void queryClient.invalidateQueries({ queryKey: ["service-requests"] });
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
        Reply from ops@kingshippingtradings.com
      </p>
      <div className="space-y-1.5">
        <Label htmlFor={`subject-${quote.id}`}>Subject</Label>
        <Input
          id={`subject-${quote.id}`}
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          maxLength={200}
          required
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor={`message-${quote.id}`}>Message</Label>
        <Textarea
          id={`message-${quote.id}`}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          rows={7}
          maxLength={6000}
          placeholder="Write the quote or the next step for this client…"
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
      <p className="text-xs text-muted-foreground">
        Goes to {quote.contact_email ?? "— no email on this request"} · last follow-up{" "}
        {quote.follow_up_at
          ? new Date(quote.follow_up_at).toLocaleString()
          : stageLabel(quote.follow_up_stage ?? "new")}
      </p>
      <Button type="submit" disabled={mutation.isPending || !quote.contact_email}>
        {mutation.isPending ? "Sending…" : "Send reply"}
      </Button>
    </form>
  );
}
