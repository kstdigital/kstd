import { useEffect, useMemo, useRef, useState } from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import { useStickToBottomContext } from "use-stick-to-bottom";
import {
  ArrowUp,
  Building2,
  Container,
  Fuel,
  Headset,
  PhoneCall,
  RotateCcw,
  Ship,
  X,
} from "lucide-react";
import kingLogo from "@/assets/king-logo.png";
import supportAgent from "@/assets/support-agent.png";
import { Button } from "@/components/ui/button";
import {
  Conversation,
  ConversationContent,
  ConversationScrollButton,
} from "@/components/ai-elements/conversation";
import { Message, MessageContent, MessageResponse } from "@/components/ai-elements/message";
import {
  PromptInput,
  PromptInputFooter,
  PromptInputSubmit,
  PromptInputTextarea,
} from "@/components/ai-elements/prompt-input";
import { Shimmer } from "@/components/ai-elements/shimmer";
import { CONTACT } from "@/lib/kst-knowledge";
import { submitChatHandoverDetails } from "@/lib/chat-handover.functions";
import {
  pollVisitorChat,
  sendVisitorMessage,
  startVisitorChat,
} from "@/lib/visitor-chat.functions";
import { cn } from "@/lib/utils";

type HandoverState = "idle" | "sending" | "done" | "error";

/** Short contact form shown in chat once King Assist hands over to the team. */
function HandoverDetailsForm({
  requestId,
  requestNumber,
}: {
  requestId: string;
  requestNumber: string | null;
}) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [note, setNote] = useState("");
  const [state, setState] = useState<HandoverState>("idle");
  const [feedback, setFeedback] = useState("");

  if (state === "done") {
    return (
      <p className="rounded-md bg-success-soft p-2.5 text-[11px] leading-5 text-foreground">
        {feedback}
        {requestNumber ? ` Your reference is ${requestNumber}.` : ""}
      </p>
    );
  }

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (state === "sending") return;
    setState("sending");
    setFeedback("");
    try {
      const result = await submitChatHandoverDetails({
        data: {
          request_id: requestId,
          name: name.trim(),
          phone: phone.trim(),
          email: email.trim(),
          ...(note.trim() ? { note: note.trim() } : {}),
        },
      });
      if (result.ok) {
        setFeedback(result.message);
        setState("done");
      } else {
        setFeedback(result.message);
        setState("error");
      }
    } catch {
      setFeedback("Please check your name, phone number and email address.");
      setState("error");
    }
  };

  const field =
    "w-full rounded-md border border-border bg-background px-2.5 py-2 text-xs text-foreground outline-none focus:border-primary";

  return (
    <form onSubmit={submit} className="space-y-2 border-t border-border pt-3">
      <p className="text-[11px] font-bold uppercase tracking-wide text-primary">
        Leave your details
      </p>
      <label className="block text-[11px] text-muted-foreground" htmlFor="ho-name">
        Full name
      </label>
      <input
        id="ho-name"
        className={field}
        value={name}
        onChange={(e) => setName(e.currentTarget.value)}
        required
        autoComplete="name"
      />
      <label className="block text-[11px] text-muted-foreground" htmlFor="ho-phone">
        Phone number
      </label>
      <input
        id="ho-phone"
        className={field}
        value={phone}
        onChange={(e) => setPhone(e.currentTarget.value)}
        required
        inputMode="tel"
        autoComplete="tel"
      />
      <label className="block text-[11px] text-muted-foreground" htmlFor="ho-email">
        Email address
      </label>
      <input
        id="ho-email"
        type="email"
        className={field}
        value={email}
        onChange={(e) => setEmail(e.currentTarget.value)}
        required
        autoComplete="email"
      />
      <label className="block text-[11px] text-muted-foreground" htmlFor="ho-note">
        Anything else? (optional)
      </label>
      <textarea
        id="ho-note"
        className={cn(field, "min-h-[56px] resize-none")}
        value={note}
        onChange={(e) => setNote(e.currentTarget.value)}
      />
      {state === "error" && <p className="text-[11px] text-destructive">{feedback}</p>}
      <Button
        type="submit"
        disabled={state === "sending"}
        className="h-9 w-full rounded-md bg-primary text-xs text-primary-foreground hover:bg-primary/90"
      >
        {state === "sending" ? "Sending…" : "Send my details"}
      </Button>
    </form>
  );
}

const STORAGE_KEY = "kstms-support-chat";
const SESSION_KEY = "kstms-chat-session";

type ChatSession = { chatId: string; token: string; email: string; name?: string };
type ServerMeta = { kind: "staff" | "system"; author?: string | null };

function EmailGate({ onStart }: { onStart: (s: ChatSession) => void }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const field =
    "w-full rounded-md border border-border bg-background px-3 py-2.5 text-sm text-foreground outline-none focus:border-primary";
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setErr("");
    try {
      const res = await startVisitorChat({
        data: { email: email.trim(), ...(name.trim() ? { name: name.trim() } : {}) },
      });
      if (res.ok) onStart({ chatId: res.chatId, token: res.token, email: email.trim(), name: name.trim() });
      else setErr(res.message);
    } catch {
      setErr("Please enter a valid email address.");
    }
    setBusy(false);
  };
  return (
    <form onSubmit={submit} className="space-y-4 px-5 py-6">
      <div className="space-y-2">
        <p className="text-xs font-bold uppercase text-primary">Before we start</p>
        <h2 className="font-display text-[1.5rem] uppercase leading-[1.05] text-foreground">
          Welcome to King Shipping Trading
        </h2>
        <p className="text-sm leading-6 text-muted-foreground">
          Please enter your email so our team can follow up with you if needed.
        </p>
      </div>
      <div className="space-y-1.5">
        <label htmlFor="gate-name" className="text-xs text-muted-foreground">Name (optional)</label>
        <input id="gate-name" className={field} value={name} onChange={(e) => setName(e.currentTarget.value)} autoComplete="name" />
      </div>
      <div className="space-y-1.5">
        <label htmlFor="gate-email" className="text-xs text-muted-foreground">Email address</label>
        <input id="gate-email" type="email" required className={field} value={email} onChange={(e) => setEmail(e.currentTarget.value)} autoComplete="email" />
      </div>
      {err && <p className="text-xs text-destructive">{err}</p>}
      <Button type="submit" disabled={busy} className="h-10 w-full">
        {busy ? "Starting…" : "Start chat"}
      </Button>
    </form>
  );
}

const SUGGESTIONS = [
  {
    label: "Maritime services",
    prompt: "Tell me about King Shipping Trading's maritime services",
    icon: Ship,
  },
  {
    label: "Logistics services",
    prompt: "Tell me about King Shipping Trading's logistics services",
    icon: Container,
  },
  {
    label: "Oil & Gas services",
    prompt: "Tell me about King Shipping Trading's Oil & Gas services",
    icon: Fuel,
  },
  {
    label: "Construction services",
    prompt: "Tell me about King Shipping Trading's construction services",
    icon: Building2,
  },
  {
    label: "Human support",
    prompt:
      "I need to speak with a person from the King Shipping Trading team, not the assistant. Please connect me to human support now.",
    icon: Headset,
  },
];

function loadStoredMessages(): UIMessage[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as UIMessage[]) : [];
  } catch {
    return [];
  }
}

type StickApi = {
  stopScroll: () => void;
  scrollToBottom: () => void;
  scrollRef: { current: HTMLElement | null };
};

// When the panel opens on a fresh welcome, "stick to bottom" would jump straight
// past the greeting. Disable it and rest the scroll at the top instead; sending
// a message re-enables normal follow-the-conversation scrolling.
function ConversationScrollManager({
  apiRef,
  startAtTop,
}: {
  apiRef: { current: StickApi | null };
  startAtTop: boolean;
}) {
  const { stopScroll, scrollToBottom, scrollRef } = useStickToBottomContext();

  useEffect(() => {
    apiRef.current = { stopScroll, scrollToBottom, scrollRef };
    if (!startAtTop) return;
    stopScroll();
    const el = scrollRef.current;
    if (el) el.scrollTop = 0;
  }, [stopScroll, scrollToBottom, scrollRef, apiRef, startAtTop]);

  return null;
}

export function SupportChat() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [initialMessages] = useState<UIMessage[]>(() => loadStoredMessages());
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const stickApiRef = useRef<StickApi | null>(null);

  const [session, setSession] = useState<ChatSession | null>(null);
  const [chatStatus, setChatStatus] = useState<string>("ai");
  const sessionRef = useRef<ChatSession | null>(null);
  sessionRef.current = session;
  const afterRef = useRef<string | undefined>(undefined);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(SESSION_KEY);
      if (raw) setSession(JSON.parse(raw) as ChatSession);
    } catch {
      // ignore
    }
  }, []);

  const transport = useMemo(
    () =>
      new DefaultChatTransport({
        api: "/api/chat",
        body: () => ({ chatId: sessionRef.current?.chatId, token: sessionRef.current?.token }),
      }),
    [],
  );
  const { messages, sendMessage, status, setMessages, error } = useChat({
    id: "kstms-support",
    messages: initialMessages,
    transport,
  });

  const startAtTop =
    messages.length === 0 || (messages.length === 1 && messages[0]?.id === "welcome");

  // Proactive welcome: open the chat once per session for first-time visitors
  // and greet them, unless they already closed it themselves.
  useEffect(() => {
    if (typeof window === "undefined") return;
    let dismissed = false;
    try {
      dismissed = window.sessionStorage.getItem("kstms-chat-dismissed") === "1";
    } catch {
      // ignore storage failures
    }
    if (dismissed) return;

    const timer = window.setTimeout(() => {
      setOpen(true);
      if (messages.length === 0) {
        setMessages([
          {
            id: "welcome",
            role: "assistant",
            parts: [
              {
                type: "text",
                text: "Hello! Welcome to King Shipping Trading. I'm King Assist — how can I help you today? I can tell you about our Maritime, Logistics, Oil & Gas and Construction services, help you track a shipment, or guide you to a quote.",
              },
            ],
          },
        ]);
      }
    }, 2000);

    return () => window.clearTimeout(timer);
    // run once on mount only
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    } catch {
      // storage full or blocked — chat still works for this session
    }
  }, [messages]);

  useEffect(() => {
    if (open && status === "ready") {
      textareaRef.current?.focus();
    }
  }, [open, status, messages.length]);

  const busy = status === "submitted" || status === "streaming";

  // Pick up team replies and join/leave notices while the chat is open.
  useEffect(() => {
    if (!open || !session) return;
    let stop = false;
    const tick = async () => {
      try {
        const res = await pollVisitorChat({
          data: { chatId: session.chatId, token: session.token, after: afterRef.current },
        });
        if (stop) return;
        if (!res.ok) {
          window.localStorage.removeItem(SESSION_KEY);
          setSession(null);
          return;
        }
        setChatStatus(res.status);
        if (res.messages.length) {
          afterRef.current = res.messages[res.messages.length - 1]!.created_at;
          setMessages((prev) => {
            const seen = new Set(prev.map((m) => m.id));
            const add: UIMessage[] = res.messages
              .filter((m) => !seen.has(`srv-${m.id}`))
              .map((m) => ({
                id: `srv-${m.id}`,
                role: "assistant",
                metadata: { kind: m.role, author: m.author_name } as ServerMeta,
                parts: [{ type: "text", text: m.content }],
              }));
            return add.length ? [...prev, ...add] : prev;
          });
        }
      } catch {
        // network hiccup — try again next tick
      }
    };
    void tick();
    const id = window.setInterval(tick, 3000);
    return () => {
      stop = true;
      window.clearInterval(id);
    };
  }, [open, session, setMessages]);

  const startSession = (s: ChatSession) => {
    try {
      window.localStorage.setItem(SESSION_KEY, JSON.stringify(s));
    } catch {
      // ignore
    }
    afterRef.current = new Date().toISOString();
    setSession(s);
  };

  const send = async (text: string) => {
    const value = text.trim();
    if (!value || busy || !session) return;
    setInput("");
    stickApiRef.current?.scrollToBottom();
    if (chatStatus === "staff") {
      setMessages((prev) => [
        ...prev,
        { id: `local-${Date.now()}`, role: "user", parts: [{ type: "text", text: value }] },
      ]);
      await sendVisitorMessage({ data: { chatId: session.chatId, token: session.token, content: value } });
      return;
    }
    await sendMessage({ text: value });
  };

  return (
    <>
      {!open && (
        <span className="fixed bottom-5 right-5 z-50 block h-16 w-16 transition-transform duration-200 hover:-translate-y-0.5 motion-reduce:transform-none">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="block h-full w-full overflow-hidden rounded-full border-2 border-primary bg-background shadow-xl"
            aria-label="Open customer support chat"
          >
            <img
              src={supportAgent}
              alt="Talk to King Shipping Trading support"
              width={128}
              height={128}
              className="h-full w-full object-cover object-top"
            />
          </button>
          <span
            className="pointer-events-none absolute bottom-0 right-0 h-4 w-4 rounded-full border-2 border-background bg-success"
            aria-hidden="true"
          />
        </span>
      )}

      {open && (
        <div
          className={cn(
            "fixed z-50 flex flex-col overflow-hidden bg-background shadow-2xl",
            "inset-3 rounded-lg border border-border sm:inset-auto sm:bottom-5 sm:right-5 sm:h-[560px] sm:max-h-[82vh] sm:w-[380px]",
          )}
          role="dialog"
          aria-label="King Shipping customer support"
        >
          <div className="h-1.5 shrink-0 bg-brand-yellow" />
          <header className="border-b border-border bg-card px-4 pb-4 pt-3 sm:px-5">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-background">
                <img
                  src={kingLogo}
                  alt="King Shipping Trading"
                  className="h-10 w-10 rounded-full object-contain"
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="truncate font-display text-base uppercase text-primary">
                    King Assist
                  </p>
                  <span className="h-2 w-2 rounded-full bg-success" aria-hidden="true" />
                </div>
                <p className="truncate text-xs text-muted-foreground">Services desk · Lagos</p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                title="Clear conversation"
                aria-label="Clear conversation"
                onClick={() => setMessages([])}
                className="text-muted-foreground hover:text-primary"
              >
                <RotateCcw />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                title="Close support chat"
                aria-label="Close support chat"
                onClick={() => {
                  setOpen(false);
                  try {
                    window.sessionStorage.setItem("kstms-chat-dismissed", "1");
                  } catch {
                    // ignore storage failures
                  }
                }}
                className="text-muted-foreground hover:text-primary"
              >
                <X />
              </Button>
            </div>
          </header>

          {!session ? (
            <div className="flex-1 overflow-y-auto bg-muted/35">
              <EmailGate onStart={startSession} />
            </div>
          ) : (
          <>
          <Conversation className="flex-1 bg-muted/35">
            <ConversationScrollManager apiRef={stickApiRef} startAtTop={startAtTop} />
            <ConversationContent className="gap-5 px-4 py-5 sm:px-5">
              {messages.map((message) => (
                <div key={message.id} className="space-y-2">
                  {message.parts.map((part, index) => {
                    const meta = message.metadata as ServerMeta | undefined;
                    if (part.type === "text" && meta?.kind === "system") {
                      return (
                        <p key={`${message.id}-${index}`} className="text-center text-[11px] text-muted-foreground">
                          {part.text}
                        </p>
                      );
                    }
                    if (part.type === "text" && meta?.kind === "staff") {
                      return (
                        <div key={`${message.id}-${index}`} className="space-y-1">
                          <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-primary">
                            <Headset className="h-3.5 w-3.5" />
                            {meta.author || "King Shipping team"} · Team
                          </p>
                          <div className="rounded-md border-l-4 border-l-brand-yellow bg-card px-3 py-2 text-sm text-foreground">
                            <MessageResponse>{part.text}</MessageResponse>
                          </div>
                        </div>
                      );
                    }
                    if (part.type === "text") {
                      return (
                        <Message from={message.role} key={`${message.id}-${index}`}>
                          <MessageContent
                            className={
                              message.role === "assistant"
                                ? "bg-transparent p-0 text-foreground"
                                : "rounded-md bg-primary px-4 py-3 text-primary-foreground"
                            }
                          >
                            <MessageResponse>{part.text}</MessageResponse>
                          </MessageContent>
                        </Message>
                      );
                    }

                    if (part.type === "tool-trackShipment" && part.state === "output-available") {
                      const output = part.output as {
                        found?: boolean;
                        shipment?: Record<string, unknown>;
                      };
                      if (!output?.found || !output.shipment) return null;
                      const s = output.shipment;
                      return (
                        <div
                          key={`${message.id}-${index}`}
                          className="rounded-md border border-border bg-card p-3 text-xs shadow-sm"
                        >
                          <p className="flex items-center gap-2 font-bold uppercase tracking-wide text-primary">
                            <Ship className="h-4 w-4" />
                            {String(s["tracking_number"] ?? "")}
                          </p>
                          <p className="mt-1 text-foreground">
                            {String(s["origin"] ?? "")} → {String(s["destination"] ?? "")}
                          </p>
                          <p className="text-muted-foreground">
                            {String(s["vessel_name"] ?? "Vessel TBC")} ·{" "}
                            {String(s["status"] ?? "").replace(/_/g, " ")} ·{" "}
                            {String(s["progress_percent"] ?? 0)}%
                          </p>
                        </div>
                      );
                    }

                    if (part.type === "tool-showQuoteForm" && part.state === "output-available") {
                      return (
                        <div
                          key={`${message.id}-${index}`}
                          className="space-y-2 rounded-md border border-primary/20 border-l-4 border-l-brand-yellow bg-card p-3 text-xs shadow-sm"
                        >
                          <p className="font-bold uppercase tracking-wide text-primary">
                            Request a quotation
                          </p>
                          <p className="text-muted-foreground">
                            Fill in our quote form so the team has every detail it needs.
                          </p>
                          <Button asChild size="sm" className="w-full">
                            <a href="/request">Open the Get a quote form</a>
                          </Button>
                        </div>
                      );
                    }

                    if (part.type === "tool-escalateToHuman" && part.state === "output-available") {
                      const out = part.output as {
                        requestId?: string | null;
                        requestNumber?: string | null;
                      };
                      return (
                        <div
                          key={`${message.id}-${index}`}
                          className="space-y-3 rounded-md border border-primary/20 border-l-4 border-l-brand-yellow bg-card p-3 text-xs shadow-sm"
                        >
                          <div>
                            <p className="flex items-center gap-2 font-bold uppercase tracking-wide text-primary">
                              <PhoneCall className="h-4 w-4" />
                              Passed to our team
                            </p>
                            <p className="mt-1 text-foreground">
                              {CONTACT.phone} · {CONTACT.email}
                            </p>
                            <p className="text-muted-foreground">{CONTACT.hours}</p>
                          </div>
                          {out?.requestId && (
                            <HandoverDetailsForm
                              requestId={out.requestId}
                              requestNumber={out.requestNumber ?? null}
                            />
                          )}
                        </div>
                      );
                    }

                    return null;
                  })}
                </div>
              ))}

              {(messages.length === 0 ||
                (messages.length === 1 && messages[0]?.id === "welcome")) && (
                <div className="space-y-6 pb-3 pt-1">
                  <div className="space-y-2">
                    <p className="text-xs font-bold uppercase text-primary">Explore our services</p>
                    <h2 className="max-w-[330px] font-display text-[1.65rem] uppercase leading-[1.05] text-foreground">
                      What service do you need?
                    </h2>
                    <p className="max-w-[360px] text-sm leading-6 text-muted-foreground">
                      Learn about King Shipping Trading’s maritime, logistics, Oil &amp; Gas and
                      construction services.
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    {SUGGESTIONS.map(({ label, prompt, icon: Icon }) => (
                      <Button
                        key={label}
                        type="button"
                        variant="outline"
                        onClick={() => void send(prompt)}
                        className={cn(
                          "h-[88px] min-w-0 flex-col items-start justify-between whitespace-normal rounded-md border-border bg-card p-3 text-left text-xs font-bold text-foreground shadow-none hover:border-primary hover:bg-card hover:text-primary",
                          label === "Human support" && "col-span-2",
                        )}
                      >
                        <span className="flex h-8 w-8 items-center justify-center rounded-md bg-info-soft text-primary">
                          <Icon className="h-4 w-4" />
                        </span>
                        <span>{label}</span>
                      </Button>
                    ))}
                  </div>
                  <div className="flex items-center gap-2 border-t border-border pt-4 text-xs text-muted-foreground">
                    <Headset className="h-4 w-4 text-primary" />
                    <span>Human support: {CONTACT.hours}</span>
                  </div>
                </div>
              )}

              {status === "submitted" && (
                <div className="flex items-center gap-2 text-primary">
                  <span className="flex h-7 w-7 items-center justify-center rounded-md bg-info-soft">
                    <Headset className="h-3.5 w-3.5" />
                  </span>
                  <Shimmer className="text-sm">Typing…</Shimmer>
                </div>
              )}

              {error && (
                <p className="text-xs text-destructive">
                  The assistant is unavailable right now. Please call {CONTACT.phone} or email{" "}
                  {CONTACT.email}.
                </p>
              )}
            </ConversationContent>
            <ConversationScrollButton />
          </Conversation>

          <div className="border-t border-border bg-card p-3 sm:p-4">
            <PromptInput
              onSubmit={(_message, event) => {
                event.preventDefault();
                void send(input);
              }}
              className="rounded-md border-border bg-background shadow-none focus-within:border-primary focus-within:ring-1 focus-within:ring-primary/20"
            >
              <PromptInputTextarea
                ref={textareaRef}
                value={input}
                onChange={(event) => setInput(event.currentTarget.value)}
                placeholder="Ask about our services…"
                className="min-h-[54px] px-3 pt-3 text-sm"
              />
              <PromptInputFooter className="justify-between px-2 pb-2">
                <span className="text-[11px] text-muted-foreground">Enter to send</span>
                <PromptInputSubmit
                  status={status}
                  disabled={!input.trim() || busy}
                  className="h-9 w-9 rounded-md bg-primary text-primary-foreground hover:bg-primary/90"
                >
                  <ArrowUp className="h-4 w-4" />
                </PromptInputSubmit>
              </PromptInputFooter>
            </PromptInput>
            <p className="mt-2 text-center text-[10px] text-muted-foreground">
              {chatStatus === "staff" ? "You're chatting with our team" : "King Shipping Trading services assistant"}
            </p>
          </div>
          </>
          )}
        </div>
      )}
    </>
  );
}
