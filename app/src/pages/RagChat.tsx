import { useState, useRef, useEffect } from "react";
import { trpc } from "@/providers/trpc";
import { FlipText } from "@/components/ui-custom/FlipText";
import {
  Send,
  Loader2,
  Bot,
  User,
  Layers,
  Clock,
  Trash2,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: { id: number; content: string; score: number }[];
  latencyMs?: number;
  tokensUsed?: number;
}

export default function RagChat() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Welcome to Cohere RAG Chat! Ask me anything about your documents. I'll retrieve relevant context and generate an answer for you.",
    },
  ]);
  const [isStreaming, setIsStreaming] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const utils = trpc.useUtils();
  const ragMutation = trpc.generation.rag.useMutation({
    onSuccess: (data) => {
      const assistantMsg: Message = {
        id: `assistant-${Date.now()}`,
        role: "assistant",
        content: data.response,
        sources: data.sources,
        latencyMs: data.latencyMs,
        tokensUsed: data.tokensUsed,
      };
      setMessages((prev) => [...prev, assistantMsg]);
      utils.analytics.kpiSummary.invalidate();
    },
  });

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isStreaming]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isStreaming) return;

    const userMsg: Message = {
      id: `user-${Date.now()}`,
      role: "user",
      content: input.trim(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsStreaming(true);

    try {
      await ragMutation.mutateAsync({ query: userMsg.content, topK: 5 });
    } catch {
      const errorMsg: Message = {
        id: `error-${Date.now()}`,
        role: "assistant",
        content:
          "I encountered an error processing your request. Please try again.",
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsStreaming(false);
    }
  };

  const clearChat = () => {
    setMessages([
      {
        id: "welcome",
        role: "assistant",
        content:
          "Welcome to Cohere RAG Chat! Ask me anything about your documents. I'll retrieve relevant context and generate an answer for you.",
      },
    ]);
  };

  const suggestions = [
    "What is the document processing pipeline?",
    "How does semantic search work?",
    "Explain the chunking strategy used",
    "What are the enterprise security features?",
  ];

  return (
    <div className="flex flex-col h-screen">
      {/* Header */}
      <div className="px-8 pt-8 pb-4 flex-shrink-0">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-light tracking-tight text-white mb-1">
              <FlipText front="RAG Chat" back="Generate" />
            </h1>
            <p className="text-sm text-white/40">
              Conversational retrieval-augmented generation
            </p>
          </div>
          <button
            onClick={clearChat}
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-white/40 hover:text-white/60 hover:bg-white/[0.06] transition-all"
          >
            <Trash2 size={14} />
            Clear
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-8 py-4">
        <div className="max-w-[800px] mx-auto space-y-6">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={cn(
                "flex gap-4",
                msg.role === "user" ? "flex-row-reverse" : "flex-row"
              )}
            >
              {/* Avatar */}
              <div
                className={cn(
                  "w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 mt-1",
                  msg.role === "user"
                    ? "bg-white/[0.08]"
                    : "bg-[#4A6DFF]/10 border border-[#4A6DFF]/20"
                )}
              >
                {msg.role === "user" ? (
                  <User size={14} className="text-white/60" />
                ) : (
                  <Bot size={14} className="text-[#4A6DFF]" />
                )}
              </div>

              {/* Content */}
              <div
                className={cn(
                  "max-w-[85%]",
                  msg.role === "user" ? "text-right" : "text-left"
                )}
              >
                <div
                  className={cn(
                    "inline-block text-sm leading-relaxed whitespace-pre-wrap",
                    msg.role === "user"
                      ? "bg-[#4A6DFF] text-white px-4 py-2.5 rounded-2xl rounded-tr-sm"
                      : "text-white/70 px-1 py-1"
                  )}
                >
                  {msg.content}
                </div>

                {/* Sources */}
                {msg.sources && msg.sources.length > 0 && (
                  <div className="mt-3 space-y-2">
                    <p className="text-[10px] text-white/30 uppercase tracking-wider flex items-center gap-1">
                      <Layers size={10} />
                      Retrieved Sources ({msg.sources.length})
                    </p>
                    {msg.sources.map((source, i) => (
                      <div
                        key={source.id}
                        className="glass-card p-3 animate-slide-in"
                        style={{ animationDelay: `${i * 100}ms` }}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-[10px] text-[#4A6DFF]">
                            Source {i + 1} &middot; Score: {source.score.toFixed(4)}
                          </span>
                        </div>
                        <p className="text-xs text-white/50 line-clamp-2">
                          {source.content}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Meta */}
                {(msg.latencyMs || msg.tokensUsed) && (
                  <div className="flex items-center gap-3 mt-2 text-[10px] text-white/30">
                    {msg.latencyMs && (
                      <span className="flex items-center gap-1">
                        <Clock size={10} />
                        {msg.latencyMs}ms
                      </span>
                    )}
                    {msg.tokensUsed && (
                      <span className="flex items-center gap-1">
                        <Sparkles size={10} />
                        {msg.tokensUsed} tokens
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}

          {/* Typing indicator */}
          {isStreaming && (
            <div className="flex gap-4">
              <div className="w-8 h-8 rounded-lg bg-[#4A6DFF]/10 border border-[#4A6DFF]/20 flex items-center justify-center flex-shrink-0">
                <Bot size={14} className="text-[#4A6DFF]" />
              </div>
              <div className="flex items-center gap-2 px-4 py-3 bg-white/[0.03] rounded-2xl rounded-tl-sm">
                <Loader2 size={14} className="animate-spin text-white/40" />
                <span className="text-xs text-white/40">
                  Retrieving context and generating...
                </span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input */}
      <div className="flex-shrink-0 px-8 pb-6">
        <div className="max-w-[800px] mx-auto">
          {/* Suggestions */}
          {messages.length <= 1 && (
            <div className="flex flex-wrap gap-2 mb-3">
              {suggestions.map((s) => (
                <button
                  key={s}
                  onClick={() => {
                    setInput(s);
                  }}
                  className="px-3 py-1.5 rounded-full bg-white/[0.03] border border-white/[0.06] text-[11px] text-white/40 hover:bg-white/[0.06] hover:text-white/60 transition-all"
                >
                  {s}
                </button>
              ))}
            </div>
          )}

          <form onSubmit={handleSubmit} className="relative">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about your documents..."
              className="w-full bg-white/[0.04] border border-white/[0.08] rounded-2xl pl-5 pr-14 py-4 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[#4A6DFF]/50 focus:ring-1 focus:ring-[#4A6DFF]/20 transition-all"
            />
            <button
              type="submit"
              disabled={!input.trim() || isStreaming}
              className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 bg-[#4A6DFF] hover:bg-[#3D5CE0] disabled:opacity-30 disabled:cursor-not-allowed rounded-xl flex items-center justify-center text-white transition-all"
            >
              {isStreaming ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <Send size={16} />
              )}
            </button>
          </form>
          <p className="text-[10px] text-white/20 text-center mt-2">
            Powered by Cohere Command-R &middot; Retrieved context is included automatically
          </p>
        </div>
      </div>
    </div>
  );
}
