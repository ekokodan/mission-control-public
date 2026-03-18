import { useState, useEffect } from "react";
import {
  TrendingUp,
  Search,
  RefreshCw,
  Globe,
  Building2,
  Brain,
  Shield,
  Car,
  Heart,
  Wallet,
  Star,
  AlertTriangle,
  Target,
  Zap,
  Eye,
  X,
} from "lucide-react";
import Layout from "../components/Layout";

// Types
interface Company {
  id: string;
  name: string;
  ticker?: string | null;
  sector: string;
  stage: "DISCOVER" | "EVALUATE" | "WATCHLIST" | "RESEARCH" | "ACTION" | "TRACKING";
  tier: 1 | 2 | 3 | 4;
  status: "public" | "private";
  score: number;
  dataSource: string;
  moat: string;
  flywheel: string;
  risks: string[];
  monetization: ("product" | "models" | "licensing")[];
  discoveredDate: string;
  region: "NA" | "EU" | "ASIA" | "ME" | "GLOBAL";
  valuation?: string;
  lastNews?: string;
}

interface Signal {
  date: string;
  type: "discovery" | "market" | "thesis" | "risk";
  title: string;
  description: string;
  score: number | null;
}

interface Data {
  lastUpdated: string;
  companies: Company[];
  signals: Signal[];
}

// Sector icons mapping
const sectorIcons: Record<string, typeof Globe> = {
  Defense: Shield,
  Healthcare: Heart,
  Financial: Wallet,
  Automotive: Car,
  "Voice/Language": Brain,
  Consumer: Globe,
  Robotics: Brain,
  "AI/Customer Service": Brain,
  Security: Shield,
  "AI/Models": Brain,
  Enterprise: Building2,
  "Defense/AI": Shield,
};

// Stage colors using Mission Control design tokens
const stageColors: Record<string, string> = {
  DISCOVER: "bg-purple/20 text-purple border-purple/30",
  EVALUATE: "bg-blue/20 text-blue border-blue/30",
  WATCHLIST: "bg-yellow/20 text-yellow border-yellow/30",
  RESEARCH: "bg-orange/20 text-orange border-orange/30",
  ACTION: "bg-green/20 text-green border-green/30",
  TRACKING: "bg-emerald/20 text-emerald border-emerald/30",
};

const tierLabels: Record<number, { label: string; color: string }> = {
  1: { label: "High Conviction", color: "text-green" },
  2: { label: "Promising", color: "text-blue" },
  3: { label: "Monitoring", color: "text-yellow" },
  4: { label: "IPO Watch", color: "text-purple" },
};

export default function Investing() {
  const [data, setData] = useState<Data | null>(null);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<"pipeline" | "list" | "signals">("pipeline");
  const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);
  const [filter, setFilter] = useState<{ sector?: string; tier?: number; status?: string }>({});
  const [search, setSearch] = useState("");

  const fetchData = async () => {
    try {
      // For now, using mock data. In production, this would fetch from Convex or API
      const mockData: Data = {
        lastUpdated: new Date().toISOString(),
        companies: [
          {
            id: "1",
            name: "Palantir Technologies",
            ticker: "PLTR",
            sector: "Defense/AI",
            stage: "TRACKING",
            tier: 1,
            status: "public",
            score: 9.2,
            dataSource: "Government contracts, enterprise deployments",
            moat: "Deep government relationships, proprietary data integration platform",
            flywheel: "More data → better models → more contracts → more data",
            risks: ["Government dependency", "Valuation concerns"],
            monetization: ["product", "licensing"],
            discoveredDate: "2020-09-30",
            region: "NA",
            valuation: "$50B+",
            lastNews: "New Army contract worth $480M",
          },
          {
            id: "2",
            name: "Scale AI",
            ticker: null,
            sector: "AI/Models",
            stage: "WATCHLIST",
            tier: 2,
            status: "private",
            score: 8.5,
            dataSource: "Labeled training data from thousands of customers",
            moat: "Network of labelers, proprietary quality systems",
            flywheel: "More labelers → better quality → more customers → more data",
            risks: ["Automation risk", "Competition from in-house solutions"],
            monetization: ["product", "models"],
            discoveredDate: "2021-04-15",
            region: "NA",
            valuation: "$7.3B",
            lastNews: "Expanded government AI contracts",
          },
          {
            id: "3",
            name: "Anduril Industries",
            ticker: null,
            sector: "Defense",
            stage: "RESEARCH",
            tier: 1,
            status: "private",
            score: 8.8,
            dataSource: "Battlefield sensor data, autonomous systems telemetry",
            moat: "Integrated hardware-software platform, DoD relationships",
            flywheel: "More deployments → more data → better autonomy → more contracts",
            risks: ["Regulatory changes", "Competition from primes"],
            monetization: ["product"],
            discoveredDate: "2022-01-10",
            region: "NA",
            valuation: "$8.5B",
            lastNews: "Counter-drone systems deployed globally",
          },
          {
            id: "4",
            name: "Tempus AI",
            ticker: "TEM",
            sector: "Healthcare",
            stage: "EVALUATE",
            tier: 2,
            status: "public",
            score: 7.9,
            dataSource: "Clinical genomic data, treatment outcomes",
            moat: "Largest clinical genomic database, hospital partnerships",
            flywheel: "More patients → more data → better insights → more hospitals",
            risks: ["HIPAA compliance", "Reimbursement challenges"],
            monetization: ["product", "licensing"],
            discoveredDate: "2024-06-01",
            region: "NA",
            valuation: "$6.1B",
            lastNews: "IPO completed June 2024",
          },
          {
            id: "5",
            name: "Figure AI",
            ticker: null,
            sector: "Robotics",
            stage: "DISCOVER",
            tier: 3,
            status: "private",
            score: 7.2,
            dataSource: "Humanoid robot telemetry, manipulation data",
            moat: "Full-stack robotics, OpenAI partnership",
            flywheel: "More deployments → more skills → more use cases",
            risks: ["Hardware scaling", "Safety concerns"],
            monetization: ["product"],
            discoveredDate: "2024-02-29",
            region: "NA",
            valuation: "$2.6B",
            lastNews: "BMW factory pilot announced",
          },
        ],
        signals: [
          {
            date: "2024-01-15",
            type: "discovery",
            title: "New AI defense startup emerging",
            description: "Shield AI raised $300M Series F at $2.7B valuation",
            score: 7.5,
          },
          {
            date: "2024-01-12",
            type: "market",
            title: "PLTR breakout above $20",
            description: "Strong volume on government AI narrative",
            score: null,
          },
          {
            date: "2024-01-10",
            type: "thesis",
            title: "Data moat thesis validated",
            description: "Companies with proprietary data outperforming pure-play AI",
            score: 8.0,
          },
          {
            date: "2024-01-08",
            type: "risk",
            title: "Regulatory headwinds",
            description: "EU AI Act implementation concerns for US tech",
            score: null,
          },
        ],
      };
      setData(mockData);
    } catch (e) {
      console.error("Failed to fetch data:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  if (loading || !data) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-[60vh]">
          <div className="text-center">
            <RefreshCw className="w-8 h-8 text-blue animate-spin mx-auto mb-4" />
            <p className="text-muted">Loading Data Moat Intelligence...</p>
          </div>
        </div>
      </Layout>
    );
  }

  const { companies, signals } = data;

  const filteredCompanies = companies.filter((c) => {
    if (search && !c.name.toLowerCase().includes(search.toLowerCase())) return false;
    if (filter.sector && c.sector !== filter.sector) return false;
    if (filter.tier && c.tier !== filter.tier) return false;
    if (filter.status && c.status !== filter.status) return false;
    return true;
  });

  const stages = ["DISCOVER", "EVALUATE", "WATCHLIST", "RESEARCH", "ACTION", "TRACKING"];
  const sectors = [...new Set(companies.map((c) => c.sector))];

  // Stats
  const totalScore = filteredCompanies.length > 0 
    ? filteredCompanies.reduce((acc, c) => acc + c.score, 0) / filteredCompanies.length 
    : 0;
  const publicCount = filteredCompanies.filter((c) => c.status === "public").length;
  const privateCount = filteredCompanies.filter((c) => c.status === "private").length;
  const tier1Count = filteredCompanies.filter((c) => c.tier === 1).length;

  return (
    <Layout>
      <div className="px-4 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-8 space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-green to-emerald flex items-center justify-center shrink-0">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold">Data Moat Command Center</h1>
              <p className="text-xs sm:text-sm text-muted font-mono">
                Last updated: {new Date(data.lastUpdated).toLocaleString()}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-4">
            <button
              onClick={fetchData}
              className="p-2 text-muted hover:text-white transition-colors"
              title="Refresh data"
            >
              <RefreshCw className="w-5 h-5" />
            </button>

            <div className="relative flex-1 sm:flex-none">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
              <input
                type="text"
                placeholder="Search companies..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10 pr-4 py-2 bg-surface border border-border rounded-2xl text-sm focus:outline-none focus:border-blue w-full sm:w-48 lg:w-64 font-mono"
              />
            </div>

            <div className="flex items-center gap-1 p-1 bg-surface-light rounded-2xl border border-border">
              {(["pipeline", "list", "signals"] as const).map((v) => (
                <button
                  key={v}
                  onClick={() => setView(v)}
                  className={`px-2 sm:px-4 py-2 text-xs font-mono font-medium tracking-wider uppercase rounded-xl capitalize transition-all ${
                    view === v ? "bg-blue text-white shadow-lg shadow-blue/20" : "text-muted hover:text-white/80"
                  }`}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          <div className="bg-surface rounded-2xl p-4 border border-border">
            <div className="text-xs text-muted mb-1 font-mono tracking-wider uppercase">Total Companies</div>
            <div className="text-2xl font-bold font-mono">{filteredCompanies.length}</div>
          </div>
          <div className="bg-surface rounded-2xl p-4 border border-border">
            <div className="text-xs text-muted mb-1 font-mono tracking-wider uppercase">Avg Score</div>
            <div className="text-2xl font-bold text-green font-mono">{totalScore.toFixed(1)}</div>
          </div>
          <div className="bg-surface rounded-2xl p-4 border border-border">
            <div className="text-xs text-muted mb-1 font-mono tracking-wider uppercase">High Conviction</div>
            <div className="text-2xl font-bold text-green font-mono">{tier1Count}</div>
          </div>
          <div className="bg-surface rounded-2xl p-4 border border-border">
            <div className="text-xs text-muted mb-1 font-mono tracking-wider uppercase">Public</div>
            <div className="text-2xl font-bold font-mono">{publicCount}</div>
          </div>
          <div className="bg-surface rounded-2xl p-4 border border-border">
            <div className="text-xs text-muted mb-1 font-mono tracking-wider uppercase">Private (IPO Watch)</div>
            <div className="text-2xl font-bold text-purple font-mono">{privateCount}</div>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-3">
          <select
            value={filter.sector || ""}
            onChange={(e) => setFilter((f) => ({ ...f, sector: e.target.value || undefined }))}
            className="bg-surface border border-border rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-blue font-mono"
          >
            <option value="">All Sectors</option>
            {sectors.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <select
            value={filter.tier?.toString() || ""}
            onChange={(e) =>
              setFilter((f) => ({ ...f, tier: e.target.value ? parseInt(e.target.value) : undefined }))
            }
            className="bg-surface border border-border rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-blue font-mono"
          >
            <option value="">All Tiers</option>
            <option value="1">Tier 1 - High Conviction</option>
            <option value="2">Tier 2 - Promising</option>
            <option value="3">Tier 3 - Monitoring</option>
            <option value="4">Tier 4 - IPO Watch</option>
          </select>

          <select
            value={filter.status || ""}
            onChange={(e) => setFilter((f) => ({ ...f, status: e.target.value || undefined }))}
            className="bg-surface border border-border rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-blue font-mono"
          >
            <option value="">All Status</option>
            <option value="public">Public</option>
            <option value="private">Private</option>
          </select>

          {(filter.sector || filter.tier || filter.status) && (
            <button onClick={() => setFilter({})} className="text-sm text-muted hover:text-white font-mono">
              Clear filters
            </button>
          )}
        </div>

        {/* Pipeline View */}
        {view === "pipeline" && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {stages.map((stage) => (
              <div key={stage} className="bg-surface/50 rounded-2xl border border-border p-4">
                <div className="flex items-center justify-between mb-4">
                  <span className={`px-2 py-1 rounded-xl text-xs font-mono font-medium tracking-wider uppercase border ${stageColors[stage]}`}>
                    {stage}
                  </span>
                  <span className="text-xs text-muted font-mono">
                    {filteredCompanies.filter((c) => c.stage === stage).length}
                  </span>
                </div>

                <div className="space-y-3">
                  {filteredCompanies
                    .filter((c) => c.stage === stage)
                    .sort((a, b) => b.score - a.score)
                    .map((company) => {
                      const Icon = sectorIcons[company.sector] || Globe;
                      return (
                        <div
                          key={company.id}
                          onClick={() => setSelectedCompany(company)}
                          className="bg-surface-light rounded-xl p-3 cursor-pointer hover:bg-surface transition-colors border border-border hover:border-blue/50"
                        >
                          <div className="flex items-start justify-between mb-2">
                            <div className="flex items-center gap-2">
                              <Icon className="w-4 h-4 text-muted" />
                              <span className="font-medium text-sm">{company.name}</span>
                            </div>
                            {company.ticker && (
                              <span className="text-xs text-green font-mono">${company.ticker}</span>
                            )}
                          </div>

                          <div className="flex items-center justify-between">
                            <span className={`text-xs font-mono ${tierLabels[company.tier].color}`}>
                              T{company.tier}
                            </span>
                            <div className="flex items-center gap-1">
                              <Star className="w-3 h-3 text-yellow fill-yellow" />
                              <span className="text-xs font-medium font-mono">{company.score}</span>
                            </div>
                          </div>

                          {company.lastNews && (
                            <p className="text-xs text-muted mt-2 line-clamp-2">{company.lastNews}</p>
                          )}
                        </div>
                      );
                    })}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* List View */}
        {view === "list" && (
          <div className="bg-surface rounded-2xl border border-border overflow-hidden">
            <div className="overflow-x-auto">
            <table className="w-full min-w-[640px]">
              <thead>
                <tr className="border-b border-border text-left bg-surface-light">
                  <th className="px-4 py-3 text-xs text-muted font-mono tracking-wider uppercase">Company</th>
                  <th className="px-4 py-3 text-xs text-muted font-mono tracking-wider uppercase">Sector</th>
                  <th className="px-4 py-3 text-xs text-muted font-mono tracking-wider uppercase">Stage</th>
                  <th className="px-4 py-3 text-xs text-muted font-mono tracking-wider uppercase">Tier</th>
                  <th className="px-4 py-3 text-xs text-muted font-mono tracking-wider uppercase">Score</th>
                  <th className="px-4 py-3 text-xs text-muted font-mono tracking-wider uppercase">Data Moat</th>
                  <th className="px-4 py-3 text-xs text-muted font-mono tracking-wider uppercase">Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredCompanies
                  .sort((a, b) => b.score - a.score)
                  .map((company) => {
                    const Icon = sectorIcons[company.sector] || Globe;
                    return (
                      <tr
                        key={company.id}
                        onClick={() => setSelectedCompany(company)}
                        className="border-b border-border hover:bg-surface-light cursor-pointer transition-colors"
                      >
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <span className="font-medium">{company.name}</span>
                            {company.ticker && (
                              <span className="text-xs text-green font-mono">${company.ticker}</span>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <Icon className="w-4 h-4 text-muted" />
                            <span className="text-sm text-muted">{company.sector}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`px-2 py-1 rounded-xl text-xs font-mono font-medium tracking-wider uppercase border ${stageColors[company.stage]}`}
                          >
                            {company.stage}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`text-sm font-mono ${tierLabels[company.tier].color}`}>
                            {tierLabels[company.tier].label}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1">
                            <Star className="w-4 h-4 text-yellow fill-yellow" />
                            <span className="font-medium font-mono">{company.score}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <span className="text-sm text-muted line-clamp-1">{company.dataSource}</span>
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`text-xs px-2 py-1 rounded-full font-mono ${
                              company.status === "public"
                                ? "bg-green/20 text-green"
                                : "bg-purple/20 text-purple"
                            }`}
                          >
                            {company.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
            </div>
          </div>
        )}

        {/* Signals View */}
        {view === "signals" && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold mb-4 font-mono tracking-wider uppercase text-muted">Recent Signals</h2>
            {signals.map((signal, i) => (
              <div key={i} className="bg-surface rounded-2xl border border-border p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full font-mono ${
                          signal.type === "discovery"
                            ? "bg-green/20 text-green"
                            : signal.type === "market"
                            ? "bg-blue/20 text-blue"
                            : signal.type === "thesis"
                            ? "bg-purple/20 text-purple"
                            : "bg-orange/20 text-orange"
                        }`}
                      >
                        {signal.type}
                      </span>
                      <span className="text-xs text-muted font-mono">{signal.date}</span>
                    </div>
                    <h3 className="font-medium">{signal.title}</h3>
                    <p className="text-sm text-muted mt-1">{signal.description}</p>
                  </div>
                  {signal.score && (
                    <div className="flex items-center gap-1 bg-surface-light px-2 py-1 rounded-xl">
                      <Star className="w-4 h-4 text-yellow fill-yellow" />
                      <span className="font-medium font-mono">{signal.score}</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Company Detail Sidebar */}
      {selectedCompany && (
        <div className="fixed inset-y-0 right-0 w-full sm:w-[480px] bg-surface/95 backdrop-blur-xl border-l border-border shadow-2xl z-50 overflow-y-auto">
          <div className="p-6">
            <div className="flex items-start justify-between mb-6">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <h2 className="text-2xl font-bold">{selectedCompany.name}</h2>
                  {selectedCompany.ticker && (
                    <span className="text-green font-mono">${selectedCompany.ticker}</span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`px-2 py-1 rounded-xl text-xs font-mono font-medium tracking-wider uppercase border ${stageColors[selectedCompany.stage]}`}
                  >
                    {selectedCompany.stage}
                  </span>
                  <span className={`text-sm font-mono ${tierLabels[selectedCompany.tier].color}`}>
                    {tierLabels[selectedCompany.tier].label}
                  </span>
                  <span
                    className={`text-xs px-2 py-1 rounded-full font-mono ${
                      selectedCompany.status === "public"
                        ? "bg-green/20 text-green"
                        : "bg-purple/20 text-purple"
                    }`}
                  >
                    {selectedCompany.status}
                  </span>
                </div>
              </div>
              <button
                onClick={() => setSelectedCompany(null)}
                className="text-muted hover:text-white p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Score */}
            <div className="bg-surface-light rounded-2xl p-4 mb-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted font-mono tracking-wider uppercase">Data Moat Score</span>
                <div className="flex items-center gap-2">
                  <Star className="w-5 h-5 text-yellow fill-yellow" />
                  <span className="text-2xl font-bold font-mono">{selectedCompany.score}</span>
                  <span className="text-muted font-mono">/ 10</span>
                </div>
              </div>
              <div className="w-full bg-surface rounded-full h-2">
                <div
                  className="bg-gradient-to-r from-green to-emerald h-2 rounded-full"
                  style={{ width: `${selectedCompany.score * 10}%` }}
                />
              </div>
            </div>

            {/* Data Moat Analysis */}
            <div className="space-y-4 mb-6">
              <div>
                <div className="flex items-center gap-2 text-sm text-muted mb-2">
                  <Target className="w-4 h-4" />
                  <span className="font-mono tracking-wider uppercase text-xs">Data Source</span>
                </div>
                <p className="text-white">{selectedCompany.dataSource}</p>
              </div>

              <div>
                <div className="flex items-center gap-2 text-sm text-muted mb-2">
                  <Shield className="w-4 h-4" />
                  <span className="font-mono tracking-wider uppercase text-xs">Moat</span>
                </div>
                <p className="text-white">{selectedCompany.moat}</p>
              </div>

              <div>
                <div className="flex items-center gap-2 text-sm text-muted mb-2">
                  <Zap className="w-4 h-4" />
                  <span className="font-mono tracking-wider uppercase text-xs">Flywheel</span>
                </div>
                <p className="text-white">{selectedCompany.flywheel}</p>
              </div>
            </div>

            {/* Monetization Paths */}
            <div className="mb-6">
              <div className="text-sm text-muted mb-2 font-mono tracking-wider uppercase text-xs">Monetization Paths</div>
              <div className="flex gap-2 flex-wrap">
                {(["product", "models", "licensing"] as const).map((path) => (
                  <span
                    key={path}
                    className={`px-3 py-1 rounded-full text-xs ${
                      selectedCompany.monetization.includes(path)
                        ? "bg-green/20 text-green border border-green/30"
                        : "bg-surface-light text-muted"
                    }`}
                  >
                    {path === "product"
                      ? "Product Optimization"
                      : path === "models"
                      ? "Private Models"
                      : "Data Licensing"}
                  </span>
                ))}
              </div>
            </div>

            {/* Risks */}
            <div className="mb-6">
              <div className="flex items-center gap-2 text-sm text-muted mb-2">
                <AlertTriangle className="w-4 h-4" />
                <span className="font-mono tracking-wider uppercase text-xs">Key Risks</span>
              </div>
              <ul className="space-y-1">
                {selectedCompany.risks.map((risk, i) => (
                  <li key={i} className="flex items-center gap-2 text-sm text-white">
                    <span className="w-1.5 h-1.5 rounded-full bg-orange" />
                    {risk}
                  </li>
                ))}
              </ul>
            </div>

            {/* Valuation & News */}
            {(selectedCompany.valuation || selectedCompany.lastNews) && (
              <div className="bg-surface-light rounded-2xl p-4 mb-6">
                {selectedCompany.valuation && (
                  <div className="mb-3">
                    <div className="text-xs text-muted mb-1 font-mono tracking-wider uppercase">Valuation</div>
                    <div className="font-medium font-mono">{selectedCompany.valuation}</div>
                  </div>
                )}
                {selectedCompany.lastNews && (
                  <div>
                    <div className="text-xs text-muted mb-1 font-mono tracking-wider uppercase">Latest Signal</div>
                    <div className="text-sm text-white">{selectedCompany.lastNews}</div>
                  </div>
                )}
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-2">
              <button className="flex-1 bg-blue hover:bg-blue/80 text-white py-2 rounded-xl font-medium transition-colors font-mono tracking-wider uppercase text-sm">
                Research Deep Dive
              </button>
              <button className="px-4 py-2 bg-surface-light hover:bg-surface rounded-xl transition-colors border border-border">
                <Eye className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}