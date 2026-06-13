import { useState } from "react";
import { trpc } from "@/providers/trpc";
import { FlipText } from "@/components/ui-custom/FlipText";
import {
  Activity,
  Database,
  Search,
  MessageSquare,
  Clock,
  TrendingUp,
  Layers,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { cn } from "@/lib/utils";

export default function AnalyticsPage() {
  const [period, setPeriod] = useState<"hour" | "day" | "week">("hour");

  const { data: kpiData } = trpc.analytics.kpiSummary.useQuery();
  const { data: trendData } = trpc.analytics.requestTrend.useQuery({ period });
  const { data: docStats } = trpc.analytics.documentStats.useQuery();
  const { data: searchAnalytics } = trpc.analytics.searchAnalytics.useQuery();

  const statCards = [
    {
      title: "Total Documents",
      value: kpiData?.totalDocuments ?? 0,
      icon: Database,
      color: "#4A6DFF",
    },
    {
      title: "Total Chunks",
      value: kpiData?.totalChunks ?? 0,
      icon: Layers,
      color: "#6366F1",
    },
    {
      title: "Total Searches",
      value: kpiData?.totalSearches ?? 0,
      icon: Search,
      color: "#8B5CF6",
    },
    {
      title: "Total Generations",
      value: kpiData?.totalGenerations ?? 0,
      icon: MessageSquare,
      color: "#A78BFA",
    },
    {
      title: "Avg Search Latency",
      value: `${kpiData?.avgSearchLatency ?? 0}ms`,
      icon: Clock,
      color: "#4A6DFF",
    },
    {
      title: "Avg Gen Latency",
      value: `${kpiData?.avgGenerationLatency ?? 0}ms`,
      icon: TrendingUp,
      color: "#6366F1",
    },
  ];

  const statusColors: Record<string, string> = {
    pending: "#F59E0B",
    processing: "#8B5CF6",
    completed: "#10B981",
    error: "#EF4444",
  };

  const pieData =
    docStats?.byStatus.map((s) => ({
      name: s.status,
      value: s.count,
      color: statusColors[s.status] ?? "#6B7280",
    })) ?? [];

  return (
    <div className="p-8 max-w-[1200px] mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-light tracking-tight text-white mb-1">
          <FlipText front="Analytics" back="Insights" />
        </h1>
        <p className="text-sm text-white/40">
          Platform usage metrics and performance analytics
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.title} className="glass-card-hover p-4">
              <div className="flex items-center gap-3 mb-3">
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center"
                  style={{ backgroundColor: `${stat.color}15` }}
                >
                  <Icon size={16} style={{ color: stat.color }} />
                </div>
                <span className="text-xs text-white/40">{stat.title}</span>
              </div>
              <p className="text-xl font-light text-white tracking-tight">
                {typeof stat.value === "number"
                  ? stat.value.toLocaleString()
                  : stat.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-2 gap-4 mb-8">
        {/* Request Trend */}
        <div className="glass-card p-5">
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-sm font-medium text-white/80 flex items-center gap-2">
              <Activity size={14} className="text-[#4A6DFF]" />
              Request Volume
            </h3>
            <div className="flex gap-1">
              {(["hour", "day", "week"] as const).map((p) => (
                <button
                  key={p}
                  onClick={() => setPeriod(p)}
                  className={cn(
                    "px-2.5 py-1 rounded-md text-[10px] font-medium uppercase transition-all",
                    period === p
                      ? "bg-[#4A6DFF] text-white"
                      : "bg-white/[0.04] text-white/40 hover:bg-white/[0.08]"
                  )}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
          <div className="h-52">
            {trendData && (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={trendData.labels.map((l, i) => ({
                    label: l,
                    v: trendData.data[i] ?? 0,
                  }))}
                >
                  <defs>
                    <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#4A6DFF" stopOpacity={0.3} />
                      <stop offset="100%" stopColor="#4A6DFF" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis
                    dataKey="label"
                    tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 10 }}
                    axisLine={{ stroke: "rgba(255,255,255,0.06)" }}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                  />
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
                    fill="url(#areaGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Document Status Distribution */}
        <div className="glass-card p-5">
          <h3 className="text-sm font-medium text-white/80 mb-5 flex items-center gap-2">
            <Database size={14} className="text-[#4A6DFF]" />
            Document Status
          </h3>
          <div className="h-52 flex items-center">
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      background: "rgba(15, 18, 21, 0.9)",
                      border: "1px solid rgba(255,255,255,0.1)",
                      borderRadius: "8px",
                      fontSize: "11px",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="w-full text-center text-xs text-white/30">
                No documents yet
              </div>
            )}
          </div>
          <div className="flex flex-wrap justify-center gap-3 mt-2">
            {pieData.map((item) => (
              <div key={item.name} className="flex items-center gap-1.5">
                <div
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: item.color }}
                />
                <span className="text-[10px] text-white/40 capitalize">
                  {item.name} ({item.value})
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Search Analytics */}
      <div className="glass-card p-5 mb-8">
        <h3 className="text-sm font-medium text-white/80 mb-4 flex items-center gap-2">
          <Search size={14} className="text-[#4A6DFF]" />
          Search Analytics
        </h3>
        <div className="grid grid-cols-3 gap-6 mb-5">
          <div className="text-center">
            <p className="text-lg font-light text-white">
              {searchAnalytics?.totalSearches ?? 0}
            </p>
            <p className="text-[10px] text-white/40 uppercase tracking-wider mt-1">
              Total Searches
            </p>
          </div>
          <div className="text-center">
            <p className="text-lg font-light text-white">
              {searchAnalytics?.avgResultsPerSearch ?? 0}
            </p>
            <p className="text-[10px] text-white/40 uppercase tracking-wider mt-1">
              Avg Results
            </p>
          </div>
          <div className="text-center">
            <p className="text-lg font-light text-white">
              {searchAnalytics?.avgSearchLatency ?? 0}ms
            </p>
            <p className="text-[10px] text-white/40 uppercase tracking-wider mt-1">
              Avg Latency
            </p>
          </div>
        </div>

        {/* Recent Queries */}
        {searchAnalytics?.recentQueries &&
          searchAnalytics.recentQueries.length > 0 && (
            <div>
              <p className="text-[10px] text-white/30 uppercase tracking-wider mb-3">
                Recent Queries
              </p>
              <div className="space-y-2">
                {searchAnalytics.recentQueries.map((q, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between py-2 px-3 bg-white/[0.02] rounded-lg"
                  >
                    <p className="text-xs text-white/60 truncate max-w-[60%]">
                      {q.query}
                    </p>
                    <div className="flex items-center gap-4 text-[10px] text-white/30 font-mono">
                      <span>{q.resultsCount} results</span>
                      <span>{q.latencyMs}ms</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
      </div>

      {/* Footer */}
      <div className="text-center text-[10px] text-white/20 pb-4">
        Analytics are updated in real-time &middot; Data retention: 30 days
      </div>
    </div>
  );
}
