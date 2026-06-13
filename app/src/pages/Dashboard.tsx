import { useState } from "react";
import { trpc } from "@/providers/trpc";
import { FlipText } from "@/components/ui-custom/FlipText";
import {
  Search,
  Zap,
  FileText,
  Clock,
  Database,
  Activity,
  ArrowRight,
  Scissors,
  Layers,
  Globe,
  Loader2,
  Send,
} from "lucide-react";
import {
  AreaChart,
  Area,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { cn } from "@/lib/utils";

// ─── KPI Card Component ───────────────────────────────────────
function KPICard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  sparkData,
}: {
  title: string;
  value: string | number;
  subtitle: string;
  icon: React.ElementType;
  trend?: "up" | "down" | "neutral";
  sparkData?: { v: number }[];
}) {
  return (
    <div className="glass-card-hover p-5 relative overflow-hidden group">
      <div className="flex items-start justify-between mb-4">
        <div className="w-9 h-9 rounded-lg bg-white/[0.06] flex items-center justify-center">
          <Icon size={18} className="text-[#4A6DFF]" />
        </div>
        {trend && (
          <span
            className={cn(
              "text-xs font-medium px-2 py-0.5 rounded-full",
              trend === "up" && "bg-emerald-500/10 text-emerald-400",
              trend === "down" && "bg-red-500/10 text-red-400",
              trend === "neutral" && "bg-white/5 text-white/40"
            )}
          >
            {trend === "up" ? "+12%" : trend === "down" ? "-3%" : "0%"}
          </span>
        )}
      </div>
      <div className="text-2xl font-light text-white tracking-tight mb-1">
        {typeof value === "number" ? value.toLocaleString() : value}
      </div>
      <div className="text-xs text-white/40 mb-3">{subtitle}</div>
      {sparkData && (
        <div className="h-10 mt-2">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={sparkData}>
              <defs>
                <linearGradient id={`grad-${title}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#4A6DFF" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="#4A6DFF" stopOpacity={0} />
                </linearGradient>
              </defs>
              <Tooltip
                contentStyle={{
                  background: "rgba(15, 18, 21, 0.9)",
                  border: "1px solid rgba(255,255,255,0.1)",
                  borderRadius: "8px",
                  fontSize: "11px",
                }}
              />
              <Area
                type="monotone"
                dataKey="v"
                stroke="#4A6DFF"
                strokeWidth={1.5}
                fill={`url(#grad-${title})`}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

// ─── Pipeline Node Component ──────────────────────────────────
function PipelineNode({
  icon: Icon,
  label,
  status,
  isLast,
}: {
  icon: React.ElementType;
  label: string;
  status: "active" | "idle" | "processing";
  isLast?: boolean;
}) {
  return (
    <div className="flex items-center gap-3">
      <div
        className={cn(
          "flex flex-col items-center gap-2",
          status === "processing" && "animate-pulse"
        )}
      >
        <div
          className={cn(
            "w-12 h-12 rounded-xl flex items-center justify-center border transition-all duration-300",
            status === "active" &&
              "bg-[#4A6DFF]/10 border-[#4A6DFF]/30 text-[#4A6DFF] shadow-[0_0_20px_rgba(74,109,255,0.15)]",
            status === "processing" &&
              "bg-purple-500/10 border-purple-500/30 text-purple-400",
            status === "idle" &&
              "bg-white/[0.03] border-white/[0.08] text-white/30"
          )}
        >
          <Icon size={20} />
        </div>
        <span
          className={cn(
            "text-[10px] font-medium uppercase tracking-wider",
            status === "active" && "text-[#4A6DFF]",
            status === "processing" && "text-purple-400",
            status === "idle" && "text-white/30"
          )}
        >
          {label}
        </span>
      </div>
      {!isLast && (
        <div className="flex items-center px-1">
          <ArrowRight size={14} className="text-white/20" />
          <div className="w-8 h-[1px] bg-white/10 relative overflow-hidden">
            <div
              className={cn(
                "absolute inset-y-0 left-0 w-3 bg-[#4A6DFF]/50",
                status === "active" && "animate-flow"
              )}
              style={{
                backgroundImage:
                  "linear-gradient(90deg, transparent, #4A6DFF, transparent)",
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Main Dashboard ───────────────────────────────────────────
export default function Dashboard() {
  const [searchTerm, setSearchTerm] = useState("");
  const [genPrompt, setGenPrompt] = useState("");
  const [genResult, setGenResult] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);

  // tRPC queries
  const { data: kpiData } = trpc.analytics.kpiSummary.useQuery();
  const { data: docStats } = trpc.analytics.documentStats.useQuery();
  const { data: trendData } = trpc.analytics.requestTrend.useQuery({
    period: "hour",
  });
  const { data: recentLogs } = trpc.analytics.recentLogs.useQuery({
    limit: 10,
  });

  // Search query (manual refetch pattern)
  const [searchInput, setSearchInput] = useState("");
  const [doSearch, setDoSearch] = useState(false);
  const searchData = trpc.search.semantic.useQuery(
    { query: searchInput, topK: 5 },
    { enabled: doSearch }
  );

  // Generation mutation
  const genMutation = trpc.generation.rag.useMutation();

  const sparkData1 = [
    { v: 4200 },
    { v: 5100 },
    { v: 4800 },
    { v: 6200 },
    { v: 7100 },
    { v: 6800 },
    { v: 8200 },
    { v: 9100 },
    { v: 8700 },
    { v: 10200 },
  ];

  const sparkData2 = [
    { v: 120 },
    { v: 135 },
    { v: 128 },
    { v: 142 },
    { v: 156 },
    { v: 148 },
    { v: 165 },
    { v: 172 },
    { v: 180 },
    { v: 204 },
  ];

  const sparkData3 = [
    { v: 65 },
    { v: 58 },
    { v: 52 },
    { v: 48 },
    { v: 44 },
    { v: 42 },
    { v: 38 },
    { v: 35 },
    { v: 32 },
    { v: 42 },
  ];

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchTerm.trim()) return;
    setSearchInput(searchTerm);
    setDoSearch(true);
    await searchData.refetch();
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!genPrompt.trim()) return;
    setIsGenerating(true);
    setGenResult("");
    try {
      const result = await genMutation.mutateAsync({
        query: genPrompt,
        topK: 5,
      });
      setGenResult(result.response);
    } catch {
      setGenResult("Error generating response. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const getStatusBadge = (status: number) => {
    if (status >= 200 && status < 300) return <span className="badge-success">{status}</span>;
    if (status >= 400) return <span className="badge-error">{status}</span>;
    return <span className="badge-warning">{status}</span>;
  };

  return (
    <div className="p-8 max-w-[1400px] mx-auto">
      {/* Hero Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-light tracking-tight text-white mb-1">
          <FlipText front="API Overview" back="System Health" />
        </h1>
        <p className="text-sm text-white/40">
          {new Date().toLocaleDateString("en-US", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </p>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <KPICard
          title="Total Documents"
          value={kpiData?.totalDocuments ?? 0}
          subtitle="Documents in vector store"
          icon={Database}
          trend="up"
          sparkData={sparkData1}
        />
        <KPICard
          title="Total Chunks"
          value={kpiData?.totalChunks ?? 0}
          subtitle="Embedded text segments"
          icon={Layers}
          trend="up"
          sparkData={sparkData2}
        />
        <KPICard
          title="Avg Latency"
          value={`${kpiData?.avgSearchLatency ?? 0}ms`}
          subtitle="Search response time"
          icon={Clock}
          trend="down"
          sparkData={sparkData3}
        />
      </div>

      {/* RAG Pipeline */}
      <div className="glass-card p-6 mb-8">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-sm font-medium text-white/80 flex items-center gap-2">
            <Activity size={16} className="text-[#4A6DFF]" />
            RAG Data Ingestion Pipeline
          </h2>
          <div className="flex items-center gap-4 text-xs text-white/40 font-mono">
            <span>Processed: {docStats?.byStatus.find((s) => s.status === "completed")?.count ?? 0} docs</span>
            <span>Queue: {docStats?.processingQueue ?? 0}</span>
            <span className="text-emerald-400">Errors: {docStats?.byStatus.find((s) => s.status === "error")?.count ?? 0}</span>
          </div>
        </div>
        <div className="flex items-center justify-center py-4">
          <PipelineNode icon={Globe} label="Crawler" status="active" />
          <PipelineNode icon={Database} label="Storage" status="active" />
          <PipelineNode icon={Scissors} label="Chunking" status="processing" />
          <PipelineNode icon={Zap} label="Embed" status="active" />
          <PipelineNode icon={Layers} label="Vector DB" status="active" isLast />
        </div>
      </div>

      {/* Search + Generation Grid */}
      <div className="grid grid-cols-2 gap-4 mb-8">
        {/* Semantic Search */}
        <div className="glass-card p-5">
          <h2 className="text-sm font-medium text-white/80 mb-4 flex items-center gap-2">
            <Search size={16} className="text-[#4A6DFF]" />
            Semantic Search
          </h2>
          <form onSubmit={handleSearch} className="mb-4">
            <div className="relative">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30"
              />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search documents semantically..."
                className="w-full bg-white/[0.04] border border-white/[0.08] rounded-lg pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[#4A6DFF]/50 focus:ring-1 focus:ring-[#4A6DFF]/20 transition-all"
              />
            </div>
          </form>

          {searchData.isFetching && (
            <div className="flex items-center gap-2 text-xs text-white/40 py-4">
              <Loader2 size={14} className="animate-spin" />
              Searching...
            </div>
          )}

          {searchData.data && (
            <div className="space-y-2 max-h-[240px] overflow-y-auto">
              <p className="text-xs text-white/40 mb-2">
                {searchData.data.results.length} results (
                {searchData.data.latencyMs}ms)
              </p>
              {searchData.data.results.map((result: { id: number; score: number; chunkIndex: number | null; content: string }, i: number) => (
                <div
                  key={result.id}
                  className="p-3 bg-white/[0.03] rounded-lg border border-white/[0.05] animate-slide-in"
                  style={{ animationDelay: `${i * 80}ms` }}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] text-[#4A6DFF] font-mono">
                      Score: {result.score.toFixed(4)}
                    </span>
                    <span className="text-[10px] text-white/30">
                      Chunk #{result.chunkIndex}
                    </span>
                  </div>
                  <p className="text-xs text-white/60 line-clamp-2">
                    {result.content}
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* Tags */}
          <div className="flex flex-wrap gap-2 mt-4">
            {["Enterprise Docs", "API Logs", "Technical Specs", "Research"].map(
              (tag) => (
                <button
                  key={tag}
                  onClick={() => setSearchTerm(tag)}
                  className="px-3 py-1 rounded-full bg-white/[0.04] border border-white/[0.06] text-[11px] text-white/50 hover:bg-white/[0.08] hover:text-white/70 transition-all"
                >
                  {tag}
                </button>
              )
            )}
          </div>
        </div>

        {/* RAG Generation */}
        <div className="glass-card p-5">
          <h2 className="text-sm font-medium text-white/80 mb-4 flex items-center gap-2">
            <Zap size={16} className="text-[#4A6DFF]" />
            Command Generation
          </h2>
          <form onSubmit={handleGenerate}>
            <textarea
              value={genPrompt}
              onChange={(e) => setGenPrompt(e.target.value)}
              placeholder="Enter your prompt for RAG generation..."
              rows={3}
              className="w-full bg-white/[0.04] border border-white/[0.08] rounded-lg px-4 py-2.5 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[#4A6DFF]/50 focus:ring-1 focus:ring-[#4A6DFF]/20 transition-all resize-none mb-3"
            />
            <button
              type="submit"
              disabled={isGenerating || !genPrompt.trim()}
              className="flex items-center gap-2 px-4 py-2 bg-[#4A6DFF] hover:bg-[#3D5CE0] disabled:opacity-50 disabled:cursor-not-allowed rounded-full text-sm font-medium text-white transition-all"
            >
              {isGenerating ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Send size={14} />
                  Generate
                </>
              )}
            </button>
          </form>

          {genResult && (
            <div className="mt-4 p-4 bg-white/[0.03] rounded-lg border border-white/[0.06] animate-slide-in">
              <p className="text-xs text-white/70 whitespace-pre-wrap leading-relaxed">
                {genResult}
              </p>
            </div>
          )}

          {genMutation.data && (
            <div className="flex items-center gap-4 mt-3 text-[10px] text-white/30 font-mono">
              <span>Tokens: {genMutation.data.tokensUsed}</span>
              <span>Latency: {genMutation.data.latencyMs}ms</span>
              <span>Sources: {genMutation.data.sources.length}</span>
            </div>
          )}
        </div>
      </div>

      {/* API Request Trend */}
      {trendData && (
        <div className="glass-card p-5 mb-8">
          <h2 className="text-sm font-medium text-white/80 mb-4 flex items-center gap-2">
            <Activity size={16} className="text-[#4A6DFF]" />
            Request Volume (24h)
          </h2>
          <div className="h-40">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={trendData.labels.map((l, i) => ({
                  label: l,
                  v: trendData.data[i] ?? 0,
                }))}
              >
                <defs>
                  <linearGradient id="trendGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#4A6DFF" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="#4A6DFF" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <Tooltip
                  contentStyle={{
                    background: "rgba(15, 18, 21, 0.9)",
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: "8px",
                    fontSize: "11px",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="v"
                  stroke="#4A6DFF"
                  strokeWidth={2}
                  fill="url(#trendGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* API Request Logs */}
      <div className="glass-card p-5">
        <h2 className="text-sm font-medium text-white/80 mb-4 flex items-center gap-2">
          <FileText size={16} className="text-[#4A6DFF]" />
          Recent API Requests
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/[0.06]">
                <th className="text-left text-[10px] font-medium text-white/40 uppercase tracking-wider py-2 px-3">
                  Timestamp
                </th>
                <th className="text-left text-[10px] font-medium text-white/40 uppercase tracking-wider py-2 px-3">
                  Method
                </th>
                <th className="text-left text-[10px] font-medium text-white/40 uppercase tracking-wider py-2 px-3">
                  Endpoint
                </th>
                <th className="text-left text-[10px] font-medium text-white/40 uppercase tracking-wider py-2 px-3">
                  Status
                </th>
                <th className="text-left text-[10px] font-medium text-white/40 uppercase tracking-wider py-2 px-3">
                  Latency
                </th>
              </tr>
            </thead>
            <tbody>
              {recentLogs?.logs.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="py-8 text-center text-xs text-white/30"
                  >
                    <div className="flex flex-col items-center gap-2">
                      <Activity size={20} className="text-white/10" />
                      <p>No API requests yet. Start using the platform!</p>
                    </div>
                  </td>
                </tr>
              )}
              {recentLogs?.logs.map((log) => (
                <tr
                  key={log.id}
                  className="border-b border-white/[0.03] hover:bg-white/[0.03] transition-colors"
                >
                  <td className="py-2.5 px-3 text-xs text-white/50 font-mono">
                    {log.createdAt
                      ? new Date(log.createdAt).toLocaleTimeString()
                      : "—"}
                  </td>
                  <td className="py-2.5 px-3">
                    <span
                      className={cn(
                        "text-[10px] font-mono font-medium px-2 py-0.5 rounded",
                        log.method === "GET" && "bg-blue-500/10 text-blue-400",
                        log.method === "POST" &&
                          "bg-emerald-500/10 text-emerald-400",
                        log.method === "DELETE" && "bg-red-500/10 text-red-400"
                      )}
                    >
                      {log.method}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-xs text-white/60 font-mono truncate max-w-[200px]">
                    {log.endpoint}
                  </td>
                  <td className="py-2.5 px-3">{getStatusBadge(log.statusCode)}</td>
                  <td className="py-2.5 px-3 text-xs text-white/40 font-mono">
                    {log.latencyMs}ms
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-8 text-center text-[10px] text-white/20 pb-4">
        Cohere RAG Nexus &middot; Enterprise NLP Platform &middot; Powered by Cohere AI
      </div>
    </div>
  );
}
