import { useState } from "react";
import { trpc } from "@/providers/trpc";
import { FlipText } from "@/components/ui-custom/FlipText";
import { Search, Loader2, Layers, ArrowUpDown, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

type SearchMode = "semantic" | "hybrid";

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [mode, setMode] = useState<SearchMode>("semantic");
  const [topK, setTopK] = useState(5);
  const [searchInput, setSearchInput] = useState("");
  const [doSearch, setDoSearch] = useState(false);

  const semanticQuery = trpc.search.semantic.useQuery(
    { query: searchInput, topK },
    { enabled: doSearch && mode === "semantic" }
  );
  const hybridQuery = trpc.search.hybrid.useQuery(
    { query: searchInput, topK },
    { enabled: doSearch && mode === "hybrid" }
  );

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setSearchInput(query);
    setDoSearch(true);
    if (mode === "semantic") {
      await semanticQuery.refetch();
    } else {
      await hybridQuery.refetch();
    }
  };

  const isPending = semanticQuery.isFetching || hybridQuery.isFetching;
  const results = semanticQuery.data?.results ?? hybridQuery.data?.results ?? [];
  const latency =
    semanticQuery.data?.latencyMs ?? hybridQuery.data?.latencyMs ?? 0;

  const exampleQueries = [
    "What is retrieval-augmented generation?",
    "How does Cohere embedding work?",
    "Enterprise document processing pipeline",
    "Vector similarity search explained",
    "Chunking strategies for large documents",
  ];

  return (
    <div className="p-8 max-w-[1000px] mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-light tracking-tight text-white mb-1">
          <FlipText front="Semantic Search" back="Vector Query" />
        </h1>
        <p className="text-sm text-white/40">
          Search your document library using Cohere embeddings
        </p>
      </div>

      {/* Search Controls */}
      <div className="glass-card p-5 mb-6">
        {/* Mode Toggle */}
        <div className="flex items-center gap-2 mb-4">
          <button
            onClick={() => setMode("semantic")}
            className={cn(
              "px-3 py-1.5 rounded-full text-xs font-medium transition-all",
              mode === "semantic"
                ? "bg-[#4A6DFF] text-white"
                : "bg-white/[0.04] text-white/50 hover:bg-white/[0.08]"
            )}
          >
            <span className="flex items-center gap-1.5">
              <Sparkles size={12} />
              Semantic
            </span>
          </button>
          <button
            onClick={() => setMode("hybrid")}
            className={cn(
              "px-3 py-1.5 rounded-full text-xs font-medium transition-all",
              mode === "hybrid"
                ? "bg-[#4A6DFF] text-white"
                : "bg-white/[0.04] text-white/50 hover:bg-white/[0.08]"
            )}
          >
            <span className="flex items-center gap-1.5">
              <ArrowUpDown size={12} />
              Hybrid
            </span>
          </button>
          <div className="flex-1" />
          <div className="flex items-center gap-2">
            <label className="text-xs text-white/40">Top-K:</label>
            <select
              value={topK}
              onChange={(e) => setTopK(Number(e.target.value))}
              className="bg-white/[0.04] border border-white/[0.08] rounded-lg px-2 py-1 text-xs text-white/70 focus:outline-none focus:border-[#4A6DFF]/50"
            >
              <option value={3}>3</option>
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={20}>20</option>
            </select>
          </div>
        </div>

        {/* Search Input */}
        <form onSubmit={handleSearch}>
          <div className="relative">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Enter your search query..."
              className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl pl-12 pr-4 py-3.5 text-base text-white placeholder:text-white/30 focus:outline-none focus:border-[#4A6DFF]/50 focus:ring-1 focus:ring-[#4A6DFF]/20 transition-all"
            />
            <button
              type="submit"
              disabled={isPending || !query.trim()}
              className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-2 px-4 py-2 bg-[#4A6DFF] hover:bg-[#3D5CE0] disabled:opacity-50 rounded-lg text-sm font-medium text-white transition-all"
            >
              {isPending ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <Search size={14} />
              )}
              Search
            </button>
          </div>
        </form>

        {/* Example Queries */}
        <div className="flex flex-wrap gap-2 mt-4">
          {exampleQueries.map((q) => (
            <button
              key={q}
              onClick={() => {
                setQuery(q);
              }}
              className="px-3 py-1.5 rounded-full bg-white/[0.03] border border-white/[0.06] text-[11px] text-white/40 hover:bg-white/[0.06] hover:text-white/60 transition-all"
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      {/* Results */}
      {results.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-xs text-white/40">
              {results.length} results found in {latency}ms
            </p>
            <span className="text-[10px] text-white/20 font-mono">
              Mode: {mode} &middot; Top-K: {topK}
            </span>
          </div>

          {results.map((result: { id: number; documentId: number; chunkIndex: number | null; score: number; content: string; semanticScore?: number; keywordScore?: number }, i: number) => (
            <div
              key={result.id}
              className="glass-card-hover p-4 animate-slide-in"
              style={{ animationDelay: `${i * 100}ms` }}
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-lg bg-[#4A6DFF]/10 flex items-center justify-center">
                    <Layers size={13} className="text-[#4A6DFF]" />
                  </div>
                  <div>
                    <p className="text-xs text-white/40">
                      Document #{result.documentId} &middot; Chunk{" "}
                      {result.chunkIndex}
                    </p>
                  </div>
                </div>
                <span className="text-[10px] font-mono text-[#4A6DFF] bg-[#4A6DFF]/10 px-2 py-0.5 rounded">
                  Score: {result.score.toFixed(4)}
                </span>
              </div>
              <p className="text-sm text-white/60 leading-relaxed pl-10">
                {result.content}
              </p>
              {mode === "hybrid" &&
                "semanticScore" in result &&
                "keywordScore" in result && (
                  <div className="flex items-center gap-4 mt-3 pl-10">
                    <span className="text-[10px] text-white/30">
                      Semantic: {(result.semanticScore as number).toFixed(3)}
                    </span>
                    <span className="text-[10px] text-white/30">
                      Keyword: {(result.keywordScore as number).toFixed(3)}
                    </span>
                  </div>
                )}
            </div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!isPending && results.length === 0 && query && (
        <div className="glass-card p-8 text-center">
          <Search size={24} className="mx-auto text-white/10 mb-3" />
          <p className="text-sm text-white/40">No results found</p>
          <p className="text-xs text-white/20 mt-1">
            Try a different query or add more documents
          </p>
        </div>
      )}
    </div>
  );
}
