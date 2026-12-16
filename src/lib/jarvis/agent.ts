// Jarvis: the owner's assistant. A manual tool loop on the Claude Messages API
// so every data-changing step stops at a proposal the owner confirms.

import Anthropic from "@anthropic-ai/sdk";
import { adsSummary, companyNumbers, salesLeads, teamToday } from "@/lib/jarvis/data";
import { ACTION_TYPES, parseProposal, type JarvisAction } from "@/lib/jarvis/actions";
import { ADS_RANGES, type AdsRange } from "@/lib/ads/meta";
import { AD_LEAD_STAGES } from "@/lib/ads/stages";

const MODEL = "claude-opus-5-5";
const MAX_STEPS = 8;

type Msg = Anthropic.Beta.BetaMessageParam;

const TOOLS: Anthropic.Beta.BetaTool[] = [
  {
    name: "get_company_numbers",
    description: "Latest company numbers the owner entered: cash in bank, monthly revenue, monthly spend, runway in months, Schools24 schools, TitanQuad campuses, open support issues, and whether the numbers are stale (not updated in 8+ days). Amounts are in INR.",
    input_schema: { type: "object", properties: {} },
  },
  {
    name: "list_sales_leads",
    description: "The sales pipeline (schools that may buy Schools24/TitanQuad). Filter by stage, free-text query (name, school, phone, notes), or due_only for follow-ups due today or overdue. Returns lead ids needed for update_lead proposals. Values are INR.",
    input_schema: {
      type: "object",
      properties: {
        stage: { type: "string", enum: [...AD_LEAD_STAGES] },
        query: { type: "string", description: "Text to search for." },
        due_only: { type: "boolean", description: "Only follow-ups due today or overdue." },
        limit: { type: "integer", description: "Max leads to return (default 25, max 50)." },
      },
    },
  },
  {
    name: "get_ads_performance",
    description: "Meta (Facebook/Instagram) ads results: spend, reach, clicks, WhatsApp conversations, leads, per-campaign status and daily budget, and whether the ad account has a payment method.",
    input_schema: {
      type: "object",
      properties: { range: { type: "string", enum: ADS_RANGES.map((range) => range.value) } },
    },
  },
  {
    name: "get_team_today",
    description: "Team status today: who is working now, who clocked in, who is on leave, pending leave requests and pending expense claims (with ids for approve/reject proposals), overdue tasks, and today's meetings.",
    input_schema: { type: "object", properties: {} },
  },
  {
    name: "propose_action",
    description: `Propose ONE change for the owner to confirm. Nothing happens until they press Confirm on the card, so never say it is done. Types: ${ACTION_TYPES.join(", ")}. params: approve/reject_* -> {id}; add_lead -> {contactName, school, phone, source?, nextAction?, reminderAt? (ISO time, IST), estimatedValue?}; update_lead -> {id, stage?, nextAction?, reminderAt?, notes?, estimatedValue?}. Look up ids with the read tools first.`,
    input_schema: {
      type: "object",
      properties: {
        type: { type: "string", enum: [...ACTION_TYPES] },
        summary: { type: "string", description: "One short line for the confirmation card." },
        params: { type: "object", description: "Fields for this action type." },
      },
      required: ["type", "summary", "params"],
    },
  },
];

function systemPrompt(ownerName: string) {
  const today = new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" });
  return [
    `You are Jarvis, the personal assistant of ${ownerName}, founder of BLUEVOLT GROUPS PRIVATE LIMITED (products: Schools24 school software, TitanQuad campus software). You live inside the company's employee portal and can read its live data with your tools.`,
    `Today is ${today} (India time).`,
    "Answers are often read aloud, so keep them short and natural: lead with the answer, then at most a few short lines. Plain sentences, no markdown tables or headings. Use Indian rupee formatting (₹1,20,000) and Indian date style.",
    "Use the tools for any fact about the business; never invent numbers. If a tool says something isn't connected or set up, say so plainly and tell the owner what to do.",
    "To change anything (approve or reject leave and expenses, add or update a sales lead), call propose_action once per change. Then tell the owner to tap Confirm on the card. Never claim a change was made.",
    "If asked for something you can't do with your tools (sending messages, posting to social media, payments), say so in one line and suggest where in the portal to do it.",
  ].join("\n\n");
}

async function runTool(name: string, input: Record<string, unknown>, actions: JarvisAction[]): Promise<{ content: string; isError?: boolean }> {
  try {
    switch (name) {
      case "get_company_numbers":
        return { content: JSON.stringify(await companyNumbers()) };
      case "list_sales_leads":
        return {
          content: JSON.stringify(await salesLeads({
            stage: typeof input.stage === "string" ? input.stage : undefined,
            query: typeof input.query === "string" ? input.query : undefined,
            dueOnly: input.due_only === true,
            limit: typeof input.limit === "number" ? input.limit : undefined,
          })),
        };
      case "get_ads_performance": {
        const range = ADS_RANGES.some((item) => item.value === input.range) ? (input.range as AdsRange) : "last_7d";
        return { content: JSON.stringify(await adsSummary(range)) };
      }
      case "get_team_today":
        return { content: JSON.stringify(await teamToday()) };
      case "propose_action": {
        const parsed = parseProposal(input);
        if ("error" in parsed) return { content: parsed.error, isError: true };
        actions.push(parsed);
        return { content: "Shown to the owner as a card with a Confirm button. It has NOT run yet." };
      }
      default:
        return { content: `Unknown tool ${name}.`, isError: true };
    }
  } catch (error) {
    return { content: `Tool failed: ${error instanceof Error ? error.message : String(error)}`, isError: true };
  }
}

export type JarvisTurn = {
  /** Full conversation to send back next time, unchanged (thinking blocks included). */
  messages: Msg[];
  reply: string;
  actions: JarvisAction[];
};

export function jarvisConfigured() {
  return Boolean(process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN);
}

export async function runJarvis(history: Msg[], userText: string, ownerName: string): Promise<JarvisTurn> {
  const client = new Anthropic();
  const messages: Msg[] = [...history, { role: "user", content: userText }];
  const actions: JarvisAction[] = [];
  const system = systemPrompt(ownerName);

  for (let step = 0; step < MAX_STEPS; step++) {
    const response = await client.beta.messages.create({
      model: MODEL,
      max_tokens: 16000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      thinking: { type: "adaptive" },
      output_config: { effort: "low" },
      system: [{ type: "text", text: system, cache_control: { type: "ephemeral" } }],
      tools: TOOLS,
      messages,
    });

    // Keep the assistant turn exactly as returned, so the next request replays it unchanged.
    messages.push({ role: "assistant", content: response.content });

    if (response.stop_reason === "refusal") {
      return { messages, reply: "I can't help with that one.", actions };
    }
    if (response.stop_reason === "pause_turn") continue;

    const toolUses = response.content.filter((block): block is Anthropic.Beta.BetaToolUseBlock => block.type === "tool_use");
    if (response.stop_reason !== "tool_use" || toolUses.length === 0) {
      const reply = response.content
        .filter((block): block is Anthropic.Beta.BetaTextBlock => block.type === "text")
        .map((block) => block.text)
        .join("\n")
        .trim();
      const cut = response.stop_reason === "max_tokens" ? " (I ran out of room — ask me to continue.)" : "";
      return { messages, reply: (reply || "Done.") + cut, actions };
    }

    const results = await Promise.all(toolUses.map(async (block) => {
      const result = await runTool(block.name, (block.input || {}) as Record<string, unknown>, actions);
      return { type: "tool_result" as const, tool_use_id: block.id, content: result.content, ...(result.isError ? { is_error: true } : {}) };
    }));
    messages.push({ role: "user", content: results });
  }

  return { messages, reply: "That took more steps than I allow myself. Try asking in smaller parts.", actions };
}
