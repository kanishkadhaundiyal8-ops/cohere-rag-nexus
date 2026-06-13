import { useState, useCallback } from "react";
import { trpc } from "@/providers/trpc";
import { FlipText } from "@/components/ui-custom/FlipText";
import {
  Upload,
  FileText,
  Trash2,
  Loader2,
  CheckCircle,
  AlertCircle,
  Clock,
  RefreshCw,
  Plus,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

const statusConfig = {
  pending: { badge: "badge-warning", icon: Clock, label: "Pending" },
  processing: { badge: "badge-processing", icon: Loader2, label: "Processing" },
  completed: { badge: "badge-success", icon: CheckCircle, label: "Completed" },
  error: { badge: "badge-error", icon: AlertCircle, label: "Error" },
};

export default function Documents() {
  const [showCreate, setShowCreate] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");
  const [dragOver, setDragOver] = useState(false);
  const [processingId, setProcessingId] = useState<number | null>(null);

  const utils = trpc.useUtils();
  const { data: docList, isLoading } = trpc.document.list.useQuery({
    page: 1,
    limit: 50,
  });
  const { data: stats } = trpc.document.stats.useQuery();

  const createMutation = trpc.document.create.useMutation({
    onSuccess: () => {
      utils.document.list.invalidate();
      utils.document.stats.invalidate();
      setNewTitle("");
      setNewContent("");
      setShowCreate(false);
    },
  });

  const deleteMutation = trpc.document.delete.useMutation({
    onSuccess: () => {
      utils.document.list.invalidate();
      utils.document.stats.invalidate();
    },
  });

  const processMutation = trpc.document.process.useMutation({
    onSuccess: () => {
      utils.document.list.invalidate();
      utils.document.stats.invalidate();
      utils.analytics.kpiSummary.invalidate();
      setProcessingId(null);
    },
    onError: () => setProcessingId(null),
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newContent.trim()) return;
    await createMutation.mutateAsync({
      title: newTitle,
      content: newContent,
      source: "manual",
    });
  };

  const handleProcess = async (id: number) => {
    setProcessingId(id);
    await processMutation.mutateAsync({ id });
  };

  const handleDrop = useCallback(
    async (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      const file = e.dataTransfer.files[0];
      if (!file) return;
      await handleFile(file);
    },
    []
  );

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await handleFile(file);
  };

  const handleFile = async (file: File) => {
    const text = await file.text();
    await createMutation.mutateAsync({
      title: file.name,
      content: text,
      source: "upload",
    });
  };

  return (
    <div className="p-8 max-w-[1200px] mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-light tracking-tight text-white mb-1">
            <FlipText front="Documents" back="Library" />
          </h1>
          <p className="text-sm text-white/40">
            {stats?.total ?? 0} documents &middot; {stats?.processed ?? 0} processed &middot;{" "}
            {stats?.pending ?? 0} pending
          </p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-[#4A6DFF] hover:bg-[#3D5CE0] rounded-full text-sm font-medium text-white transition-all"
        >
          <Plus size={16} />
          New Document
        </button>
      </div>

      {/* Upload Zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        className={cn(
          "glass-card p-8 mb-6 text-center transition-all duration-300 border-dashed",
          dragOver
            ? "border-[#4A6DFF]/40 bg-[#4A6DFF]/[0.04]"
            : "border-white/[0.08] hover:border-white/[0.15]"
        )}
      >
        <Upload
          size={28}
          className={cn(
            "mx-auto mb-3 transition-colors",
            dragOver ? "text-[#4A6DFF]" : "text-white/20"
          )}
        />
        <p className="text-sm text-white/60 mb-1">
          Drop a file here, or{" "}
          <label className="text-[#4A6DFF] cursor-pointer hover:underline">
            browse
            <input
              type="file"
              className="hidden"
              accept=".txt,.md,.json,.csv"
              onChange={handleFileSelect}
            />
          </label>
        </p>
        <p className="text-xs text-white/30">Supports .txt, .md, .json, .csv</p>
      </div>

      {/* Create Document Modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="glass-card p-6 w-[600px] max-w-[90vw]">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-medium text-white">
                Create Document
              </h3>
              <button
                onClick={() => setShowCreate(false)}
                className="text-white/40 hover:text-white transition-colors"
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleCreate}>
              <div className="mb-4">
                <label className="block text-xs text-white/50 mb-1.5">
                  Title
                </label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Document title..."
                  className="w-full bg-white/[0.04] border border-white/[0.08] rounded-lg px-4 py-2.5 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[#4A6DFF]/50 transition-all"
                />
              </div>
              <div className="mb-5">
                <label className="block text-xs text-white/50 mb-1.5">
                  Content
                </label>
                <textarea
                  value={newContent}
                  onChange={(e) => setNewContent(e.target.value)}
                  placeholder="Paste document content here..."
                  rows={8}
                  className="w-full bg-white/[0.04] border border-white/[0.08] rounded-lg px-4 py-2.5 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[#4A6DFF]/50 transition-all resize-none font-mono"
                />
              </div>
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowCreate(false)}
                  className="px-4 py-2 rounded-lg text-sm text-white/60 hover:text-white hover:bg-white/[0.06] transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={
                    createMutation.isPending ||
                    !newTitle.trim() ||
                    !newContent.trim()
                  }
                  className="flex items-center gap-2 px-4 py-2 bg-[#4A6DFF] hover:bg-[#3D5CE0] disabled:opacity-50 rounded-full text-sm font-medium text-white transition-all"
                >
                  {createMutation.isPending ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <Plus size={14} />
                  )}
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Documents List */}
      <div className="glass-card overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 size={20} className="animate-spin text-white/30" />
          </div>
        ) : docList?.documents.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <FileText size={32} className="text-white/10 mb-3" />
            <p className="text-sm text-white/40 mb-1">No documents yet</p>
            <p className="text-xs text-white/20">
              Upload a file or create a document to get started
            </p>
          </div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/[0.06]">
                <th className="text-left text-[10px] font-medium text-white/40 uppercase tracking-wider py-3 px-5">
                  Document
                </th>
                <th className="text-left text-[10px] font-medium text-white/40 uppercase tracking-wider py-3 px-4">
                  Status
                </th>
                <th className="text-left text-[10px] font-medium text-white/40 uppercase tracking-wider py-3 px-4">
                  Chunks
                </th>
                <th className="text-left text-[10px] font-medium text-white/40 uppercase tracking-wider py-3 px-4">
                  Tokens
                </th>
                <th className="text-left text-[10px] font-medium text-white/40 uppercase tracking-wider py-3 px-4">
                  Source
                </th>
                <th className="text-right text-[10px] font-medium text-white/40 uppercase tracking-wider py-3 px-5">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {docList?.documents.map((doc) => {
                const status =
                  statusConfig[doc.status as keyof typeof statusConfig];
                const StatusIcon = status?.icon ?? Clock;

                return (
                  <tr
                    key={doc.id}
                    className="border-b border-white/[0.03] hover:bg-white/[0.02] transition-colors"
                  >
                    <td className="py-3 px-5">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-white/[0.04] flex items-center justify-center">
                          <FileText size={14} className="text-white/30" />
                        </div>
                        <div>
                          <p className="text-sm text-white/80 font-medium">
                            {doc.title}
                          </p>
                          <p className="text-[10px] text-white/30 font-mono">
                            ID: {doc.id}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className={cn("inline-flex items-center gap-1", status?.badge)}>
                        <StatusIcon
                          size={10}
                          className={cn(
                            doc.status === "processing" && "animate-spin"
                          )}
                        />
                        {status?.label}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-sm text-white/50 font-mono">
                      {doc.chunkCount ?? "—"}
                    </td>
                    <td className="py-3 px-4 text-sm text-white/50 font-mono">
                      {doc.tokenCount?.toLocaleString() ?? "—"}
                    </td>
                    <td className="py-3 px-4">
                      <span className="text-[10px] text-white/40 bg-white/[0.04] px-2 py-0.5 rounded">
                        {doc.source}
                      </span>
                    </td>
                    <td className="py-3 px-5">
                      <div className="flex items-center justify-end gap-1">
                        {doc.status === "pending" && (
                          <button
                            onClick={() => handleProcess(doc.id)}
                            disabled={processingId === doc.id}
                            className="p-1.5 rounded-lg text-white/40 hover:text-[#4A6DFF] hover:bg-[#4A6DFF]/10 transition-all"
                            title="Process"
                          >
                            {processingId === doc.id ? (
                              <Loader2 size={14} className="animate-spin" />
                            ) : (
                              <RefreshCw size={14} />
                            )}
                          </button>
                        )}
                        <button
                          onClick={() => {
                            if (
                              confirm("Delete this document?")
                            ) {
                              deleteMutation.mutate({ id: doc.id });
                            }
                          }}
                          className="p-1.5 rounded-lg text-white/40 hover:text-red-400 hover:bg-red-500/10 transition-all"
                          title="Delete"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
