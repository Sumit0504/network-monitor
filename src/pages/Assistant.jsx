// src/pages/Assistant.jsx
import { useState, useRef, useEffect } from "react";
import { Send, Bot, Trash2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import ReactMarkdown from "react-markdown";
import { v4 as uuidv4 } from "uuid";

const SESSION_ID = uuidv4();              // unique per browser tab

const STARTER_QUESTIONS = [
  "Which switch has the highest CPU?",
  "Are there any critical alerts right now?",
  "What is the temperature of all switches?",
  "Which fans are not working?",
  "Summarize the network health",
];

export default function Assistant() {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "👋 Hi! I'm **NetBot**, your network AI assistant.\n\nI have live access to your switch data. Ask me anything about your network!",
    },
  ]);
  const [input, setInput]   = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef             = useRef(null);

  // Auto-scroll to latest message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (text) => {
    const msg = text || input.trim();
    if (!msg || loading) return;
    setInput("");

    // Show user message immediately
    setMessages((prev) => [...prev, { role: "user", content: msg }]);
    setLoading(true);

    try {
      const token = localStorage.getItem("token");
      console.log("🔑 Token present:", !!token, token ? token.substring(0, 30) + "..." : "NONE");

      if (!token) {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: "⚠️ **Not authenticated.** Please log out and log back in, then try again.",
          },
        ]);
        setLoading(false);
        return;
      }

      const headers = {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`,
      };

      const res = await fetch("/api/assistant/chat", {
        method:  "POST",
        headers: headers,
        body:    JSON.stringify({ message: msg, session_id: SESSION_ID }),
      });

      console.log("📡 Response status:", res.status);
      const data = await res.json();
      console.log("📦 Response data:", data);

      if (!res.ok) {
        // Handle auth error
        if (res.status === 401 || res.status === 422) {
          localStorage.removeItem("token");
          localStorage.removeItem("username");
          localStorage.removeItem("role");
          setMessages((prev) => [
            ...prev,
            {
              role: "assistant",
              content:
                "⚠️ **Session expired or invalid.** Redirecting to login page...",
            },
          ]);
          setTimeout(() => {
            window.location.href = "/login";
          }, 1500);
        } else {
          setMessages((prev) => [
            ...prev,
            {
              role: "assistant",
              content: `⚠️ Error (${res.status}): ${data.error || data.msg || "Unknown error occurred."}`,
            },
          ]);
        }
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.reply || "Sorry, I couldn't get a response.",
        },
      ]);
    } catch (err) {
      console.error("❌ Assistant fetch error:", err);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "⚠️ Connection error. Please check that the backend is running.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const clearChat = async () => {
    const token = localStorage.getItem("token");
    const headers = { "Content-Type": "application/json" };
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    await fetch("/api/assistant/clear", {
      method:  "POST",
      headers: headers,
      body:    JSON.stringify({ session_id: SESSION_ID }),
    });
    setMessages([
      { role: "assistant", content: "Chat cleared! How can I help you?" },
    ]);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] max-w-4xl mx-auto p-4 gap-4">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-primary/10">
            <Bot className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-foreground">NetBot Assistant</h1>
            <p className="text-xs text-muted-foreground">
              AI-powered network advisor • Live data
            </p>
          </div>
        </div>
        <Button variant="ghost" size="icon" onClick={clearChat} title="Clear chat">
          <Trash2 className="w-4 h-4" />
        </Button>
      </div>

      {/* Message list */}
      <div className="flex-1 overflow-y-auto space-y-4 pr-1">

        {/* Starter question chips — only shown on first load */}
        {messages.length === 1 && (
          <div className="flex flex-wrap gap-2 justify-center mt-4">
            {STARTER_QUESTIONS.map((q) => (
              <button
                key={q}
                onClick={() => sendMessage(q)}
                className="text-xs px-3 py-1.5 rounded-full border border-primary/30
                           text-primary hover:bg-primary/10 transition-colors"
              >
                {q}
              </button>
            ))}
          </div>
        )}

        {messages.map((msg, i) => (
          <div
            key={i}
            className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed
                ${msg.role === "user"
                  ? "bg-primary text-primary-foreground"
                  : "glass-panel text-foreground"
                }`}
            >
              {msg.role === "assistant" ? (
                <ReactMarkdown
                  className="prose prose-sm prose-invert max-w-none
                             [&>*:first-child]:mt-0 [&>*:last-child]:mb-0"
                >
                  {msg.content}
                </ReactMarkdown>
              ) : (
                msg.content
              )}
            </div>
          </div>
        ))}

        {/* Typing indicator */}
        {loading && (
          <div className="flex justify-start">
            <div className="glass-panel rounded-2xl px-4 py-3 flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-primary" />
              <span className="text-xs text-muted-foreground">
                NetBot is thinking...
              </span>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input area */}
      <div className="flex gap-2 items-end">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              sendMessage();
            }
          }}
          placeholder="Ask about your network... (Enter to send)"
          rows={1}
          className="flex-1 resize-none rounded-xl border border-border bg-card
                     px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground
                     focus:outline-none focus:ring-1 focus:ring-primary
                     min-h-[48px] max-h-[120px]"
        />
        <Button
          onClick={() => sendMessage()}
          disabled={loading || !input.trim()}
          className="h-12 w-12 rounded-xl"
          size="icon"
        >
          <Send className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}