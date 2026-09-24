import {
  createLovableAiGatewayRunIdFetch,
  getLovableAiGatewayResponseHeaders,
  getLovableAiGatewayRunId,
  withLovableAiGatewayRunIdHeader,
} from "@/lib/ai-gateway.server";
import { CONTACT, SUPPORT_SYSTEM_PROMPT } from "@/lib/kst-knowledge";
import { createOpenAI } from "@ai-sdk/openai";
import { createFileRoute } from "@tanstack/react-router";
import {
  convertToModelMessages,
  simulateStreamingMiddleware,
  streamText,
  stepCountIs,
  tool,
  wrapLanguageModel,
  type UIMessage,
} from "ai";
import { z } from "zod";

type ChatRequestBody = { messages?: unknown };

async function lookupShipment(reference: string) {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) return { found: false as const, error: "Tracking service unavailable." };

  const response = await fetch(`${url}/rest/v1/rpc/track_shipment`, {
    method: "POST",
    headers: { "Content-Type": "application/json", apikey: key },
    body: JSON.stringify({ p_tracking: reference }),
  });
  if (!response.ok) {
    return { found: false as const, error: `Tracking lookup failed (${response.status}).` };
  }
  const rows = (await response.json()) as unknown;
  const row = Array.isArray(rows) ? rows[0] : null;
  if (!row) return { found: false as const, error: "No shipment found for that reference." };
  return { found: true as const, shipment: row };
}

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const body = (await request.json()) as ChatRequestBody & { chatId?: unknown; token?: unknown };
        const { messages } = body;
        if (!Array.isArray(messages)) {
          return new Response("Messages are required", { status: 400 });
        }

        const chatStore = await import("@/lib/visitor-chat.server");
        const chat = await chatStore.loadVisitorChat(body.chatId, body.token);
        if (!chat) return new Response("Please enter your email to start the chat.", { status: 401 });
        const lastUser = [...(messages as UIMessage[])].reverse().find((m) => m.role === "user");
        const lastText = (lastUser?.parts ?? [])
          .map((p) => (p.type === "text" ? p.text : ""))
          .join("");
        await chatStore.saveVisitorChatMessage(chat.id, "visitor", lastText);
        if (chat.status === "staff") {
          // A team member is handling this chat — King Assist stays quiet.
          return new Response(null, { status: 204 });
        }


        const { loadChatbotAiConfig, resolveBaseUrl } = await import("@/lib/chatbot-ai.server");
        const config = await loadChatbotAiConfig();
        const useOwnKey = config.provider !== "builtin" && !!config.apiKey;

        const key = process.env["LOVABLE_API_KEY"];
        if (!useOwnKey && !key) {
          return new Response("The assistant has no AI key configured.", { status: 500 });
        }

        const initialRunId = getLovableAiGatewayRunId(request);
        const runIdFetch = createLovableAiGatewayRunIdFetch(initialRunId);
        const model = useOwnKey
          ? config.provider === "custom"
            ? // Some OpenAI-compatible providers (e.g. xKiro) hang on streamed replies;
              // fetch the full answer and stream it to the chat window ourselves.
              wrapLanguageModel({
                model: createOpenAI({ baseURL: resolveBaseUrl(config), apiKey: config.apiKey! }).chat(config.model),
                middleware: simulateStreamingMiddleware(),
              })
            : createOpenAI({ baseURL: resolveBaseUrl(config), apiKey: config.apiKey! }).chat(config.model)
          : createOpenAI({
              baseURL: "https://ai.gateway.lovable.dev/v1",
              apiKey: key!,
              headers: { "Lovable-API-Key": key!, "X-Lovable-AIG-SDK": "vercel-ai-sdk" },
              fetch: runIdFetch.fetch,
            }).responses("openai/gpt-6-astra");

        const result = streamText({
          model,
          system: SUPPORT_SYSTEM_PROMPT,
          messages: await convertToModelMessages(messages as UIMessage[]),
          stopWhen: stepCountIs(12),
          tools: {
            trackShipment: tool({
              description:
                "Look up a live shipment by its King Shipping reference, e.g. MS-4471. Returns status, route, vessel, progress and latest update.",
              inputSchema: z.object({
                reference: z.string().describe("The shipment reference the customer gave"),
              }),
              execute: async ({ reference }) => lookupShipment(reference.trim()),
            }),
            showQuoteForm: tool({
              description:
                "Show the visitor a button that opens the official Get a quote form. Call this whenever the visitor asks for a quote, quotation, price, rate or cost.",
              inputSchema: z.object({
                service: z.string().nullable().describe("The service they want a quote for, or null"),
              }),
              execute: async ({ service }) => ({ url: "/request", service: service ?? null }),
            }),
            escalateToHuman: tool({
              description:
                "Hand the conversation to the King Shipping team. Call this when the customer needs a human, or the matter involves money, claims, damage, compliance or an urgent live shipment problem. This creates a support request the team sees in the workspace.",
              inputSchema: z.object({
                reason: z.string().describe("Why a human is needed"),
                summary: z.string().describe("Short summary of the customer's issue"),
                team: z
                  .enum(["operations", "finance", "customer_service"])
                  .describe("Which team should follow up"),
                customerName: z
                  .string()
                  .nullable()
                  .describe("The customer's name if they gave one, else null"),
                contactDetail: z
                  .string()
                  .nullable()
                  .describe("Customer phone or email if they gave one, else null"),
              }),
              execute: async ({ reason, summary, team, customerName, contactDetail }) => {
                const contact = (contactDetail ?? "").trim();
                const email = /.+@.+\..+/.test(contact) ? contact.slice(0, 255) : chat.email;
                const phone = !email && contact ? contact.slice(0, 40) : "";
                const name = (customerName ?? chat.name ?? "").trim().slice(0, 120);

                const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
                const { data: inserted, error } = await supabaseAdmin
                  .from("service_requests")
                  .insert({
                    service_type: "general_support",
                    subject: `Chat handover — ${summary.slice(0, 90)}`,
                    description: `Reason: ${reason}\nSummary: ${summary}\nTeam: ${team}`,
                    details: { reason: reason.slice(0, 2000), summary: summary.slice(0, 2000), team },
                    contact_name: name || "Website visitor",
                    contact_email: email || null,
                    contact_phone: phone || null,
                    source: "chatbot",
                    priority: "normal",
                    status: "open",
                  })
                  .select("id, request_number")
                  .maybeSingle();
                if (error) console.error("Chat escalation insert failed", error);
                await chatStore.markChatWaiting(chat.id, inserted?.id ?? null);

                if (inserted) {
                  const { sendZeptoMail } = await import("@/lib/zeptomail.server");
                  const { handoverAlertHtml } = await import("@/lib/service-request-email.server");
                  const alert = await sendZeptoMail({
                    to: "ops@kingshippingtradings.com",
                    toName: "King Shipping Operations",
                    sender: "ops",
                    subject: `Chat handover ${inserted.request_number} — ${name || "website visitor"}`,
                    html: handoverAlertHtml({
                      requestNumber: inserted.request_number,
                      name: name || null,
                      phone: phone || null,
                      email: email || null,
                      summary,
                    }),
                  });
                  if (!alert.sent) console.error("Chat handover alert failed", alert.error);
                }

                return {
                  escalated: true,
                  team,
                  recorded: !error,
                  requestId: inserted?.id ?? null,
                  requestNumber: inserted?.request_number ?? null,
                  needsDetails: !(name && (email || phone)),
                  phone: CONTACT.phone,
                  email: CONTACT.email,
                  hours: CONTACT.hours,
                };
              },
            }),
          },
          providerOptions: useOwnKey ? {} : {
            openai: {
              store: false,
              include: ["reasoning.encrypted_content"],
              forceReasoning: true,
              reasoningEffort: "low",
              reasoningSummary: "auto",
            },
          },
        });

        const response = result.toUIMessageStreamResponse({
          originalMessages: messages as UIMessage[],
          onFinish: async ({ responseMessage }) => {
            const text = responseMessage.parts
              .map((p) => (p.type === "text" ? p.text : ""))
              .join("\n");
            const handed = responseMessage.parts.some((p) => p.type === "tool-escalateToHuman");
            await chatStore.saveVisitorChatMessage(
              chat.id,
              "assistant",
              text || (handed ? "(Passed the conversation to the team.)" : ""),
            );
          },
          headers: getLovableAiGatewayResponseHeaders(undefined, {
            ...(initialRunId ? { "X-Lovable-AIG-Run-ID": initialRunId } : {}),
          }),
        });
        // Own-key providers never go through the Lovable gateway, so there is no run id to wait for.
        if (useOwnKey) return response;
        return withLovableAiGatewayRunIdHeader(response, runIdFetch);
      },
    },
  },
});
