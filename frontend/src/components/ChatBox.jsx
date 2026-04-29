import React, { useState, useEffect, useRef } from "react";
import { sendMessage } from "../services/api";

function renderText(text) {
  const parts = text.split(/\*\*(.*?)\*\*/g);
  return parts.map((part, i) =>
    i % 2 === 1 ? <strong key={i}>{part}</strong> : part
  );
}

function Message({ msg }) {
  const isBot = msg.sender === "bot";
  return (
    <div className={`message-bubble ${isBot ? "bot" : "user"}`}>
      {isBot && (
        <span className="bot-label">
          <span className="bot-label-dot" />
          Azure Power Assistant
        </span>
      )}
      <div className="message-text">
        {msg.text.split("\n").map((line, i) => (
          <div key={i}>{renderText(line)}</div>
        ))}
      </div>
      <span className="message-time">{msg.time}</span>
    </div>
  );
}

function ChatBox({ sheetInfo }) {
  const getWelcome = (info) => {
    if (!info) return `Welcome to Azure Power's Plant Intelligence Assistant! ☀️\n\nPlease upload your plant data Excel file to get started.\n\nOnce uploaded, you can ask me anything about your solar plant data.`;
    return `Plant data loaded successfully! ☀️\n\nI have **${info.totalRows ?? 0} rows** across **${info.columns?.length ?? 0} columns** ready for analysis.\n\nTry asking:\n• "List all plants"\n• "What is the output of Plant A?"\n• "Which plant has the highest efficiency?"\n• "Average generation across all plants"\n• "Compare Plant A and Plant B"`;
  };

  const [messages, setMessages] = useState([{
    id: 1, sender: "bot",
    text: getWelcome(sheetInfo),
    time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
  }]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (sheetInfo) {
      setMessages([{
        id: Date.now(), sender: "bot",
        text: getWelcome(sheetInfo),
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      }]);
    }
  }, [sheetInfo]);

  const handleSend = async () => {
    const trimmed = input.trim();
    if (!trimmed || loading) return;
    const userMsg = {
      id: Date.now(), sender: "user", text: trimmed,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
    setMessages((p) => [...p, userMsg]);
    setInput("");
    setLoading(true);
    try {
      const res = await sendMessage(trimmed);
      setMessages((p) => [...p, {
        id: Date.now() + 1, sender: "bot", text: res.data.reply,
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      }]);
    } catch {
      setMessages((p) => [...p, {
        id: Date.now() + 1, sender: "bot",
        text: "❌ Something went wrong. Please check your connection and try again.",
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  const suggestions = ["List all plants", "What columns?", "Highest output", "Average efficiency", "Summary"];

  return (
    <div className="chatbox-container">
      <div className="chatbox-header">
        <div className="chatbox-header-avatar">☀️</div>
        <div className="chatbox-header-info">
          <div className="chatbox-header-name">Plant Intelligence Assistant</div>
          <div className="chatbox-header-sub">Powered by Azure Power AI · Solar Division</div>
        </div>
        <span className="chatbox-dot" />
        {sheetInfo && <span className="chatbox-badge">⚡ {sheetInfo.totalRows} rows</span>}
      </div>

      <div className="chatbox-messages">
        {messages.map((msg) => <Message key={msg.id} msg={msg} />)}
        {loading && (
          <div className="message-bubble bot">
            <span className="bot-label"><span className="bot-label-dot" />Azure Power Assistant</span>
            <div className="typing-indicator">
              <span className="typing-dot" /><span className="typing-dot" /><span className="typing-dot" />
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <div className="chatbox-suggestions">
        {suggestions.map((s) => (
          <button key={s} className="suggestion-chip" onClick={() => setInput(s)}>{s}</button>
        ))}
      </div>

      <div className="chatbox-input-area">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask anything about your plant data..."
          className="chatbox-input"
          rows={2}
          disabled={loading}
        />
        <button
          onClick={handleSend}
          disabled={loading || !input.trim()}
          className={`chatbox-send-btn ${loading || !input.trim() ? "disabled" : ""}`}
        >➤</button>
      </div>
      <p className="chatbox-hint">Press Enter to send · Shift+Enter for new line</p>
    </div>
  );
}

export default ChatBox;
