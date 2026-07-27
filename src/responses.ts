// Static response copy + recommendation logic.
// All content is derived ONLY from the provided business data.
// **double asterisks** render as bold in the UI.

export const WELCOME =
  "🏔️ **Welcome to North Star Support!**\n" +
  "I'm your friendly gear guide. I can track orders, explain returns, recommend products, or connect you to a live agent.\n\n" +
  "How can I help you today?";

export const RETURN_POLICY =
  "🔄 **Return & Exchange Policy**\n" +
  "We offer **30-day returns**.\n" +
  "Items must be **unused** and in their **original packaging**.\n\n" +
  "🔗 Start your return here: **https://northstar.example/returns**";

export const SHIPPING_INFO =
  "🚚 **Shipping Information**\n" +
  "• Standard shipping: **3–5 business days**\n" +
  "• Expedited shipping: **1–2 business days**";

export const REC_ACTIVITY_Q =
  "Love it — let's find your perfect gear! 🌲\nWhat activity are you shopping for?";

export const REC_PRIORITY_Q = "Great choice! And what's most important to you?";

// Quick-reply option sets for the recommendation flow
export const ACTIVITIES = ["Camping", "Hiking", "Backpacking", "Winter"];
export const PRIORITIES = ["Warmth", "Waterproof", "Lightweight", "Budget"];

const PRIORITY_ADJ: Record<string, string> = {
  warmth: "Insulated",
  waterproof: "Waterproof",
  lightweight: "Ultralight",
  budget: "Value",
};

const ACTIVITY_NOUN: Record<string, string> = {
  camping: "Camping",
  hiking: "Hiking",
  backpacking: "Backpacking",
  winter: "Winter",
};

export function parseActivity(t: string): string | null {
  if (/camp/.test(t)) return "camping";
  if (/hik|trail/.test(t)) return "hiking";
  if (/backpack/.test(t)) return "backpacking";
  if (/winter|snow|ski|cold/.test(t)) return "winter";
  return null;
}

export function parsePriority(t: string): string | null {
  if (/warm|insulat|heat/.test(t)) return "warmth";
  if (/waterproof|rain|wet|dry/.test(t)) return "waterproof";
  if (/light|ultralight|weight/.test(t)) return "lightweight";
  if (/budget|cheap|afford|value|price/.test(t)) return "budget";
  return null;
}

// Recommend a CATEGORY (not a specific product), combining both answers.
export function recommend(activity: string, priority: string): string {
  const adj = PRIORITY_ADJ[priority] ?? "Featured";
  const noun = ACTIVITY_NOUN[activity] ?? "Outdoor";
  return (
    `Based on that, I'd recommend browsing our **${adj} ${noun}** collection. 🎒\n` +
    "It's a great match for what you're after — happy trails!"
  );
}
