import { useState, useRef, useEffect } from "react";
import {
  processInput,
  GREETING,
  initialContext,
  type BotContext,
  type BotTurn,
} from "./chatbotLogic";

interface Msg {
  sender: "bot" | "user";
  text: string;
}

// Render **bold** and newlines from a plain string.
function renderText(text: string) {
  return text.split("\n").map((line, li) => (
    <span key={li}>
      {li > 0 && <br />}
      {line.split(/(\*\*[^*]+\*\*)/g).map((part, pi) =>
        part.startsWith("**") && part.endsWith("**") ? (
          <strong key={pi}>{part.slice(2, -2)}</strong>
        ) : (
          <span key={pi}>{part}</span>
        )
      )}
    </span>
  ));
}

export default function Chatbot() {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [quickReplies, setQuickReplies] = useState<string[]>([]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [agentMode, setAgentMode] = useState(false);

  const ctxRef = useRef<BotContext>(initialContext);
  const logRef = useRef<HTMLDivElement>(null);
  const didInit = useRef(false);

  // Greeting on first mount (guarded against React StrictMode double-invoke).
  useEffect(() => {
    if (didInit.current) return;
    didInit.current = true;
    applyTurn(GREETING);
  }, []);

  // Keep the log scrolled to the newest message.
  useEffect(() => {
    logRef.current?.scrollTo(0, logRef.current.scrollHeight);
  }, [messages, typing]);

  function applyTurn(turn: BotTurn) {
    ctxRef.current = turn.context;
    setAgentMode(turn.context.liveAgent);
    setQuickReplies([]);
    setTyping(true);

    let i = 0;
    const showNext = () => {
      if (i < turn.messages.length) {
        const text = turn.messages[i++];
        setMessages((m) => [...m, { sender: "bot", text }]);
        window.setTimeout(showNext, 430);
      } else {
        setTyping(false);
        setQuickReplies(turn.quickReplies);
      }
    };
    window.setTimeout(showNext, 450);
  }

  function send(raw: string) {
    const text = raw.trim();
    if (!text || typing) return;
    setMessages((m) => [...m, { sender: "user", text }]);
    setInput("");
    applyTurn(processInput(text, ctxRef.current));
  }

  return (
    <div className="app">
      <header>
        <div className="logo">🏔️</div>
        <div>
          <h1>North Star Support Bot</h1>
          <p>Outdoor apparel &amp; camping gear</p>
        </div>
        <div className="status">
          <span className={agentMode ? "dot agent" : "dot"} />
          <span>{agentMode ? "Live Agent connected" : "Bot online"}</span>
        </div>
      </header>

      <div className="log" ref={logRef} aria-live="polite">
        {messages.map((m, i) => (
          <div key={i} className={"row " + m.sender}>
            <div className="avatar">{m.sender === "user" ? "🧑" : "🏔️"}</div>
            <div className="bubble">{renderText(m.text)}</div>
          </div>
        ))}
        {typing && (
          <div className="row bot">
            <div className="avatar">🏔️</div>
            <div className="bubble">
              <div className="typing">
                <span />
                <span />
                <span />
              </div>
            </div>
          </div>
        )}
      </div>

      {quickReplies.length > 0 && (
        <div className="chips">
          {quickReplies.map((label) => (
            <button key={label} className="chip" onClick={() => send(label)}>
              {label}
            </button>
          ))}
        </div>
      )}

      <div className="composer">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send(input)}
          placeholder="Type your message…"
          autoComplete="off"
        />
        <button className="send" aria-label="Send" onClick={() => send(input)}>
          ➤
        </button>
      </div>
    </div>
  );
}
