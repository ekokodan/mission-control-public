import { useState, useEffect, useCallback } from "react";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import Layout from "../components/Layout";
import { formatDistanceToNow } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bot,
  MessageSquare,
  Clock,
  Cpu,
  ChevronDown,
  DollarSign,
  Zap,
  FileText,
  Timer,
  RefreshCw,
  Wifi,
  WifiOff,
  Activity,
} from "lucide-react";
import { localApi, isLocal, type LiveSession, type SessionsResponse } from "../lib/local-api";

// ─── Types ────────────────────────────────────────────────────────────────────

type AgentType = "all" | "channel" | "cron" | "main" | "subagent";
type StatusFilter = "all" | "active" | "idle" | "done" | "error";
type ViewMode = "live" | "convex";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function classifySession(session: LiveSession): AgentType {
  const key = session.key || "";
  const label = (session.label || "").toLowerCase();
  if (key.includes(":main:discord:") || key.includes(":main:telegram:") || key.includes(":main:signal:")) return "channel";
  if (key === "agent:main" || label.includes("main")) return "main";
  if (key.includes("subagent:")) return "subagent";
  if (label.startsWith("cron:") || key.startsWith("cron:")) return "cron";
  return "subagent";
}

function getSessionKind(session: LiveSession): string {
  if (session.kind) return session.kind;
  const key = session.key || "";
  if (key.includes("subagent:")) return "subagent";
  if (key.includes("discord:")) return "discord";
  return "session";
}

function getAgentIcon(type: AgentType) {
  switch (type) {
    case "main":     return <Bot className="w-5 h-5" />;
    case "channel":  return <MessageSquare className="w-5 h-5" />;
    case "cron":     return <Clock className="w-5 h-5" />;
    case "subagent": return <Cpu className="w-5 h-5" />;
    default:         return <Bot className="w-5 h-5" />;
  }
}

function getAgentGradient(type: AgentType): string {
  switch (type) {
    case "main":     return "from-purple-500/20 via-purple-500/10 to-transparent";
    case "channel":  return "from-blue-500/20 via-blue-500/10 to-transparent";
    case "cron":     return "from-orange-500/20 via-orange-500/10 to-transparent";
    case "subagent": return "from-cyan-500/20 via-cyan-500/10 to-transparent";
    default:         return "from-zinc-500/10 via-zinc-500/5 to-transparent";
  }
}

function getAccentClasses(type: AgentType): { bg: string; text: string } {
  switch (type) {
    case "main":     return { bg: "bg-purple-500/10", text: "text-purple-400" };
    case "channel":  return { bg: "bg-blue-500/10", text: "text-blue-400" };
    case "cron":     return { bg: "bg-orange-500/10", text: "text-orange-400" };
    case "subagent": return { bg: "bg-cyan-500/10", text: "text-cyan-400" };
    default:         return { bg: "bg-zinc-500/10", text: "text-zinc-400" };
  }
}

function getStatusDot(isActive: boolean) {
  return (
    <div className={`w-2.5 h-2.5 rounded-full shadow-lg ${
      isActive
        ? "bg-emerald-400 shadow-emerald-400/50 animate-pulse"
        : "bg-zinc-500"
    }`} />
  );
}

function formatTokens(tokens: number): string {
  if (tokens < 1000) return `${tokens}`;
  if (tokens < 1000000) return `${(tokens / 1000).toFixed(1)}k`;
  return `${(tokens / 1000000).toFixed(2)}M`;
}

function formatDuration(ms: number): string {
  const s = Math.floor(ms / 1000);
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ${s % 60}s`;
  const h = Math.floor(m / 60);
  return `${h}h ${m % 60}m`;
}

function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`bg-white/[0.04] rounded animate-pulse ${className}`} />;
}

// ─── Live Session Card ────────────────────────────────────────────────────────

function LiveSessionCard({
  session,
  expanded,
  onToggle,
}: {
  session: LiveSession;
  expanded: boolean;
  onToggle: () => void;
}) {
  const type = classifySession(session);
  const icon = getAgentIcon(type);
  const gradient = getAgentGradient(type);
  const accent = getAccentClasses(type);
  const isActive = (session.updatedAt || 0) > Date.now() - 5 * 60 * 1000; // Active in last 5 min
  const contextMax = session.contextTokens || 200000;
  const contextPercent = session.totalTokens
    ? Math.min(100, Math.round((session.totalTokens / contextMax) * 100))
    : 0;

  const displayName = session.label || session.displayName || session.key.split(":").pop() || "Unknown";
  const kind = getSessionKind(session);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="bg-white/[0.02] border border-white/[0.06] rounded-2xl overflow-hidden hover:border-white/[0.12] transition-all cursor-pointer"
      onClick={onToggle}
    >
      {/* Top accent stripe */}
      <div className={`h-0.5 bg-gradient-to-r ${gradient}`} />

      <div className="p-5">
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className={`p-2.5 ${accent.bg} rounded-xl ${accent.text} shrink-0`}>
              {icon}
            </div>
            <div className="min-w-0">
              <h3 className="font-semibold text-white/90 text-base truncate">{displayName}</h3>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider px-1.5 py-0.5 bg-white/[0.03] rounded">
                  {kind}
                </span>
                {session.model && (
                  <span className="text-[10px] font-mono text-zinc-500 truncate">
                    {session.model.split("/").pop()}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {getStatusDot(isActive)}
            <motion.div animate={{ rotate: expanded ? 180 : 0 }} transition={{ duration: 0.2 }}>
              <ChevronDown className="w-4 h-4 text-zinc-500" />
            </motion.div>
          </div>
        </div>

        {/* Metrics row */}
        <div className="flex items-center gap-4 mb-3 text-xs text-zinc-500">
          {session.updatedAt && (
            <span>Active {formatDistanceToNow(new Date(session.updatedAt), { addSuffix: true })}</span>
          )}
          {session.totalTokens !== undefined && session.totalTokens > 0 && (
            <span className="font-mono">{formatTokens(session.totalTokens)} tokens</span>
          )}
        </div>

        {/* Context usage bar */}
        {session.totalTokens !== undefined && session.totalTokens > 0 && (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-zinc-500">Context</span>
              <span className="font-mono text-zinc-500">
                {formatTokens(session.totalTokens)} / {formatTokens(contextMax)}
              </span>
            </div>
            <div className="h-1.5 bg-white/[0.04] rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${contextPercent}%` }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                className={`h-full rounded-full ${
                  contextPercent > 80
                    ? "bg-red-500"
                    : contextPercent > 60
                    ? "bg-orange-400"
                    : "bg-blue-500"
                }`}
              />
            </div>
            <div className="flex justify-end">
              <span className={`text-[10px] font-mono ${
                contextPercent > 80 ? "text-red-400" : contextPercent > 60 ? "text-orange-400" : "text-zinc-600"
              }`}>
                {contextPercent}%
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Expanded details */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="border-t border-white/[0.06] overflow-hidden"
          >
            <div className="p-5 space-y-4 bg-white/[0.01]">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-zinc-500 text-xs mb-1">Session Key</p>
                  <p className="font-mono text-white/70 text-xs break-all">{session.key}</p>
                </div>
                <div>
                  <p className="text-zinc-500 text-xs mb-1">Model</p>
                  <p className="font-mono text-white/80 text-sm">{session.model || "—"}</p>
                </div>
                <div>
                  <p className="text-zinc-500 text-xs mb-1">Channel</p>
                  <p className="font-mono text-white/80">{session.channel || "—"}</p>
                </div>
                <div>
                  <p className="text-zinc-500 text-xs mb-1">Session ID</p>
                  <p className="font-mono text-white/80 text-xs truncate">{session.sessionId || "—"}</p>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ─── Convex Agent Card (legacy) ───────────────────────────────────────────────

function ConvexAgentCard({ agent, expanded, onToggle }: { agent: any; expanded: boolean; onToggle: () => void }) {
  const key = agent.sessionKey || "";
  const label = (agent.label || "").toLowerCase();
  const type: AgentType = key === "main" || label.includes("main") ? "main"
    : label.startsWith("#") || key.startsWith("discord:") ? "channel"
    : label.startsWith("cron:") ? "cron" : "subagent";

  const icon = getAgentIcon(type);
  const gradient = getAgentGradient(type);
  const accent = getAccentClasses(type);
  const lastActive = formatDistanceToNow(new Date(agent.lastActivity), { addSuffix: true });

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white/[0.02] border border-white/[0.06] rounded-2xl overflow-hidden hover:border-white/[0.12] transition-all cursor-pointer"
      onClick={onToggle}
    >
      <div className={`h-0.5 bg-gradient-to-r ${gradient}`} />
      <div className="p-5">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            <div className={`p-2.5 ${accent.bg} rounded-xl ${accent.text}`}>{icon}</div>
            <div>
              <h3 className="font-semibold text-white/90">{agent.label || "Unnamed"}</h3>
              <p className="text-xs font-mono text-zinc-500">{agent.sessionKey}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {getStatusDot(agent.status === "active" || agent.status === "running")}
            <motion.div animate={{ rotate: expanded ? 180 : 0 }}><ChevronDown className="w-4 h-4 text-zinc-500" /></motion.div>
          </div>
        </div>
        <div className="flex items-center gap-4 text-xs text-zinc-500">
          <span>{lastActive}</span>
          <span className="font-mono">{formatTokens(agent.tokenCount)} tokens</span>
          <span className="font-mono">${agent.cost.toFixed(4)}</span>
        </div>
      </div>
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="border-t border-white/[0.06] overflow-hidden"
          >
            <div className="p-5 grid grid-cols-2 gap-3 text-sm bg-white/[0.01]">
              <div><p className="text-zinc-500 text-xs mb-1">Model</p><p className="font-mono text-white/80">{agent.model}</p></div>
              <div><p className="text-zinc-500 text-xs mb-1">Messages</p><p className="font-mono text-white/80">{agent.messageCount}</p></div>
              <div><p className="text-zinc-500 text-xs mb-1">Status</p><p className="font-mono text-white/80 capitalize">{agent.status}</p></div>
              {agent.error && (
                <div className="col-span-2 p-3 bg-red-500/5 border border-red-500/20 rounded-xl">
                  <p className="text-xs text-red-400">{agent.error}</p>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ─── Main Component ────────────────────────────────────────────────────────────

export default function Agents() {
  const convexAgents = useQuery(api.agents.list);
  const stats = useQuery(api.agents.stats);

  const [liveSessions, setLiveSessions] = useState<LiveSession[]>([]);
  const [liveSource, setLiveSource] = useState<string>("loading");
  const [liveLoading, setLiveLoading] = useState(true);
  const [lastRefresh, setLastRefresh] = useState<Date | null>(null);
  const [autoRefresh, setAutoRefresh] = useState(true);

  const [viewMode, setViewMode] = useState<ViewMode>(isLocal() ? "live" : "convex");
  const [typeFilter, setTypeFilter] = useState<AgentType>("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const fetchLive = useCallback(async () => {
    if (!isLocal()) {
      setLiveLoading(false);
      setLiveSource("remote");
      return;
    }
    try {
      const data = await localApi.sessions() as SessionsResponse | null;
      if (data) {
        setLiveSessions(data.sessions);
        setLiveSource(data.source);
      } else {
        setLiveSessions([]);
        setLiveSource("unavailable");
      }
    } catch {
      setLiveSource("error");
    }
    setLiveLoading(false);
    setLastRefresh(new Date());
  }, []);

  // Initial fetch + auto-refresh
  useEffect(() => {
    fetchLive();
    if (!autoRefresh) return;
    const interval = setInterval(fetchLive, 10000); // Refresh every 10 seconds
    return () => clearInterval(interval);
  }, [fetchLive, autoRefresh]);

  // Filter live sessions
  const filteredLive = liveSessions
    .filter(s => typeFilter === "all" || classifySession(s) === typeFilter)
    .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));

  // Filter convex agents
  const filteredConvex = (convexAgents ?? [])
    .filter(a => {
      if (typeFilter === "all") return true;
      const key = a.sessionKey || "";
      const label = (a.label || "").toLowerCase();
      const t: AgentType = key === "main" || label.includes("main") ? "main"
        : label.startsWith("#") || key.startsWith("discord:") ? "channel"
        : label.startsWith("cron:") ? "cron" : "subagent";
      return t === typeFilter;
    })
    .sort((a, b) => b.lastActivity - a.lastActivity);

  const isLive = viewMode === "live";
  const sessionCount = isLive ? liveSessions.length : (convexAgents?.length ?? 0);
  const activeCount = isLive
    ? liveSessions.filter(s => (s.updatedAt || 0) > Date.now() - 5 * 60 * 1000).length
    : (stats?.active ?? 0);
  const totalTokensVal = isLive
    ? liveSessions.reduce((sum, s) => sum + (s.totalTokens || 0), 0)
    : (convexAgents ?? []).reduce((sum, a) => sum + a.tokenCount, 0);

  const typeFilters: Array<{ key: AgentType; label: string }> = [
    { key: "all", label: "All" },
    { key: "main", label: "Main" },
    { key: "channel", label: "Channel" },
    { key: "subagent", label: "Sub-Agent" },
  ];

  const gatewayConnected = liveSource === "gateway";

  return (
    <Layout>
      <div className="px-4 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-8 space-y-8">

        {/* ── Header ── */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-start justify-between"
        >
          <div>
            <h1 className="font-sans text-2xl font-bold text-white">Agents</h1>
            <p className="text-zinc-500 text-sm mt-1">
              {isLive ? "Live sessions from Moltbot gateway" : "Synced agent data from Convex"}
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* Gateway connection indicator */}
            <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs ${
              gatewayConnected
                ? "bg-emerald-500/10 text-emerald-400"
                : liveSource === "loading"
                ? "bg-yellow-500/10 text-yellow-400"
                : "bg-zinc-500/10 text-zinc-500"
            }`}>
              {gatewayConnected ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
              {gatewayConnected ? "Gateway Live" : liveSource === "loading" ? "Connecting..." : "Gateway Offline"}
            </div>

            {/* Refresh button */}
            {isLive && (
              <button
                onClick={() => fetchLive()}
                className="p-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-zinc-400 hover:text-white transition-colors"
                title="Refresh now"
              >
                <RefreshCw className={`w-4 h-4 ${liveLoading ? "animate-spin" : ""}`} />
              </button>
            )}

            {/* View mode toggle */}
            <div className="flex bg-white/[0.04] rounded-xl overflow-hidden">
              <button
                onClick={() => setViewMode("live")}
                className={`px-4 py-2 text-xs font-medium transition-colors ${
                  isLive ? "bg-white/[0.08] text-white" : "text-zinc-500 hover:text-white/60"
                }`}
              >
                <Activity className="w-3.5 h-3.5 inline mr-1.5" />
                Live
              </button>
              <button
                onClick={() => setViewMode("convex")}
                className={`px-4 py-2 text-xs font-medium transition-colors ${
                  !isLive ? "bg-white/[0.08] text-white" : "text-zinc-500 hover:text-white/60"
                }`}
              >
                <FileText className="w-3.5 h-3.5 inline mr-1.5" />
                Synced
              </button>
            </div>
          </div>
        </motion.div>

        {/* ── Stats ── */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="grid grid-cols-2 sm:grid-cols-4 gap-4"
        >
          {[
            { label: "Sessions", value: sessionCount, icon: Bot, color: "text-blue-400" },
            { label: "Active Now", value: activeCount, icon: Zap, color: "text-emerald-400" },
            { label: "Total Tokens", value: formatTokens(totalTokensVal), icon: Cpu, color: "text-purple-400" },
            {
              label: isLive ? "Auto-Refresh" : "Total Cost",
              value: isLive ? (autoRefresh ? "10s" : "Off") : `$${(convexAgents ?? []).reduce((s, a) => s + a.cost, 0).toFixed(2)}`,
              icon: isLive ? RefreshCw : DollarSign,
              color: "text-orange-400",
              onClick: isLive ? () => setAutoRefresh(!autoRefresh) : undefined,
            },
          ].map(({ label, value, icon: Icon, color, onClick }) => (
            <div
              key={label}
              className={`bg-white/[0.03] border border-white/[0.06] rounded-2xl p-5 ${onClick ? "cursor-pointer hover:border-white/[0.12]" : ""}`}
              onClick={onClick}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] text-zinc-500 uppercase tracking-wider">{label}</span>
                <Icon className={`w-4 h-4 ${color}`} />
              </div>
              <p className="text-2xl font-bold text-white font-mono">{value}</p>
            </div>
          ))}
        </motion.div>

        {/* ── Refresh info ── */}
        {isLive && lastRefresh && (
          <div className="flex items-center gap-2 text-[11px] text-zinc-600">
            <span>Last refreshed: {formatDistanceToNow(lastRefresh, { addSuffix: true })}</span>
            {autoRefresh && <span className="text-emerald-600">• Auto-refresh ON (every 10s)</span>}
          </div>
        )}

        {/* ── Type Filters ── */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs text-zinc-500 mr-1">Type:</span>
          {typeFilters.map(f => (
            <button
              key={f.key}
              onClick={() => setTypeFilter(f.key)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                typeFilter === f.key
                  ? "bg-white/[0.08] text-white"
                  : "text-zinc-500 hover:text-white/60"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* ── Session/Agent Grid ── */}
        <AnimatePresence mode="popLayout">
          {isLive ? (
            liveLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[1, 2, 3, 4, 5, 6].map(i => <Skeleton key={i} className="h-44 rounded-2xl" />)}
              </div>
            ) : filteredLive.length === 0 ? (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center justify-center py-24 text-center">
                <div className="w-16 h-16 rounded-2xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-center mb-4">
                  {gatewayConnected ? <Bot className="w-8 h-8 text-zinc-600" /> : <WifiOff className="w-8 h-8 text-zinc-600" />}
                </div>
                <p className="text-zinc-500 text-sm">
                  {gatewayConnected ? "No sessions match the current filter" : "Connect to Moltbot gateway for live monitoring"}
                </p>
                {!gatewayConnected && (
                  <p className="text-zinc-600 text-xs mt-2">
                    Make sure the local API server is running (port 3211) and Moltbot gateway is active
                  </p>
                )}
              </motion.div>
            ) : (
              <motion.div
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
                initial="hidden"
                animate="visible"
                variants={{ visible: { transition: { staggerChildren: 0.05 } } }}
              >
                {filteredLive.map(session => (
                  <motion.div
                    key={session.key}
                    variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}
                  >
                    <LiveSessionCard
                      session={session}
                      expanded={expandedId === session.key}
                      onToggle={() => setExpandedId(expandedId === session.key ? null : session.key)}
                    />
                  </motion.div>
                ))}
              </motion.div>
            )
          ) : (
            convexAgents === undefined ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[1, 2, 3, 4, 5, 6].map(i => <Skeleton key={i} className="h-44 rounded-2xl" />)}
              </div>
            ) : filteredConvex.length === 0 ? (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center justify-center py-24">
                <Bot className="w-8 h-8 text-zinc-600 mb-4" />
                <p className="text-zinc-500 text-sm">No synced agents match the filter</p>
              </motion.div>
            ) : (
              <motion.div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredConvex.map(agent => (
                  <ConvexAgentCard
                    key={agent._id}
                    agent={agent}
                    expanded={expandedId === agent._id}
                    onToggle={() => setExpandedId(expandedId === agent._id ? null : agent._id)}
                  />
                ))}
              </motion.div>
            )
          )}
        </AnimatePresence>
      </div>
    </Layout>
  );
}
