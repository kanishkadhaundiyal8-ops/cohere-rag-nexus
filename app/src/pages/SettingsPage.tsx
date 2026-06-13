import { useState } from "react";
import { FlipText } from "@/components/ui-custom/FlipText";
import {
  Key,
  Database,
  Shield,
  Zap,
  Info,
  CheckCircle,
  Copy,
  ExternalLink,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface SettingSection {
  id: string;
  title: string;
  description: string;
  icon: React.ElementType;
}

const sections: SettingSection[] = [
  {
    id: "api",
    title: "API Configuration",
    description: "Cohere API key and endpoint settings",
    icon: Key,
  },
  {
    id: "database",
    title: "Database",
    description: "Connection status and schema info",
    icon: Database,
  },
  {
    id: "security",
    title: "Security",
    description: "Rate limiting and access controls",
    icon: Shield,
  },
  {
    id: "models",
    title: "AI Models",
    description: "Model configuration and parameters",
    icon: Zap,
  },
  {
    id: "about",
    title: "About",
    description: "Platform version and credits",
    icon: Info,
  },
];

export default function SettingsPage() {
  const [activeSection, setActiveSection] = useState("api");
  const [copied, setCopied] = useState(false);

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const renderSection = () => {
    switch (activeSection) {
      case "api":
        return (
          <div className="space-y-6">
            <div>
              <label className="block text-xs text-white/50 mb-2">
                Cohere API Key
              </label>
              <div className="relative">
                <input
                  type="text"
                  value="••••••••••••••••••••••••••"
                  readOnly
                  className="w-full bg-white/[0.04] border border-white/[0.08] rounded-lg px-4 py-2.5 text-sm text-white/40 font-mono focus:outline-none"
                />
                <button
                  onClick={() => handleCopy("COHERE_API_KEY_PLACEHOLDER")}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-md text-white/30 hover:text-white/60 hover:bg-white/[0.06] transition-all"
                >
                  {copied ? (
                    <CheckCircle size={14} className="text-emerald-400" />
                  ) : (
                    <Copy size={14} />
                  )}
                </button>
              </div>
              <p className="text-[10px] text-white/30 mt-1.5">
                Set via COHERE_API_KEY environment variable
              </p>
            </div>

            <div>
              <label className="block text-xs text-white/50 mb-2">
                API Endpoint
              </label>
              <div className="flex items-center gap-2">
                <code className="flex-1 bg-white/[0.04] border border-white/[0.08] rounded-lg px-4 py-2.5 text-sm text-white/40 font-mono">
                  https://api.cohere.com/v1
                </code>
                <a
                  href="https://docs.cohere.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2.5 rounded-lg bg-white/[0.04] border border-white/[0.08] text-white/30 hover:text-white/60 transition-all"
                >
                  <ExternalLink size={14} />
                </a>
              </div>
            </div>

            <div>
              <label className="block text-xs text-white/50 mb-2">
                Rate Limit
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="number"
                  defaultValue={100}
                  className="w-24 bg-white/[0.04] border border-white/[0.08] rounded-lg px-3 py-2 text-sm text-white/60 focus:outline-none focus:border-[#4A6DFF]/50"
                />
                <span className="text-xs text-white/40">requests per minute</span>
              </div>
            </div>

            <div className="pt-4 border-t border-white/[0.06]">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle size={14} className="text-emerald-400" />
                <span className="text-xs text-emerald-400">
                  API connection healthy
                </span>
              </div>
              <p className="text-[10px] text-white/30">
                Last checked: {new Date().toLocaleTimeString()}
              </p>
            </div>
          </div>
        );

      case "database":
        return (
          <div className="space-y-6">
            <div className="glass-card p-4 bg-white/[0.02]">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs text-white/50">Connection Status</span>
                <span className="badge-success flex items-center gap-1">
                  <CheckCircle size={10} />
                  Connected
                </span>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-white/40">Engine</span>
                  <span className="text-white/60 font-mono">MySQL 8.0</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-white/40">ORM</span>
                  <span className="text-white/60 font-mono">Drizzle</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-white/40">Tables</span>
                  <span className="text-white/60 font-mono">6</span>
                </div>
              </div>
            </div>

            <div>
              <h4 className="text-xs text-white/50 mb-3">Schema</h4>
              <div className="space-y-2">
                {["users", "documents", "chunks", "searchQueries", "generationLogs", "apiUsage"].map(
                  (table) => (
                    <div
                      key={table}
                      className="flex items-center justify-between py-2 px-3 bg-white/[0.02] rounded-lg"
                    >
                      <span className="text-xs text-white/60 font-mono">
                        {table}
                      </span>
                      <Database size={12} className="text-white/20" />
                    </div>
                  )
                )}
              </div>
            </div>
          </div>
        );

      case "security":
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between py-3">
              <div>
                <p className="text-sm text-white/70">Rate Limiting</p>
                <p className="text-[10px] text-white/30">
                  Limit requests per IP address
                </p>
              </div>
              <div className="w-10 h-6 bg-[#4A6DFF] rounded-full relative cursor-pointer">
                <div className="absolute right-0.5 top-0.5 w-5 h-5 bg-white rounded-full shadow" />
              </div>
            </div>
            <div className="flex items-center justify-between py-3">
              <div>
                <p className="text-sm text-white/70">Request Logging</p>
                <p className="text-[10px] text-white/30">
                  Log all API requests for audit
                </p>
              </div>
              <div className="w-10 h-6 bg-[#4A6DFF] rounded-full relative cursor-pointer">
                <div className="absolute right-0.5 top-0.5 w-5 h-5 bg-white rounded-full shadow" />
              </div>
            </div>
            <div className="flex items-center justify-between py-3">
              <div>
                <p className="text-sm text-white/70">Input Validation</p>
                <p className="text-[10px] text-white/30">
                  Strict Zod schema validation
                </p>
              </div>
              <div className="w-10 h-6 bg-[#4A6DFF] rounded-full relative cursor-pointer">
                <div className="absolute right-0.5 top-0.5 w-5 h-5 bg-white rounded-full shadow" />
              </div>
            </div>
          </div>
        );

      case "models":
        return (
          <div className="space-y-6">
            <div>
              <label className="block text-xs text-white/50 mb-2">
                Embedding Model
              </label>
              <select className="w-full bg-white/[0.04] border border-white/[0.08] rounded-lg px-4 py-2.5 text-sm text-white/60 focus:outline-none focus:border-[#4A6DFF]/50">
                <option>embed-v3 (1024-dim)</option>
                <option>embed-v2 (4096-dim)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-white/50 mb-2">
                Generation Model
              </label>
              <select className="w-full bg-white/[0.04] border border-white/[0.08] rounded-lg px-4 py-2.5 text-sm text-white/60 focus:outline-none focus:border-[#4A6DFF]/50">
                <option>command-r-plus</option>
                <option>command-r</option>
                <option>command</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-white/50 mb-2">
                Temperature
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  defaultValue="0.3"
                  className="flex-1 accent-[#4A6DFF]"
                />
                <span className="text-xs text-white/60 font-mono w-10 text-right">
                  0.3
                </span>
              </div>
              <p className="text-[10px] text-white/30 mt-1">
                Lower = more factual, Higher = more creative
              </p>
            </div>
            <div>
              <label className="block text-xs text-white/50 mb-2">
                Max Tokens
              </label>
              <input
                type="number"
                defaultValue={1024}
                className="w-full bg-white/[0.04] border border-white/[0.08] rounded-lg px-4 py-2.5 text-sm text-white/60 focus:outline-none focus:border-[#4A6DFF]/50"
              />
            </div>
          </div>
        );

      case "about":
        return (
          <div className="space-y-6">
            <div className="text-center py-6">
              <div className="w-16 h-16 rounded-2xl bg-[#4A6DFF] flex items-center justify-center mx-auto mb-4">
                <span className="text-white font-bold text-2xl">C</span>
              </div>
              <h3 className="text-lg font-medium text-white mb-1">
                Cohere RAG Nexus
              </h3>
              <p className="text-xs text-white/40">
                Enterprise NLP Platform
              </p>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between py-2 border-b border-white/[0.04]">
                <span className="text-xs text-white/40">Version</span>
                <span className="text-xs text-white/60 font-mono">1.0.0</span>
              </div>
              <div className="flex justify-between py-2 border-b border-white/[0.04]">
                <span className="text-xs text-white/40">Stack</span>
                <span className="text-xs text-white/60 font-mono">
                  React + FastAPI + Cohere
                </span>
              </div>
              <div className="flex justify-between py-2 border-b border-white/[0.04]">
                <span className="text-xs text-white/40">Database</span>
                <span className="text-xs text-white/60 font-mono">MySQL + Drizzle ORM</span>
              </div>
              <div className="flex justify-between py-2 border-b border-white/[0.04]">
                <span className="text-xs text-white/40">API Framework</span>
                <span className="text-xs text-white/60 font-mono">tRPC + Hono</span>
              </div>
              <div className="flex justify-between py-2 border-b border-white/[0.04]">
                <span className="text-xs text-white/40">AI Models</span>
                <span className="text-xs text-white/60 font-mono">
                  Cohere Command-R, Embed-v3
                </span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-xs text-white/40">License</span>
                <span className="text-xs text-white/60 font-mono">Enterprise</span>
              </div>
            </div>

            <div className="text-center pt-4">
              <p className="text-[10px] text-white/20">
                Built with React 19, TypeScript, Tailwind CSS, shadcn/ui
              </p>
              <p className="text-[10px] text-white/20 mt-1">
                &copy; 2026 Cohere RAG Nexus. All rights reserved.
              </p>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="p-8 max-w-[900px] mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-light tracking-tight text-white mb-1">
          <FlipText front="Settings" back="Config" />
        </h1>
        <p className="text-sm text-white/40">
          Platform configuration and preferences
        </p>
      </div>

      <div className="flex gap-6">
        {/* Sidebar */}
        <div className="w-[220px] flex-shrink-0 space-y-1">
          {sections.map((section) => {
            const Icon = section.icon;
            return (
              <button
                key={section.id}
                onClick={() => setActiveSection(section.id)}
                className={cn(
                  "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all text-left",
                  activeSection === section.id
                    ? "bg-white/10 text-white"
                    : "text-white/50 hover:bg-white/[0.04] hover:text-white/70"
                )}
              >
                <Icon
                  size={16}
                  className={
                    activeSection === section.id
                      ? "text-[#4A6DFF]"
                      : "text-white/30"
                  }
                />
                <div>
                  <p className="text-xs font-medium">{section.title}</p>
                  <p className="text-[10px] text-white/30 truncate max-w-[140px]">
                    {section.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Content */}
        <div className="flex-1 glass-card p-6">{renderSection()}</div>
      </div>
    </div>
  );
}
