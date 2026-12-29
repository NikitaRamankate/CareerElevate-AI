import React, { useState, useRef, useEffect } from "react";
import { Bot, Loader2, Mic, MicOff, Send, Sparkles, Trash2, User } from "lucide-react";
import { geminiAIService } from "../../services/geminiAIService";
import { useSpeechRecognition } from "../../hooks/useSpeechRecognition";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

const STARTER_PROMPTS = [
  "How should I structure my 'Tell me about yourself' answer for a fullstack role?",
  "Give me a 2-week DSA revision roadmap focused on product-based interviews.",
  "Help me craft a STAR answer for a conflict with a teammate.",
  "What system design concepts should a fresher/mid-level engineer know?",
];

export default function AICoach() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content:
        "Hi! I'm your AI Career & Interview Coach — connected directly to the unified CareerElevate AI backend. Ask me about interview strategy, STAR answers, system design, salary negotiation, or resume positioning. If you've uploaded a resume on your Dashboard, I'll tailor advice to your skills automatically.",
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const { isListening, transcript, startListening, stopListening, resetTranscript } = useSpeechRecognition();

  useEffect(() => {
    if (transcript) {
      setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
      resetTranscript();
    }
  }, [transcript, resetTranscript]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const sendMessage = async (textOverride?: string) => {
    const text = (textOverride ?? input).trim();
    if (!text || loading) return;

    setError("");
    const userMsg: ChatMessage = {
      role: "user",
      content: text,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput("");
    setLoading(true);

    try {
      const reply = await geminiAIService.askCoach(
        text,
        nextHistory.map((m) => ({ role: m.role, content: m.content }))
      );
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: reply,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
    } catch (err: any) {
      setError(err?.message || "Could not reach the AI Coach. Make sure the backend is running with an AI key.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="chip chip-ink mb-3">
            <Sparkles size={12} /> Powered by unified AI backend
          </span>
          <h1 className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            AI Career Coach
          </h1>
          <p className="mt-1 text-graphite">
            Real-time coaching tailored to your resume skills, target role, and interview goals.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setMessages(messages.slice(0, 1))}
          className="btn btn-secondary btn-sm"
        >
          <Trash2 size={14} /> Clear chat
        </button>
      </div>

      {/* Starter prompts */}
      <div className="mb-5 grid grid-cols-1 gap-2 sm:grid-cols-2">
        {STARTER_PROMPTS.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => sendMessage(p)}
            disabled={loading}
            className="rounded-2xl border border-line bg-white px-4 py-3 text-left text-sm text-graphite transition-all hover:border-ink hover:text-ink disabled:opacity-50"
          >
            {p}
          </button>
        ))}
      </div>

      {/* Chat window */}
      <div className="card flex h-[520px] flex-col overflow-hidden">
        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`flex items-start gap-3 ${m.role === "user" ? "flex-row-reverse" : ""}`}
            >
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                  m.role === "user" ? "bg-ink text-white" : "bg-neutral-100 text-ink"
                }`}
              >
                {m.role === "user" ? <User size={16} /> : <Bot size={16} />}
              </div>
              <div
                className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                  m.role === "user"
                    ? "bg-ink text-white"
                    : "border border-line bg-paper text-ink"
                }`}
              >
                {m.content}
                <div
                  className={`mt-1.5 text-[11px] ${
                    m.role === "user" ? "text-white/60" : "text-mute"
                  }`}
                >
                  {m.timestamp}
                </div>
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-ink">
                <Bot size={16} />
              </div>
              <div className="flex items-center gap-2 rounded-2xl border border-line bg-paper px-4 py-3 text-sm text-graphite">
                <Loader2 className="h-4 w-4 animate-spin" /> Thinking...
              </div>
            </div>
          )}

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage();
          }}
          className="flex items-center gap-2 border-t border-line bg-white p-3"
        >
          <button
            type="button"
            onClick={() => (isListening ? stopListening() : startListening())}
            title={isListening ? "Stop voice input" : "Start voice input"}
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-colors ${
              isListening
                ? "border-red-500 bg-red-50 text-red-600"
                : "border-line text-graphite hover:border-ink hover:text-ink"
            }`}
          >
            {isListening ? <MicOff size={16} /> : <Mic size={16} />}
          </button>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask your career coach anything..."
            className="flex-1 rounded-full border border-line bg-paper px-4 py-2.5 text-sm text-ink outline-none focus:border-ink"
          />
          <button
            type="submit"
            disabled={!input.trim() || loading}
            className="btn btn-primary btn-sm px-4 py-2.5"
          >
            <Send size={14} /> Send
          </button>
        </form>
      </div>
    </div>
  );
}
