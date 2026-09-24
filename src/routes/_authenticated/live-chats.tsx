import { useEffect, useMemo, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Bot, Headset, Search, Send, User } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { EmptyState, Panel } from "@/components/dashboard/ui";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { sendStaffChatMessage, updateVisitorChat } from "@/lib/visitor-chat.functions";

export const Route = createFileRoute("/_authenticated/live-chats")({
  head: () => ({
    meta: [
      { title: "Live Chats — King Shipping Trading Workspace" },
      { name: "description", content: "Every King Assist visitor conversation, with live team replies." },
      { property: "og:title", content: "Live Chats — King Shipping Trading" },
      { property: "og:description", content: "Read visitor chat threads and reply to visitors live." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: LiveChatsPage,
});

const STATUS: Record<string, { label: string; cls: string }> = {
  ai: { label: "AI", cls: "bg-info-soft text-primary" },
  staff: { label: "Staff joined", cls: "bg-success-soft text-foreground" },
  waiting: { label: "Waiting for team", cls: "bg-warning-soft text-foreground" },
  closed: { label: "Closed", cls: "bg-muted text-muted-foreground" },
};

function fmt(ts: string) {
  return new Date(ts).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
}

function LiveChatsPage() {
  const qc = useQueryClient();
  const [selected, setSelected] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [reply, setReply] = useState("");
  const endRef = useRef<HTMLDivElement | null>(null);
  const doAction = useServerFn(updateVisitorChat);
  const doSend = useServerFn(sendStaffChatMessage);

  const chats = useQuery({
    queryKey: ["visitor-chats"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("visitor_chats")
        .select("*")
        .order("last_message_at", { ascending: false })
        .limit(300);
      if (error) throw error;
      return data;
    },
  });

  const thread = useQuery({
    queryKey: ["visitor-chat", selected],
    enabled: !!selected,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("visitor_chat_messages")
        .select("*")
        .eq("chat_id", selected!)
        .order("created_at", { ascending: true });
      if (error) throw error;
      return data;
    },
  });

  useEffect(() => {
    const ch = supabase
      .channel("visitor-chats-live")
      .on("postgres_changes", { event: "*", schema: "public", table: "visitor_chats" }, () =>
        qc.invalidateQueries({ queryKey: ["visitor-chats"] }),
      )
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "visitor_chat_messages" }, () =>
        qc.invalidateQueries({ queryKey: ["visitor-chat"] }),
      )
      .subscribe();
    return () => {
      supabase.removeChannel(ch);
    };
  }, [qc]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [thread.data?.length]);

  const list = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (chats.data ?? []).filter(
      (c) => !q || c.email.toLowerCase().includes(q) || (c.name ?? "").toLowerCase().includes(q),
    );
  }, [chats.data, search]);
  const current = (chats.data ?? []).find((c) => c.id === selected) ?? null;

  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["visitor-chats"] });
    qc.invalidateQueries({ queryKey: ["visitor-chat"] });
  };

  const action = useMutation({
    mutationFn: (a: "join" | "hand_back" | "close") => doAction({ data: { chatId: selected!, action: a } }),
    onSuccess: refresh,
    onError: (e: Error) => toast.error(e.message),
  });
  const send = useMutation({
    mutationFn: () => doSend({ data: { chatId: selected!, content: reply.trim() } }),
    onSuccess: () => {
      setReply("");
      refresh();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl uppercase text-foreground">Live chats</h1>
        <p className="text-sm text-muted-foreground">
          Every King Assist conversation. Join a chat to reply to the visitor live.
        </p>
      </div>
      <div className="grid gap-4 lg:grid-cols-[340px_1fr]">
        <Panel title="Conversations">
          <div className="relative mb-3">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => setSearch(e.currentTarget.value)}
              placeholder="Search email or name"
              className="w-full rounded-md border border-border bg-background py-2 pl-8 pr-3 text-sm outline-none focus:border-primary"
            />
          </div>
          {chats.isLoading ? (
            <p className="text-sm text-muted-foreground">Loading…</p>
          ) : list.length === 0 ? (
            <EmptyState title="No chats yet" description="Visitor conversations appear here instantly." />
          ) : (
            <ul className="max-h-[65vh] space-y-1 overflow-y-auto">
              {list.map((c) => {
                const st = STATUS[c.status] ?? STATUS.ai!;
                return (
                  <li key={c.id}>
                    <button
                      type="button"
                      onClick={() => setSelected(c.id)}
                      className={cn(
                        "w-full rounded-md border px-3 py-2.5 text-left transition-colors",
                        selected === c.id ? "border-primary bg-info-soft" : "border-transparent hover:bg-muted",
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-sm font-semibold text-foreground">{c.name || c.email}</span>
                        <span className={cn("shrink-0 rounded px-1.5 py-0.5 text-[10px] font-bold uppercase", st.cls)}>
                          {st.label}
                        </span>
                      </div>
                      <p className="truncate text-xs text-muted-foreground">{c.email}</p>
                      <p className="text-[11px] text-muted-foreground">{fmt(c.last_message_at)}</p>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </Panel>

        <Panel title={current ? current.name || current.email : "Thread"}>
          {!current ? (
            <EmptyState title="Pick a conversation" description="Select a chat on the left to read the full thread." />
          ) : (
            <div className="flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
                <div className="text-sm">
                  <a href={`mailto:${current.email}`} className="font-semibold text-primary underline-offset-2 hover:underline">
                    {current.email}
                  </a>
                  <p className="text-xs text-muted-foreground">
                    Started {fmt(current.created_at)}
                    {current.assigned_staff_name ? ` · Handled by ${current.assigned_staff_name}` : ""}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {current.status !== "staff" && (
                    <Button size="sm" onClick={() => action.mutate("join")} disabled={action.isPending}>
                      Join chat
                    </Button>
                  )}
                  {current.status === "staff" && (
                    <Button size="sm" variant="outline" onClick={() => action.mutate("hand_back")} disabled={action.isPending}>
                      Hand back to King Assist
                    </Button>
                  )}
                  {current.status !== "closed" && (
                    <Button size="sm" variant="outline" onClick={() => action.mutate("close")} disabled={action.isPending}>
                      Close chat
                    </Button>
                  )}
                </div>
              </div>

              <div className="max-h-[55vh] space-y-3 overflow-y-auto pr-1">
                {(thread.data ?? []).map((m) => {
                  if (m.role === "system")
                    return (
                      <p key={m.id} className="text-center text-[11px] text-muted-foreground">
                        {m.content} · {fmt(m.created_at)}
                      </p>
                    );
                  const visitor = m.role === "visitor";
                  const Icon = visitor ? User : m.role === "staff" ? Headset : Bot;
                  return (
                    <div key={m.id} className={cn("flex", visitor ? "justify-start" : "justify-end")}>
                      <div
                        className={cn(
                          "max-w-[80%] rounded-md px-3 py-2 text-sm",
                          visitor
                            ? "bg-muted text-foreground"
                            : m.role === "staff"
                              ? "bg-primary text-primary-foreground"
                              : "border border-border bg-card text-foreground",
                        )}
                      >
                        <p className="mb-1 flex items-center gap-1 text-[10px] font-bold uppercase opacity-80">
                          <Icon className="h-3 w-3" />
                          {visitor ? current.name || "Visitor" : m.author_name || "King Assist"} · {fmt(m.created_at)}
                        </p>
                        <p className="whitespace-pre-wrap">{m.content}</p>
                      </div>
                    </div>
                  );
                })}
                <div ref={endRef} />
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (reply.trim() && !send.isPending) send.mutate();
                }}
                className="flex gap-2 border-t border-border pt-3"
              >
                <textarea
                  value={reply}
                  onChange={(e) => setReply(e.currentTarget.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      if (reply.trim() && !send.isPending) send.mutate();
                    }
                  }}
                  placeholder="Type a reply to the visitor…"
                  className="min-h-[48px] flex-1 resize-none rounded-md border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary"
                />
                <Button type="submit" size="icon" disabled={!reply.trim() || send.isPending} aria-label="Send reply">
                  <Send className="h-4 w-4" />
                </Button>
              </form>
            </div>
          )}
        </Panel>
      </div>
    </div>
  );
}
