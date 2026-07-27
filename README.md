# North Star Support Bot 🏔️

A customer-support chatbot for **North Star**, a small e-commerce business specializing in
outdoor apparel and camping gear. The bot helps customers track orders, understand returns and
shipping, get product recommendations, and reach a live agent — all through a friendly,
guided conversation.

- **Tone:** friendly, helpful, outdoorsy, concise
- **Audience:** North American outdoor consumers
- **Tech:** React + TypeScript + Vite, with a lightweight rule-based conversation engine
- **No API keys, no accounts, no backend.** Intent recognition is rule-based and all data is
  local, so the bot is fully functional and testable offline.

---

## Features

| Use case | What it does |
|---|---|
| **Order Tracking** | Asks for an order number and returns its status. |
| **Returns & Exchanges** | Explains the return policy and provides a returns link. |
| **Product Recommendations** | Asks two clarifying questions, then recommends a product category. |
| **Human Handoff** | Transitions to a simulated Live Agent, with the option to return to the menu. |
| **Shipping Info** | Provides standard and expedited shipping timeframes. |
| **Intent Recognition** | Understands many phrasings of the same request (e.g. "Where is my order?" = "Track my package"). |
| **Fallback Handling** | Gives a clear "I didn't understand" response with options, and escalates to a live agent after repeated misses. |

---

## Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) **18 or later** (tested on Node 20)

### Install & run

```bash
npm install
npm run dev
```

Open the URL printed in the terminal (default **http://localhost:5173**).

### Production build (optional)

```bash
npm run build     # outputs a static site to dist/
npm run preview   # serves the production build locally
```

---

## Testing the Chatbot

Type freely **or** use the quick-reply buttons. Suggested checks:

### 1. Order Tracking
| Type | Then | Result |
|---|---|---|
| `Where is my order?` | `111` | **Shipped.** Arriving tomorrow. |
| `Track my package` | `222` | **Processing.** Ships within 24 hours. |
| `Order status` | `333` | **Delivered**, with a follow-up question. |
| `My shipment` | `999` | "Sorry, I couldn't find that order number." |

### 2. Returns & Exchanges
Type `return`, `refund`, or `exchange` → the bot explains the **30-day / unused /
original-packaging** policy and provides a returns link.

### 3. Product Recommendations
Type `recommend some gear` → pick an **activity** (Camping / Hiking / Backpacking / Winter)
→ pick a **priority** (Warmth / Waterproof / Lightweight / Budget) → the bot recommends a
matching **category** (e.g. *Waterproof Camping* collection).

### 4. Human Handoff
Type `agent`, `human`, or `customer support` → the bot transitions to a **Live Agent
(simulated)** state (header indicator turns amber). You can **return to the main menu** at any time.

### 5. Fallback
Type something unrecognized like `banana spaceship pizza` → the bot responds with a clear
"I didn't understand" message and a list of options. A second consecutive miss escalates to a
live agent.

### Shipping Info
Type `how long is shipping?` → **Standard: 3–5 business days**, **Expedited: 1–2 business days**.

---

## Project Structure

```
northstar-support-bot/
├── index.html              # Vite entry point
├── package.json
├── vite.config.ts
├── tsconfig.json
└── src/
    ├── main.tsx            # React entry
    ├── App.tsx
    ├── Chatbot.tsx         # UI: message list, quick replies, input, typing indicator
    ├── index.css           # styling
    ├── intents.ts          # rule-based intent recognition (handles phrasing variations)
    ├── orderData.ts        # mock order data
    ├── responses.ts        # response copy + recommendation logic
    └── chatbotLogic.ts     # conversation state machine (the bot's "brain")
```

The core of the bot is the pure function **`processInput(text, context)`** in
`chatbotLogic.ts`. Given the user's message and the current conversation context, it returns the
bot's reply, the next set of quick replies, and the updated context. Because it's side-effect
free, the entire conversation flow is deterministic and easy to review or extend.

---

## Business Data

- **Orders**
  - `#111` → Shipped, arriving tomorrow
  - `#222` → Processing, ships within 24 hours
  - `#333` → Delivered
  - Any other number → invalid order
- **Return policy** — 30-day returns · items must be unused · original packaging required
- **Shipping** — Standard: 3–5 business days · Expedited: 1–2 business days

---

## Notes

- The chatbot requires **no API keys, subscriptions, or accounts** and runs entirely in the
  browser via the local dev server.
- All responses are based **only** on the provided business data.
