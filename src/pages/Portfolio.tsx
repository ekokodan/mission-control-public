import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  Globe,
  Activity,
  Target,
  ShieldAlert,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  X,
  Filter,
  BarChart2,
  Clock,
} from "lucide-react";
import Layout from "../components/Layout";

// ==================== TYPES ====================

type RiskLevel = "low" | "medium" | "high";
type ImpactType = "bullish" | "bearish" | "neutral" | "uncertain";
type SeverityType = "low" | "medium" | "high" | "critical";
type PositionStatus = "watching" | "planned" | "active" | "closed";
type ScenarioImpact = "strong-bull" | "bull" | "neutral" | "bear" | "strong-bear";

// ==================== COLOR MAPS ====================

const riskColors: Record<RiskLevel, string> = {
  low: "bg-green/20 text-green border-green/30",
  medium: "bg-yellow/20 text-yellow border-yellow/30",
  high: "bg-red-500/20 text-red-400 border-red-500/30",
};

const statusColors: Record<PositionStatus, string> = {
  watching: "bg-purple/20 text-purple border-purple/30",
  planned: "bg-blue/20 text-blue border-blue/30",
  active: "bg-green/20 text-green border-green/30",
  closed: "bg-white/10 text-muted border-white/10",
};

const impactColors: Record<ImpactType, string> = {
  bullish: "bg-green/20 text-green border-green/30",
  bearish: "bg-red-500/20 text-red-400 border-red-500/30",
  neutral: "bg-white/10 text-muted border-white/20",
  uncertain: "bg-orange/20 text-orange border-orange/30",
};

const severityColors: Record<SeverityType, string> = {
  low: "bg-white/10 text-muted border-white/20",
  medium: "bg-yellow/20 text-yellow border-yellow/30",
  high: "bg-orange/20 text-orange border-orange/30",
  critical: "bg-red-500/20 text-red-400 border-red-500/30",
};

const categoryColors: Record<string, string> = {
  geopolitical: "bg-red-500/20 text-red-400 border-red-500/30",
  monetary: "bg-blue/20 text-blue border-blue/30",
  commodity: "bg-orange/20 text-orange border-orange/30",
  regulatory: "bg-purple/20 text-purple border-purple/30",
  earnings: "bg-green/20 text-green border-green/30",
  sentiment: "bg-yellow/20 text-yellow border-yellow/30",
};

const scenarioImpactColors: Record<ScenarioImpact, { bg: string; text: string; label: string }> = {
  "strong-bull": { bg: "bg-emerald/20", text: "text-emerald", label: "↑↑ Strong Bull" },
  "bull":        { bg: "bg-green/20",   text: "text-green",   label: "↑ Bull" },
  "neutral":     { bg: "bg-white/10",   text: "text-muted",   label: "→ Neutral" },
  "bear":        { bg: "bg-orange/20",  text: "text-orange",  label: "↓ Bear" },
  "strong-bear": { bg: "bg-red-500/20", text: "text-red-400", label: "↓↓ Strong Bear" },
};

// ==================== HELPERS ====================

function fmtCurrency(n: number | undefined, currency = "CAD") {
  if (n === undefined || n === null) return "—";
  return `${currency} $${Math.abs(n).toLocaleString("en-CA", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function calcPnl(pos: any) {
  if (!pos.shares || !pos.avgCost || !pos.currentPrice) return null;
  const invested = pos.shares * pos.avgCost;
  const current = pos.shares * pos.currentPrice;
  const pnl = current - invested;
  const pnlPct = (pnl / invested) * 100;
  return { pnl, pnlPct, invested, current };
}

// ==================== STATS CARD ====================

function StatCard({ label, value, sub, green }: { label: string; value: string; sub?: string; green?: boolean }) {
  return (
    <div className="bg-surface rounded-2xl p-4 border border-border">
      <div className="text-xs text-muted font-mono tracking-wider uppercase mb-1">{label}</div>
      <div className={`text-2xl font-bold font-mono ${green === true ? "text-green" : green === false ? "text-red-400" : ""}`}>
        {value}
      </div>
      {sub && <div className="text-xs text-muted font-mono mt-0.5">{sub}</div>}
    </div>
  );
}

// ==================== ALERTS BANNER ====================

function AlertsBanner({ alerts, onDismiss }: { alerts: any[]; onDismiss: (id: any) => void }) {
  if (!alerts || alerts.length === 0) return null;
  const active = alerts.filter((a) => a.triggered && !a.dismissed);
  if (active.length === 0) return null;

  return (
    <div className="bg-orange/10 border border-orange/30 rounded-2xl p-4 space-y-2">
      <div className="flex items-center gap-2 mb-2">
        <AlertTriangle className="w-4 h-4 text-orange" />
        <span className="text-sm font-semibold text-orange font-mono tracking-wider uppercase">
          {active.length} Active Alert{active.length > 1 ? "s" : ""}
        </span>
      </div>
      {active.map((alert) => (
        <div key={alert._id} className="flex items-center justify-between text-sm">
          <span className="text-white">
            <span className="font-mono text-orange">{alert.ticker}</span> — {alert.message}
          </span>
          <button
            onClick={() => onDismiss(alert._id)}
            className="ml-3 text-muted hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
}

// ==================== POSITION CARD ====================

function PositionCard({ pos }: { pos: any }) {
  const pnlData = calcPnl(pos);

  return (
    <div className="bg-surface rounded-2xl border border-border p-4 hover:border-blue/40 transition-colors">
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-mono font-bold text-white text-lg">{pos.ticker}</span>
            <span className={`px-2 py-0.5 text-[10px] font-mono tracking-wider uppercase rounded-lg border ${riskColors[pos.riskLevel as RiskLevel]}`}>
              {pos.riskLevel} risk
            </span>
          </div>
          <div className="text-sm text-muted mt-0.5">{pos.name}</div>
        </div>
        <span className={`px-2 py-1 text-[10px] font-mono tracking-wider uppercase rounded-xl border ${statusColors[pos.status as PositionStatus]}`}>
          {pos.status}
        </span>
      </div>

      {/* Price & P&L */}
      <div className="grid grid-cols-2 gap-3 mb-3">
        <div className="bg-surface-light rounded-xl p-2.5">
          <div className="text-xs text-muted font-mono mb-0.5">Current Price</div>
          <div className="font-mono font-bold text-white">
            {pos.currentPrice ? `$${pos.currentPrice.toFixed(2)}` : "—"}
          </div>
        </div>
        <div className="bg-surface-light rounded-xl p-2.5">
          <div className="text-xs text-muted font-mono mb-0.5">P&amp;L</div>
          {pnlData ? (
            <div className={`font-mono font-bold ${pnlData.pnl >= 0 ? "text-green" : "text-red-400"}`}>
              {pnlData.pnl >= 0 ? "+" : ""}{pnlData.pnlPct.toFixed(1)}%
            </div>
          ) : (
            <div className="font-mono text-muted">—</div>
          )}
        </div>
      </div>

      {/* Thesis */}
      <p className="text-xs text-muted line-clamp-2 mb-3">{pos.thesis}</p>

      {/* Stop Loss / Target */}
      <div className="flex items-center gap-3 text-xs font-mono">
        {pos.stopLoss && (
          <div className="flex items-center gap-1 text-red-400">
            <ShieldAlert className="w-3 h-3" />
            <span>SL: ${pos.stopLoss}</span>
          </div>
        )}
        {pos.targetPrice && (
          <div className="flex items-center gap-1 text-green">
            <Target className="w-3 h-3" />
            <span>TP: ${pos.targetPrice}</span>
          </div>
        )}
        <div className="ml-auto text-muted">{pos.currency} · {pos.exchange}</div>
      </div>

      {/* Tags */}
      {pos.tags && pos.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-3">
          {pos.tags.map((tag: string) => (
            <span key={tag} className="text-[10px] font-mono bg-white/5 px-2 py-0.5 rounded-full text-muted">
              #{tag}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

// ==================== SIGNAL CARD ====================

function SignalCard({ signal, onDismiss }: { signal: any; onDismiss?: (id: any) => void }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="bg-surface rounded-2xl border border-border p-4 hover:border-white/20 transition-colors">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className={`px-2 py-0.5 text-[10px] font-mono tracking-wider uppercase rounded-lg border ${severityColors[signal.severity as SeverityType]}`}>
              {signal.severity}
            </span>
            <span className={`px-2 py-0.5 text-[10px] font-mono tracking-wider uppercase rounded-lg border ${categoryColors[signal.category] || "bg-white/10 text-muted border-white/20"}`}>
              {signal.category}
            </span>
            <span className={`px-2 py-0.5 text-[10px] font-mono tracking-wider uppercase rounded-lg border ${impactColors[signal.impact as ImpactType]}`}>
              {signal.impact}
            </span>
          </div>
          <h3 className="font-semibold text-white mb-1">{signal.title}</h3>
          <p className={`text-sm text-muted ${expanded ? "" : "line-clamp-2"}`}>{signal.description}</p>
          {signal.description.length > 120 && (
            <button
              onClick={() => setExpanded(!expanded)}
              className="text-xs text-blue mt-1 font-mono flex items-center gap-1"
            >
              {expanded ? <><ChevronUp className="w-3 h-3" />Less</> : <><ChevronDown className="w-3 h-3" />More</>}
            </button>
          )}
        </div>
        {onDismiss && (
          <button onClick={() => onDismiss(signal._id)} className="text-muted hover:text-white transition-colors shrink-0">
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Affected tickers */}
      {signal.affectedTickers && signal.affectedTickers.length > 0 && (
        <div className="flex flex-wrap gap-2 mt-3">
          {signal.affectedTickers.map((t: string) => (
            <span key={t} className="text-xs font-mono bg-blue/10 text-blue px-2 py-0.5 rounded-lg border border-blue/20">
              {t}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

// ==================== MAIN PAGE ====================

type TabType = "overview" | "positions" | "macro" | "signals";

export default function Portfolio() {
  const [tab, setTab] = useState<TabType>("overview");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [signalCategoryFilter, setSignalCategoryFilter] = useState<string>("all");
  const [sortCol, setSortCol] = useState<string>("ticker");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

  // Queries
  const positions = useQuery(api.portfolio.list, {}) ?? [];
  const signals = useQuery(api.portfolio.listSignals, { activeOnly: true }) ?? [];
  const scenarios = useQuery(api.portfolio.listScenarios, { activeOnly: true }) ?? [];
  const alerts = useQuery(api.portfolio.listAlerts, { activeOnly: true }) ?? [];
  const stats = useQuery(api.portfolio.getPortfolioStats, {});

  // Mutations
  const dismissSignal = useMutation(api.portfolio.dismissSignal);
  const dismissAlert = useMutation(api.portfolio.dismissAlert);
  const runSeed = useMutation(api.portfolio.seed);

  const tabs: { id: TabType; label: string }[] = [
    { id: "overview", label: "Overview" },
    { id: "positions", label: "Positions" },
    { id: "macro", label: "Macro" },
    { id: "signals", label: "Signals" },
  ];

  // Filtered positions
  const filteredPositions = positions.filter((p) =>
    statusFilter === "all" ? true : p.status === statusFilter
  );

  // Filtered signals
  const filteredSignals = signals.filter((s) =>
    signalCategoryFilter === "all" ? true : s.category === signalCategoryFilter
  );

  // Sorted positions for table
  const sortedPositions = [...filteredPositions].sort((a, b) => {
    let aVal: any = a[sortCol as keyof typeof a];
    let bVal: any = b[sortCol as keyof typeof b];
    if (aVal === undefined) aVal = "";
    if (bVal === undefined) bVal = "";
    if (typeof aVal === "string") aVal = aVal.toLowerCase();
    if (typeof bVal === "string") bVal = bVal.toLowerCase();
    if (aVal < bVal) return sortDir === "asc" ? -1 : 1;
    if (aVal > bVal) return sortDir === "asc" ? 1 : -1;
    return 0;
  });

  const handleSort = (col: string) => {
    if (sortCol === col) setSortDir(sortDir === "asc" ? "desc" : "asc");
    else { setSortCol(col); setSortDir("asc"); }
  };

  const SortIcon = ({ col }: { col: string }) => {
    if (sortCol !== col) return <ChevronDown className="w-3 h-3 opacity-30" />;
    return sortDir === "asc" ? <ChevronUp className="w-3 h-3 text-blue" /> : <ChevronDown className="w-3 h-3 text-blue" />;
  };

  // Unique tickers from scenarios for scenario matrix columns
  const scenarioTickers = Array.from(
    new Set(scenarios.flatMap((s) => s.impacts.map((i: any) => i.ticker)))
  );

  const pnlPositive = stats && stats.totalPnl >= 0;

  return (
    <Layout>
      <div className="px-4 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-8 space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue to-purple flex items-center justify-center shrink-0">
              <Wallet className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold">Portfolio Tracker</h1>
              <p className="text-xs sm:text-sm text-muted font-mono">Hormuz Play · Canadian Energy</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => runSeed({})}
              className="px-3 py-2 bg-surface-light border border-border rounded-xl text-xs font-mono text-muted hover:text-white transition-colors flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Seed Data
            </button>

            {/* Tab switcher */}
            <div className="flex items-center gap-1 p-1 bg-surface-light rounded-2xl border border-border">
              {tabs.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  className={`px-3 py-2 text-xs font-mono font-medium tracking-wider uppercase rounded-xl transition-all ${
                    tab === t.id ? "bg-blue text-white shadow-lg shadow-blue/20" : "text-muted hover:text-white/80"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* ==================== OVERVIEW TAB ==================== */}
        {tab === "overview" && (
          <div className="space-y-6">
            {/* Alerts Banner */}
            <AlertsBanner alerts={alerts} onDismiss={(id) => dismissAlert({ id })} />

            {/* Stats Row */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <StatCard
                label="Total Invested"
                value={stats ? fmtCurrency(stats.totalInvested) : "—"}
              />
              <StatCard
                label="Current Value"
                value={stats ? fmtCurrency(stats.totalCurrentValue) : "—"}
              />
              <StatCard
                label="P&L ($)"
                value={
                  stats
                    ? `${stats.totalPnl >= 0 ? "+" : "-"}${fmtCurrency(Math.abs(stats.totalPnl))}`
                    : "—"
                }
                green={stats ? pnlPositive : undefined}
              />
              <StatCard
                label="P&L (%)"
                value={stats ? `${stats.totalPnlPct >= 0 ? "+" : ""}${stats.totalPnlPct.toFixed(2)}%` : "—"}
                green={stats ? pnlPositive : undefined}
              />
            </div>

            {/* Position Status Summary */}
            <div className="grid grid-cols-4 gap-3">
              {[
                { label: "Active", key: "activeCount", color: "text-green" },
                { label: "Planned", key: "plannedCount", color: "text-blue" },
                { label: "Watching", key: "watchingCount", color: "text-purple" },
                { label: "Closed", key: "closedCount", color: "text-muted" },
              ].map(({ label, key, color }) => (
                <div key={key} className="bg-surface-light rounded-2xl p-3 border border-border text-center">
                  <div className={`text-xl font-bold font-mono ${color}`}>
                    {stats ? (stats as any)[key] : "—"}
                  </div>
                  <div className="text-xs text-muted font-mono mt-0.5">{label}</div>
                </div>
              ))}
            </div>

            {/* Active Macro Signal Summary */}
            {signals.length > 0 && (
              <div className="bg-surface rounded-2xl border border-border p-4">
                <div className="flex items-center gap-2 mb-3">
                  <Activity className="w-4 h-4 text-orange" />
                  <span className="text-sm font-semibold font-mono tracking-wider uppercase text-muted">
                    Active Macro Signals
                  </span>
                  <span className="ml-auto text-xs font-mono text-orange">{signals.length} active</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {signals.slice(0, 4).map((signal) => (
                    <div
                      key={signal._id}
                      className="flex items-center gap-2 bg-surface-light rounded-xl px-3 py-2"
                    >
                      <span className={`w-2 h-2 rounded-full shrink-0 ${
                        signal.severity === "critical" ? "bg-red-400" :
                        signal.severity === "high" ? "bg-orange" :
                        signal.severity === "medium" ? "bg-yellow" : "bg-muted"
                      }`} />
                      <span className="text-sm text-white truncate">{signal.title}</span>
                      <span className={`ml-auto text-[10px] font-mono shrink-0 px-1.5 py-0.5 rounded border ${impactColors[signal.impact as ImpactType]}`}>
                        {signal.impact}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Position Cards Grid */}
            <div>
              <h2 className="text-sm font-mono tracking-wider uppercase text-muted mb-3">Positions &amp; Watchlist</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {positions
                  .filter((p) => p.status !== "closed")
                  .map((pos) => (
                    <PositionCard key={pos._id} pos={pos} />
                  ))}
                {positions.filter((p) => p.status !== "closed").length === 0 && (
                  <div className="col-span-3 text-center py-10 text-muted font-mono text-sm">
                    No positions yet. Click "Seed Data" to add the Hormuz play.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ==================== POSITIONS TAB ==================== */}
        {tab === "positions" && (
          <div className="space-y-4">
            {/* Filter row */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1.5 text-muted">
                <Filter className="w-4 h-4" />
                <span className="text-xs font-mono">Filter:</span>
              </div>
              {["all", "active", "planned", "watching", "closed"].map((s) => (
                <button
                  key={s}
                  onClick={() => setStatusFilter(s)}
                  className={`px-3 py-1.5 text-xs font-mono tracking-wider uppercase rounded-xl border transition-all ${
                    statusFilter === s
                      ? "bg-blue text-white border-blue"
                      : "border-border text-muted hover:text-white hover:border-white/30"
                  }`}
                >
                  {s}
                </button>
              ))}
              <span className="ml-auto text-xs text-muted font-mono">{filteredPositions.length} positions</span>
            </div>

            {/* Table */}
            <div className="bg-surface rounded-2xl border border-border overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[700px]">
                  <thead>
                    <tr className="border-b border-border bg-surface-light">
                      {[
                        { key: "ticker", label: "Ticker" },
                        { key: "name", label: "Name" },
                        { key: "status", label: "Status" },
                        { key: "type", label: "Type" },
                        { key: "currentPrice", label: "Price" },
                        { key: "avgCost", label: "Avg Cost" },
                        { key: "shares", label: "Shares" },
                        { key: "riskLevel", label: "Risk" },
                        { key: "pnl", label: "P&L" },
                      ].map((col) => (
                        <th
                          key={col.key}
                          onClick={() => handleSort(col.key)}
                          className="px-4 py-3 text-left text-xs text-muted font-mono tracking-wider uppercase cursor-pointer hover:text-white transition-colors select-none"
                        >
                          <div className="flex items-center gap-1">
                            {col.label}
                            <SortIcon col={col.key} />
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {sortedPositions.map((pos) => {
                      const pnlData = calcPnl(pos);
                      return (
                        <tr
                          key={pos._id}
                          className="border-b border-border hover:bg-surface-light transition-colors"
                        >
                          <td className="px-4 py-3 font-mono font-bold text-white">{pos.ticker}</td>
                          <td className="px-4 py-3 text-sm text-muted max-w-[180px] truncate">{pos.name}</td>
                          <td className="px-4 py-3">
                            <span className={`px-2 py-0.5 text-[10px] font-mono tracking-wider uppercase rounded-lg border ${statusColors[pos.status as PositionStatus]}`}>
                              {pos.status}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <span className="text-xs font-mono text-muted capitalize">{pos.type}</span>
                          </td>
                          <td className="px-4 py-3 font-mono text-sm">
                            {pos.currentPrice ? `$${pos.currentPrice.toFixed(2)}` : "—"}
                          </td>
                          <td className="px-4 py-3 font-mono text-sm text-muted">
                            {pos.avgCost ? `$${pos.avgCost.toFixed(2)}` : "—"}
                          </td>
                          <td className="px-4 py-3 font-mono text-sm text-muted">
                            {pos.shares ?? "—"}
                          </td>
                          <td className="px-4 py-3">
                            <span className={`px-2 py-0.5 text-[10px] font-mono tracking-wider uppercase rounded-lg border ${riskColors[pos.riskLevel as RiskLevel]}`}>
                              {pos.riskLevel}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            {pnlData ? (
                              <div className={`flex items-center gap-1 font-mono text-sm ${pnlData.pnl >= 0 ? "text-green" : "text-red-400"}`}>
                                {pnlData.pnl >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                                {pnlData.pnl >= 0 ? "+" : ""}{pnlData.pnlPct.toFixed(1)}%
                              </div>
                            ) : (
                              <span className="text-muted font-mono text-sm">—</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                    {sortedPositions.length === 0 && (
                      <tr>
                        <td colSpan={9} className="px-4 py-10 text-center text-muted font-mono text-sm">
                          No positions match filter.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ==================== MACRO TAB ==================== */}
        {tab === "macro" && (
          <div className="space-y-8">
            {/* Macro Signals Feed */}
            <div>
              <h2 className="text-sm font-mono tracking-wider uppercase text-muted mb-4 flex items-center gap-2">
                <Globe className="w-4 h-4" />
                Macro Intelligence Feed
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {signals.map((signal) => (
                  <SignalCard
                    key={signal._id}
                    signal={signal}
                    onDismiss={(id) => dismissSignal({ id })}
                  />
                ))}
                {signals.length === 0 && (
                  <div className="col-span-2 text-center py-10 text-muted font-mono text-sm">
                    No active macro signals.
                  </div>
                )}
              </div>
            </div>

            {/* Scenario Matrix */}
            {scenarios.length > 0 && (
              <div>
                <h2 className="text-sm font-mono tracking-wider uppercase text-muted mb-4 flex items-center gap-2">
                  <BarChart2 className="w-4 h-4" />
                  Scenario Matrix
                </h2>
                <div className="bg-surface rounded-2xl border border-border overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[600px]">
                      <thead>
                        <tr className="border-b border-border bg-surface-light">
                          <th className="px-4 py-3 text-left text-xs text-muted font-mono tracking-wider uppercase">
                            Scenario
                          </th>
                          <th className="px-4 py-3 text-left text-xs text-muted font-mono tracking-wider uppercase">
                            Prob.
                          </th>
                          <th className="px-4 py-3 text-left text-xs text-muted font-mono tracking-wider uppercase">
                            Oil Range
                          </th>
                          {scenarioTickers.map((t) => (
                            <th
                              key={t}
                              className="px-4 py-3 text-left text-xs text-blue font-mono tracking-wider uppercase"
                            >
                              {t}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {scenarios.map((scenario) => (
                          <tr key={scenario._id} className="border-b border-border hover:bg-surface-light transition-colors">
                            <td className="px-4 py-3">
                              <div className="font-medium text-sm text-white">{scenario.name}</div>
                              <div className="text-xs text-muted mt-0.5 max-w-[220px] line-clamp-1">{scenario.description}</div>
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-2">
                                <div className="w-12 bg-surface rounded-full h-1.5">
                                  <div
                                    className="h-1.5 rounded-full bg-blue"
                                    style={{ width: `${scenario.probability}%` }}
                                  />
                                </div>
                                <span className="font-mono text-sm text-white">{scenario.probability}%</span>
                              </div>
                            </td>
                            <td className="px-4 py-3 font-mono text-sm text-orange">{scenario.oilPriceRange}</td>
                            {scenarioTickers.map((ticker) => {
                              const imp = scenario.impacts.find((i: any) => i.ticker === ticker);
                              if (!imp) return (
                                <td key={ticker} className="px-4 py-3 text-muted font-mono text-xs">—</td>
                              );
                              const style = scenarioImpactColors[imp.impact as ScenarioImpact];
                              return (
                                <td key={ticker} className="px-4 py-3">
                                  <div className={`inline-block px-2 py-1 rounded-lg text-[10px] font-mono font-semibold ${style.bg} ${style.text}`}>
                                    {style.label}
                                  </div>
                                  {imp.note && (
                                    <div className="text-[10px] text-muted mt-0.5 max-w-[100px] line-clamp-1">{imp.note}</div>
                                  )}
                                </td>
                              );
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ==================== SIGNALS TAB ==================== */}
        {tab === "signals" && (
          <div className="space-y-4">
            {/* Category filter */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1.5 text-muted">
                <Filter className="w-4 h-4" />
                <span className="text-xs font-mono">Category:</span>
              </div>
              {["all", "geopolitical", "monetary", "commodity", "regulatory", "earnings", "sentiment"].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSignalCategoryFilter(cat)}
                  className={`px-3 py-1.5 text-xs font-mono tracking-wider uppercase rounded-xl border transition-all ${
                    signalCategoryFilter === cat
                      ? "bg-blue text-white border-blue"
                      : "border-border text-muted hover:text-white hover:border-white/30"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Timeline */}
            <div className="space-y-3">
              {filteredSignals.map((signal, idx) => (
                <div key={signal._id} className="flex gap-3">
                  {/* Timeline indicator */}
                  <div className="flex flex-col items-center shrink-0 pt-1">
                    <div className={`w-3 h-3 rounded-full border-2 ${
                      signal.severity === "critical" ? "border-red-400 bg-red-400/30" :
                      signal.severity === "high" ? "border-orange bg-orange/30" :
                      "border-blue bg-blue/20"
                    }`} />
                    {idx < filteredSignals.length - 1 && (
                      <div className="w-px flex-1 bg-border mt-1" />
                    )}
                  </div>

                  {/* Signal card */}
                  <div className="flex-1 pb-3">
                    <div className="flex items-center gap-2 mb-1">
                      <Clock className="w-3 h-3 text-muted" />
                      <span className="text-xs text-muted font-mono">
                        {new Date(signal.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <SignalCard
                      signal={signal}
                      onDismiss={(id) => dismissSignal({ id })}
                    />
                  </div>
                </div>
              ))}
              {filteredSignals.length === 0 && (
                <div className="text-center py-10 text-muted font-mono text-sm">
                  No signals for this category.
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
