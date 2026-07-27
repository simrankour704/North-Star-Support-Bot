// Rule-based intent recognition. Handles many phrasing variations per intent.
// No AI/LLM/API — just pattern matching, so it's fully testable offline.

export type Intent =
  | "greeting"
  | "track"
  | "returns"
  | "recommend"
  | "human"
  | "shipping"
  | "menu"
  | "affirm"
  | "deny"
  | "thanks"
  | "bye"
  | "unknown";

const has = (t: string, patterns: RegExp[]): boolean =>
  patterns.some((p) => p.test(t));

export function detectIntent(raw: string): Intent {
  const t = raw.toLowerCase().trim();

  // Navigation
  if (has(t, [/\b(main menu|menu|start over|restart|home|go back|options)\b/]))
    return "menu";

  // Order tracking — "Where is my order?", "Track my package", "order status", ...
  if (
    has(t, [
      /\bwhere('?s| is| are)?\s+my\s+(order|package|parcel|shipment|delivery|stuff|item)\b/,
      /\btrack(ing)?\b.*\b(order|package|parcel|shipment|delivery)\b/,
      /\b(order|shipment)\s+(status|update|number|tracking)\b/,
      /\btrack (my )?(order|package)\b/,
      /\bmy (order|package|shipment|parcel)\b/,
    ])
  )
    return "track";

  // Returns & exchanges
  if (has(t, [/\b(return|returns|refund|exchange|send.?back|money.?back)\b/]))
    return "returns";

  // Product recommendations
  if (
    has(t, [
      /\b(recommend|recommendation|suggest|suggestion)\b/,
      /\bwhat should i (buy|get|wear)\b/,
      /\bhelp me (find|choose|pick|shop)\b/,
      /\b(looking|shopping) for\b/,
      /\bproduct/,
      /\bneed (some |a |new |any )?gear\b/,
    ])
  )
    return "recommend";

  // Human handoff
  if (
    has(t, [
      /\b(agent|human|representative|rep|real person|someone|live (chat|agent)|customer (support|service)|speak (to|with)|talk to)\b/,
    ])
  )
    return "human";

  // Shipping info
  if (
    has(t, [
      /\b(ship|shipping|delivery time|how long|expedit|standard shipping)\b/,
    ])
  )
    return "shipping";

  // Small talk
  if (
    has(t, [
      /\b(hi|hey|hello|howdy|yo|good (morning|afternoon|evening)|greetings)\b/,
    ])
  )
    return "greeting";
  if (has(t, [/\b(thanks|thank you|thx|cheers|appreciate)\b/])) return "thanks";
  if (has(t, [/\b(bye|goodbye|see ya|farewell|that'?s all)\b/])) return "bye";
  if (has(t, [/^(yes|yeah|yep|sure|ok|okay|yup|please|correct)\b/]))
    return "affirm";
  if (has(t, [/^(no|nope|nah|not really)\b/])) return "deny";

  return "unknown";
}
