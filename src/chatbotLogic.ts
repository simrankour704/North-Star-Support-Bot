// Pure conversational state machine.
// processInput(userText, context) -> { messages, quickReplies, nextContext }
// No side effects, so it's trivial to unit-test and reason about.

import { detectIntent } from "./intents";
import { ORDERS } from "./orderData";
import * as R from "./responses";

export type Stage =
  | "MAIN"
  | "AWAIT_ORDER"
  | "DELIVERED_FOLLOWUP"
  | "REC_ACTIVITY"
  | "REC_PRIORITY"
  | "LIVE_AGENT";

export interface BotContext {
  stage: Stage;
  liveAgent: boolean;
  fallbackCount: number;
  recActivity: string | null;
}

export interface BotTurn {
  messages: string[];
  quickReplies: string[];
  context: BotContext;
}

export const initialContext: BotContext = {
  stage: "MAIN",
  liveAgent: false,
  fallbackCount: 0,
  recActivity: null,
};

export const MENU_REPLIES = [
  "Track my order",
  "Returns & exchanges",
  "Product recommendations",
  "Talk to a live agent",
];

export const GREETING: BotTurn = {
  messages: [R.WELCOME],
  quickReplies: MENU_REPLIES,
  context: initialContext,
};

function turn(
  ctx: BotContext,
  patch: Partial<BotContext>,
  messages: string[],
  quickReplies: string[]
): BotTurn {
  return { messages, quickReplies, context: { ...ctx, ...patch } };
}

function mainMenu(ctx: BotContext, lead: string[]): BotTurn {
  return turn(
    ctx,
    { stage: "MAIN", liveAgent: false, fallbackCount: 0, recActivity: null },
    [...lead, "How else can I help you today?"],
    MENU_REPLIES
  );
}

// ---- Individual flows ----

function startTracking(ctx: BotContext): BotTurn {
  return turn(
    ctx,
    { stage: "AWAIT_ORDER", fallbackCount: 0 },
    ["Sure! What's your **order number**? (Try 111, 222, or 333)"],
    ["#111", "#222", "#333", "Main menu"]
  );
}

function handleOrderNumber(ctx: BotContext, t: string): BotTurn {
  const match = t.match(/\d{3,}/);
  const num = match ? match[0] : null;

  if (num && ORDERS[num]) {
    const o = ORDERS[num];
    if (num === "333") {
      return turn(
        ctx,
        { stage: "DELIVERED_FOLLOWUP", fallbackCount: 0 },
        [
          `📦 **Order #333** — Your order has already been **${o.status.toLowerCase()}**.`,
          "Did everything arrive in good condition?",
        ],
        ["Everything's fine", "Start a return", "Main menu"]
      );
    }
    const emoji = num === "111" ? "🚚" : "⏳";
    return turn(
      ctx,
      { stage: "MAIN", fallbackCount: 0 },
      [
        `${emoji} **Order #${num}** — **${o.status}**. ${o.message}.`,
        "Anything else I can help with?",
      ],
      MENU_REPLIES
    );
  }

  return turn(
    ctx,
    { stage: "AWAIT_ORDER" },
    [
      "Sorry, I couldn't find that order number. 🤔\nPlease enter a valid one — for example **111**, **222**, or **333**.",
    ],
    ["#111", "#222", "#333", "Talk to a live agent", "Main menu"]
  );
}

function startReturns(ctx: BotContext): BotTurn {
  return turn(
    ctx,
    { stage: "MAIN", fallbackCount: 0 },
    [R.RETURN_POLICY, "Is there anything else I can help with?"],
    ["Shipping info", "Product recommendations", "Talk to a live agent", "Main menu"]
  );
}

function startRecommend(ctx: BotContext): BotTurn {
  return turn(
    ctx,
    { stage: "REC_ACTIVITY", fallbackCount: 0, recActivity: null },
    [R.REC_ACTIVITY_Q],
    R.ACTIVITIES
  );
}

function handleActivity(ctx: BotContext, t: string): BotTurn {
  const activity = R.parseActivity(t);
  if (!activity) {
    return turn(
      ctx,
      { stage: "REC_ACTIVITY" },
      ["Which activity should I focus on — camping, hiking, backpacking, or winter?"],
      R.ACTIVITIES
    );
  }
  return turn(
    ctx,
    { stage: "REC_PRIORITY", recActivity: activity },
    [R.REC_PRIORITY_Q],
    R.PRIORITIES
  );
}

function handlePriority(ctx: BotContext, t: string): BotTurn {
  const priority = R.parsePriority(t);
  if (!priority) {
    return turn(
      ctx,
      { stage: "REC_PRIORITY" },
      ["What matters most — warmth, waterproofing, low weight, or budget?"],
      R.PRIORITIES
    );
  }
  const activity = ctx.recActivity ?? "camping";
  return turn(
    ctx,
    { stage: "MAIN", fallbackCount: 0, recActivity: null },
    [R.recommend(activity, priority), "Anything else I can help with?"],
    MENU_REPLIES
  );
}

function shipping(ctx: BotContext): BotTurn {
  return turn(
    ctx,
    { stage: "MAIN", fallbackCount: 0 },
    [R.SHIPPING_INFO, "Anything else I can help with?"],
    MENU_REPLIES
  );
}

function handoff(ctx: BotContext, reason: "explicit" | "fallback"): BotTurn {
  const lead =
    reason === "fallback"
      ? "I'm having trouble understanding — let me connect you with someone who can help. 🤝"
      : "Got it — I'll connect you with a **Live Agent**. 🤝";
  return turn(
    ctx,
    { stage: "LIVE_AGENT", liveAgent: true, fallbackCount: 0 },
    [
      lead,
      "✅ **You're now connected to a Live Agent (simulated).**\nWhile you're waiting, you can:\n• Return to the main menu\n• Continue chatting with me",
    ],
    ["Return to main menu", "Continue chatting"]
  );
}

function fallback(ctx: BotContext): BotTurn {
  const count = ctx.fallbackCount + 1;
  // Escalate to a human after two consecutive misses.
  if (count >= 2) {
    return handoff({ ...ctx, fallbackCount: count }, "fallback");
  }
  return turn(
    ctx,
    { fallbackCount: count },
    [
      "Sorry, I didn't understand that. 🤔\nI can help with:\n• Track an order\n• Returns & exchanges\n• Product recommendations\n• Talk to a live agent",
    ],
    MENU_REPLIES
  );
}

// ---- Master router ----

export function processInput(raw: string, ctx: BotContext): BotTurn {
  const text = raw.trim();
  const t = text.toLowerCase();
  const intent = detectIntent(text);

  // "Main menu" works from anywhere (including the live-agent state).
  if (intent === "menu") {
    return mainMenu(ctx, ["👍 Back to the main menu."]);
  }

  // Live Agent state: let the user return to the bot at any time.
  if (ctx.stage === "LIVE_AGENT") {
    if (/return|main menu|\bbot\b|menu|leave|exit|back/.test(t)) {
      return mainMenu(ctx, ["👍 You're back with the North Star Support Bot."]);
    }
    return turn(
      ctx,
      {},
      [
        "🧑‍💼 **Live Agent:** Thanks for your patience — a specialist has your request. You can keep chatting here, or return to the main menu anytime.",
      ],
      ["Return to main menu", "Continue chatting"]
    );
  }

  // Explicit human request from anywhere.
  if (intent === "human") return handoff(ctx, "explicit");

  // Stage-specific handling (guided flow).
  switch (ctx.stage) {
    case "AWAIT_ORDER":
      if (intent === "track") return startTracking(ctx);
      if (/\d{3,}/.test(t) || intent === "unknown")
        return handleOrderNumber(ctx, t);
      break; // otherwise let a global intent (e.g. "returns") take over
    case "DELIVERED_FOLLOWUP":
      if (intent === "returns" || /return|start a return/.test(t))
        return startReturns(ctx);
      if (intent === "affirm" || /fine|okay|ok|good|nothing|all good/.test(t))
        return mainMenu(ctx, ["Glad to hear it! 🎉"]);
      break;
    case "REC_ACTIVITY":
      return handleActivity(ctx, t);
    case "REC_PRIORITY":
      return handlePriority(ctx, t);
    default:
      break;
  }

  // Global intents.
  switch (intent) {
    case "greeting":
      return mainMenu(ctx, ["Hi there! 👋 Welcome to North Star."]);
    case "track":
      return startTracking(ctx);
    case "returns":
      return startReturns(ctx);
    case "recommend":
      return startRecommend(ctx);
    case "shipping":
      return shipping(ctx);
    case "thanks":
      return turn(
        ctx,
        { stage: "MAIN", fallbackCount: 0 },
        ["You're welcome! 🌟 Anything else I can help with?"],
        MENU_REPLIES
      );
    case "bye":
      return turn(
        ctx,
        { stage: "MAIN", fallbackCount: 0 },
        ["Take care and happy trails! ⛰️ Come back anytime."],
        MENU_REPLIES
      );
    case "affirm":
      return mainMenu(ctx, []);
    case "deny":
      return turn(
        ctx,
        { stage: "MAIN", fallbackCount: 0 },
        ["No problem! I'm here whenever you need me. 🌲"],
        MENU_REPLIES
      );
    default:
      return fallback(ctx);
  }
}
