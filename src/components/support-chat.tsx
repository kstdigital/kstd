import { useEffect, useMemo, useRef, useState } from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import { Headset, MessageSquare, PhoneCall, RotateCcw, Ship, X } from "lucide-react";
import kingLogo from "@/assets/king-logo.png.asset.json";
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
import { cn } from "@/lib/utils";

const STORAGE_KEY = "kstms-support-chat";

const SUGGESTIONS = [
  "Track shipment MS-4471",
  "I need a quotation",
  "What documents do I need for customs?",
  "Talk to a human",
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

export function SupportChat() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [initialMessages] = useState<UIMessage[]>(() => loadStoredMessages());
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const transport = useMemo(() => new DefaultChatTransport({ api: "/api/chat" }), []);
  const { messages, sendMessage, status, setMessages, error } = useChat({
    id: "kstms-support",
    messages: initialMessages,
    transport,
  });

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

  const send = async (text: string) => {
    const value = text.trim();
    if (!value || busy) return;
    setInput("");
    await sendMessage({ text: value });
  };

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2 bg-primary px-4 py-3 text-sm font-bold uppercase tracking-wide text-primary-foreground shadow-lg transition hover:bg-primary/90"
          aria-label="Open customer support chat"
        >
          <MessageSquare className="h-5 w-5" />
          <span className="hidden sm:inline">Support</span>
        </button>
      )}

      {open && (
        <div
          className={cn(
            "fixed z-50 flex flex-col overflow-hidden border border-border bg-background shadow-2xl",
            "inset-0 sm:inset-auto sm:bottom-5 sm:right-5 sm:h-[600px] sm:max-h-[85vh] sm:w-[400px]",
          )}
          role="dialog"
          aria-label="King Shipping customer support"
        >
          <header className="flex items-center gap-3 bg-primary px-4 py-3 text-primary-foreground">
            <img
              src={kingLogo.url}
              alt="King Shipping Trading"
              className="h-9 w-9 shrink-0 bg-white/95 object-contain p-1"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold uppercase tracking-wide">King Assist</p>
              <p className="truncate text-xs text-primary-foreground/70">
                Shipping support · {CONTACT.hq}
              </p>
            </div>
            <button
              type="button"
              aria-label="Clear conversation"
              onClick={() => setMessages([])}
              className="p-1 text-primary-foreground/80 transition hover:text-primary-foreground"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Close support chat"
              onClick={() => setOpen(false)}
              className="p-1 text-primary-foreground/80 transition hover:text-primary-foreground"
            >
              <X className="h-5 w-5" />
            </button>
          </header>

          <Conversation className="flex-1">
            <ConversationContent className="gap-4">
              {messages.length === 0 && (
                <div className="space-y-4 py-4">
                  <div className="flex items-start gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center bg-primary/10 text-primary">
                      <Headset className="h-5 w-5" />
                    </span>
                    <p className="text-sm text-foreground">
                      Hello — I'm King Assist. Ask me about our maritime, freight, oil &amp; gas or
                      construction services, track a shipment, or request a quotation. I can hand
                      you to our team whenever you need a person.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {SUGGESTIONS.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => void send(s)}
                        className="border border-border px-3 py-1.5 text-xs font-semibold text-foreground transition hover:border-primary hover:text-primary"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {messages.map((message) => (
                <div key={message.id} className="space-y-2">
                  {message.parts.map((part, index) => {
                    if (part.type === "text") {
                      return (
                        <Message from={message.role} key={`${message.id}-${index}`}>
                          <MessageContent
                            className={
                              message.role === "assistant"
                                ? "bg-transparent p-0 text-foreground"
                                : undefined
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
                          className="border border-border bg-muted/40 p-3 text-xs"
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

                    if (part.type === "tool-escalateToHuman" && part.state === "output-available") {
                      return (
                        <div
                          key={`${message.id}-${index}`}
                          className="border-l-4 border-primary bg-primary/5 p-3 text-xs"
                        >
                          <p className="flex items-center gap-2 font-bold uppercase tracking-wide text-primary">
                            <PhoneCall className="h-4 w-4" />
                            Passed to our team
                          </p>
                          <p className="mt-1 text-foreground">
                            {CONTACT.phone} · {CONTACT.email}
                          </p>
                          <p className="text-muted-foreground">{CONTACT.hours}</p>
                        </div>
                      );
                    }

                    return null;
                  })}
                </div>
              ))}

              {status === "submitted" && <Shimmer className="text-sm">Checking for you…</Shimmer>}

              {error && (
                <p className="text-xs text-destructive">
                  The assistant is unavailable right now. Please call {CONTACT.phone} or email{" "}
                  {CONTACT.email}.
                </p>
              )}
            </ConversationContent>
            <ConversationScrollButton />
          </Conversation>

          <div className="border-t border-border p-3">
            <PromptInput
              onSubmit={(_message, event) => {
                event.preventDefault();
                void send(input);
              }}
            >
              <PromptInputTextarea
                ref={textareaRef}
                value={input}
                onChange={(event) => setInput(event.currentTarget.value)}
                placeholder="Ask about shipping, tracking or a quotation…"
              />
              <PromptInputFooter className="justify-end">
                <PromptInputSubmit status={status} disabled={!input.trim() || busy} />
              </PromptInputFooter>
            </PromptInput>
          </div>
        </div>
      )}
    </>
  );
}
