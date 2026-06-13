import { Link, useLocation } from "react-router";
import {
  LayoutDashboard,
  FileText,
  Search,
  MessageSquare,
  BarChart3,
  Settings,
} from "lucide-react";
import { FlipText } from "./FlipText";
import { cn } from "@/lib/utils";

const navItems = [
  { path: "/", icon: LayoutDashboard, label: "Dashboard", flip: "Overview" },
  { path: "/documents", icon: FileText, label: "Documents", flip: "Library" },
  { path: "/search", icon: Search, label: "Search", flip: "Semantic" },
  { path: "/chat", icon: MessageSquare, label: "RAG Chat", flip: "Generate" },
  { path: "/analytics", icon: BarChart3, label: "Analytics", flip: "Insights" },
  { path: "/settings", icon: Settings, label: "Settings", flip: "Config" },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const location = useLocation();

  return (
    <div className="flex h-screen w-screen overflow-hidden relative z-10">
      {/* Sidebar */}
      <aside className="w-[240px] min-w-[240px] glass-surface border-r border-white/[0.08] flex flex-col">
        {/* Logo */}
        <div className="px-6 py-5 border-b border-white/[0.06]">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#4A6DFF] flex items-center justify-center">
              <span className="text-white font-bold text-sm">C</span>
            </div>
            <span className="text-white font-semibold text-[15px] tracking-tight">
              Cohere Nexus
            </span>
          </Link>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;

            return (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 group",
                  isActive
                    ? "bg-white/10 text-white border-l-2 border-[#4A6DFF]"
                    : "text-white/60 hover:bg-white/[0.06] hover:text-white border-l-2 border-transparent"
                )}
              >
                <Icon
                  size={18}
                  className={cn(
                    "transition-colors",
                    isActive ? "text-[#4A6DFF]" : "text-white/40 group-hover:text-white/60"
                  )}
                />
                <FlipText front={item.label} back={item.flip} />
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="px-5 py-4 border-t border-white/[0.06]">
          <div className="flex items-center gap-2 text-xs text-white/40">
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>API Connected</span>
          </div>
          <p className="text-[10px] text-white/20 mt-1.5">v1.0.0 &middot; Enterprise</p>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto overflow-x-hidden">
        {children}
      </main>
    </div>
  );
}
