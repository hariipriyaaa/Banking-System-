import React, { useState, useRef, useEffect } from "react";
import api from "../services/api";

const QUICK_QUESTIONS = [
  "What is my balance?",
  "How much did I spend on food?",
  "How much on travel?",
  "Show my recent transactions",
  "Total shopping spending",
  "How much on entertainment?",
];

export default function AIAssistant() {
  const [messages, setMessages] = useState([
    {
      role: "bot",
      text:
        "Hi! I am your AI financial assistant powered by semantic understanding.\n\nYou can ask me:\n• What is my balance?\n• How much did I spend on food?\n• Show recent transactions\n• Total spending on travel\n• How much on entertainment?\n\nOr ask in any natural language and I will try to understand!",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [messages]);

  const sendMessage = async (text) => {
    const message = (text !== undefined ? text : input).trim();
    if (!message || loading) return;

    setMessages((prev) => [
      ...prev,
      { role: "user", text: message },
    ]);
    setInput("");
    setLoading(true);

    try {
      const res = await api.post("/api/ai/chat", { message });
      setMessages((prev) => [
        ...prev,
        { role: "bot", text: res.data.reply },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: "bot",
          text: "Sorry, something went wrong. Please try again.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage();
  };

  return (
    <div>
      <div className="section-header">
        <div>
          <div className="section-title">◈ AI Financial Assistant</div>
          <div className="section-sub">
            Ask questions about your finances in plain English.
          </div>
        </div>
      </div>

      <div className="card">
        <div className="chat-container">
          {/* Messages */}
          <div className="chat-messages" ref={scrollRef}>
            {messages.map((m, i) => (
              <div key={i} className={`chat-bubble ${m.role}`}>
                {m.text}
              </div>
            ))}
            {loading && (
              <div className="chat-bubble bot">
                <span className="spinner" />
              </div>
            )}
          </div>

          {/* Quick question buttons */}
          <div
            style={{
              display: "flex",
              gap: "8px",
              flexWrap: "wrap",
              padding: "8px 0",
              borderTop: "1px solid var(--border)",
              marginTop: "8px",
            }}
          >
            {QUICK_QUESTIONS.map((q) => (
              <button
                key={q}
                type="button"
                className="btn btn-outline"
                style={{ fontSize: "12px", padding: "5px 10px" }}
                onClick={() => sendMessage(q)}
                disabled={loading}
              >
                {q}
              </button>
            ))}
          </div>

          {/* Input */}
          <form className="chat-input-row" onSubmit={handleSubmit}>
            <input
              type="text"
              className="form-input"
              placeholder="Ask about your finances..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={loading}
            />
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading || !input.trim()}
            >
              Send
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
