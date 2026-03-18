import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { motion } from "framer-motion";
import {
  Monitor,
  Settings as SettingsIcon,
  Server,
  Brain,
  MessageSquare,
  Puzzle,
  FolderOpen,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  XCircle,
  ExternalLink,
  ChevronRight,
  Cpu,
  Users,
  Zap,
  Globe,
  Lock,
  Package,
  HardDrive,
  FileCode,
  Layers,
} from "lucide-react";
import Layout from "../components/Layout";
import { useLocalApi, isLocal } from "../lib/local-api";
import { useTheme } from "../lib/theme-context";
import { useModules, ModuleKey } from "../lib/module-context";
import { useAuth } from "../lib/auth";

// ─── Types ────────────────────────────────────────────────────────────────────

interface GatewayConfig {
  gateway?: {
    port?: number;
    mode?: string;
    configPath?: string;
    uptime?: number;
    status?: string;
  };
  models?: {
    primary?: string;
    subagent?: string;
    thinking?: boolean | string;
    maxConcurrentAgents?: number;
    available?: Array<{
      id: string;
      name?: string;
      contextWindow?: number;
    }>;
  };
  channels?: {
    discord?: {
      enabled?: boolean;
      groupPolicy?: string;
      guildName?: string;
    };
    whatsapp?: {
      enabled?: boolean;
      dmPolicy?: string;
      selfChat?: boolean;
    };
  };
  skills?: Array<{
    name: string;
    hasApiKey?: boolean;
    description?: string;
    docsUrl?: string;
    enabled?: boolean;
  }>;
  workspace?: {
    path?: string;
    compactionMode?: string;
    sessionMemoryHook?: boolean | string;
  };
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`bg-white/[0.04] rounded animate-pulse ${className}`} />;
}

function formatUptime(seconds: number): string {
  if (!seconds) return "—";
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
}

function formatContextWindow(n: number): string {
  if (n >= 1000000) return `${(n / 1000000).toFixed(0)}M`;
  if (n >= 1000) return `${(n / 1000).toFixed(0)}K`;
  return String(n);
}

// ─── Section Header ───────────────────────────────────────────────────────────

function SectionHeader({ icon: Icon, title, description }: {
  icon: any;
  title: string;
  description?: string;
}) {
  return (
    <div className="flex items-start gap-3 mb-4">
      <div className="w-8 h-8 rounded-lg bg-white/[0.04] border border-white/[0.06] flex items-center justify-center shrink-0 mt-0.5">
        <Icon className="w-4 h-4 text-muted" />
      </div>
      <div>
        <h2 className="text-sm font-semibold text-white/90">{title}</h2>
        {description && <p className="text-xs text-muted mt-0.5">{description}</p>}
      </div>
    </div>
  );
}

// ─── Info Row ─────────────────────────────────────────────────────────────────

function InfoRow({ label, value, mono = false, badge }: {
  label: string;
  value: React.ReactNode;
  mono?: boolean;
  badge?: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between py-2.5 border-b border-white/[0.04] last:border-0">
      <span className="text-xs text-muted">{label}</span>
      <div className="flex items-center gap-2">
        {badge}
        <span className={`text-xs text-white/70 ${mono ? "font-mono" : ""}`}>{value}</span>
      </div>
    </div>
  );
}

// ─── Toggle Display ───────────────────────────────────────────────────────────

function ToggleDisplay({ on }: { on: boolean }) {
  return (
    <div className={`w-9 h-5 rounded-full relative transition-colors ${on ? "bg-blue/40" : "bg-white/[0.08]"}`}>
      <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white/90 shadow transition-transform ${on ? "translate-x-4" : "translate-x-0.5"}`} />
    </div>
  );
}

// ─── Not Local Fallback ───────────────────────────────────────────────────────

function NotLocalFallback() {
  return (
    <div className="text-center py-20">
      <Monitor className="w-12 h-12 mx-auto mb-3 text-white/10" />
      <h2 className="text-xl text-white/60 mb-2">Local Connection Required</h2>
      <p className="text-white/30">Run Mission Control locally to manage settings</p>
      <code className="text-xs text-blue-400/50 mt-4 block">pnpm dev → localhost:5176</code>
    </div>
  );
}

// ─── Server Error Fallback ────────────────────────────────────────────────────

function ServerErrorFallback({ error, refetch }: { error: string; refetch: () => void }) {
  return (
    <div className="text-center py-20">
      <AlertCircle className="w-12 h-12 mx-auto mb-3 text-red/30" />
      <h2 className="text-xl text-white/60 mb-2">Local Server Unavailable</h2>
      <p className="text-white/30 mb-4">Can't reach the local API server</p>
      <code className="text-xs text-orange/50 block mb-6">Start local server: pnpm server</code>
      <p className="text-xs text-muted/40 mb-4 font-mono">{error}</p>
      <button
        onClick={refetch}
        className="flex items-center gap-2 mx-auto px-4 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-white/60 text-sm transition-colors"
      >
        <RefreshCw className="w-4 h-4" />
        Retry
      </button>
    </div>
  );
}

// ─── Gateway Status Section ───────────────────────────────────────────────────

function GatewaySection({ config }: { config: GatewayConfig }) {
  const gw = config.gateway ?? {};
  const isRunning = gw.status === "running" || gw.status === undefined;

  return (
    <div className="bg-white/[0.03] border border-white/[0.06] backdrop-blur rounded-2xl p-5">
      {/* Top color stripe */}
      <div className={`-mx-5 -mt-5 mb-5 h-0.5 rounded-t-2xl ${isRunning ? "bg-gradient-to-r from-green/30 via-green/10 to-transparent" : "bg-gradient-to-r from-red/20 to-transparent"}`} />

      <SectionHeader
        icon={Server}
        title="Gateway Status"
        description="Moltbot local gateway service"
      />

      <div className="space-y-0">
        <InfoRow
          label="Status"
          value={isRunning ? "Running" : "Stopped"}
          badge={
            <div className={`w-2 h-2 rounded-full ${isRunning ? "bg-green animate-pulse" : "bg-red"}`} />
          }
        />
        {gw.port && <InfoRow label="Port" value={String(gw.port)} mono />}
        {gw.mode && <InfoRow label="Mode" value={gw.mode} mono />}
        {gw.uptime !== undefined && <InfoRow label="Uptime" value={formatUptime(gw.uptime)} mono />}
        {gw.configPath && (
          <InfoRow label="Config Path" value={gw.configPath} mono />
        )}
      </div>
    </div>
  );
}

// ─── Models Section ───────────────────────────────────────────────────────────

function ModelsSection({ config }: { config: GatewayConfig }) {
  const models = config.models ?? {};
  const thinking = models.thinking;
  const thinkingOn = thinking === true || thinking === "on" || thinking === "stream";

  return (
    <div className="bg-white/[0.03] border border-white/[0.06] backdrop-blur rounded-2xl p-5">
      <SectionHeader
        icon={Brain}
        title="Models"
        description="AI model configuration"
      />

      <div className="space-y-0 mb-4">
        {models.primary && (
          <InfoRow label="Primary Model" value={models.primary} mono />
        )}
        {models.subagent && (
          <InfoRow label="Subagent Model" value={models.subagent} mono />
        )}
        <InfoRow
          label="Thinking Mode"
          value={thinkingOn ? (typeof thinking === "string" ? thinking : "on") : "off"}
          badge={<ToggleDisplay on={thinkingOn} />}
        />
        {models.maxConcurrentAgents !== undefined && (
          <InfoRow label="Max Concurrent Agents" value={String(models.maxConcurrentAgents)} mono />
        )}
      </div>

      {/* Available models list */}
      {models.available && models.available.length > 0 && (
        <div>
          <p className="text-[11px] uppercase tracking-widest text-muted/40 mb-2">Available Models</p>
          <div className="space-y-1">
            {models.available.map(m => (
              <div key={m.id} className="flex items-center justify-between py-1.5 px-3 rounded-lg bg-white/[0.02] border border-white/[0.04]">
                <div className="flex items-center gap-2">
                  <Cpu className="w-3.5 h-3.5 text-purple/60" />
                  <span className="text-xs font-mono text-white/70">{m.id}</span>
                </div>
                {m.contextWindow && (
                  <span className="text-[10px] font-mono bg-purple/10 text-purple px-1.5 py-0.5 rounded">
                    {formatContextWindow(m.contextWindow)} ctx
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="mt-4 flex items-center gap-2 p-3 bg-white/[0.02] border border-white/[0.04] rounded-xl">
        <FileCode className="w-3.5 h-3.5 text-muted/50 shrink-0" />
        <p className="text-[11px] text-muted/50">Edit via Moltbot CLI or config file</p>
      </div>
    </div>
  );
}

// ─── Channels Section ─────────────────────────────────────────────────────────

function ChannelsSection({ config }: { config: GatewayConfig }) {
  const channels = config.channels ?? {};
  const discord = channels.discord ?? {};
  const whatsapp = channels.whatsapp ?? {};

  return (
    <div className="bg-white/[0.03] border border-white/[0.06] backdrop-blur rounded-2xl p-5">
      <SectionHeader
        icon={MessageSquare}
        title="Channels"
        description="Active communication channels"
      />

      <div className="space-y-3">
        {/* Discord */}
        <div className="p-4 bg-white/[0.02] border border-white/[0.06] rounded-xl">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-[#5865F2]/20 flex items-center justify-center">
                <MessageSquare className="w-3.5 h-3.5 text-[#5865F2]" />
              </div>
              <span className="text-sm font-semibold text-white/90">Discord</span>
            </div>
            <div className="flex items-center gap-2">
              <ToggleDisplay on={discord.enabled !== false} />
              {discord.enabled !== false ? (
                <span className="text-[11px] text-green font-medium">Enabled</span>
              ) : (
                <span className="text-[11px] text-muted font-medium">Disabled</span>
              )}
            </div>
          </div>
          <div className="space-y-0">
            {discord.groupPolicy && (
              <InfoRow label="Group Policy" value={discord.groupPolicy} mono />
            )}
            {discord.guildName && (
              <InfoRow label="Guild" value={discord.guildName} />
            )}
          </div>
        </div>

        {/* WhatsApp */}
        <div className="p-4 bg-white/[0.02] border border-white/[0.06] rounded-xl">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-[#25D366]/20 flex items-center justify-center">
                <MessageSquare className="w-3.5 h-3.5 text-[#25D366]" />
              </div>
              <span className="text-sm font-semibold text-white/90">WhatsApp</span>
            </div>
            <div className="flex items-center gap-2">
              <ToggleDisplay on={whatsapp.enabled !== false} />
              {whatsapp.enabled !== false ? (
                <span className="text-[11px] text-green font-medium">Enabled</span>
              ) : (
                <span className="text-[11px] text-muted font-medium">Disabled</span>
              )}
            </div>
          </div>
          <div className="space-y-0">
            {whatsapp.dmPolicy && (
              <InfoRow label="DM Policy" value={whatsapp.dmPolicy} mono />
            )}
            <InfoRow
              label="Self Chat"
              value={whatsapp.selfChat ? "On" : "Off"}
              badge={<ToggleDisplay on={whatsapp.selfChat === true} />}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Skills Section ───────────────────────────────────────────────────────────

function SkillsSection({ config }: { config: GatewayConfig }) {
  // config.skills can be an array (pre-processed) or the raw gateway format { entries: { name: { apiKey } } }
  const rawSkills = config.skills;
  const skills: Array<{ name: string; hasApiKey?: boolean; description?: string; docsUrl?: string; enabled?: boolean }> = Array.isArray(rawSkills)
    ? rawSkills
    : rawSkills && typeof rawSkills === "object" && "entries" in (rawSkills as any)
      ? Object.entries((rawSkills as any).entries || {}).map(([name, val]: [string, any]) => ({
          name,
          hasApiKey: val?.apiKey !== undefined && val?.apiKey !== "***" ? true : val?.apiKey === "***" ? true : false,
          enabled: true,
        }))
      : [];

  return (
    <div className="bg-white/[0.03] border border-white/[0.06] backdrop-blur rounded-2xl p-5">
      <SectionHeader
        icon={Puzzle}
        title="Skills"
        description={`${skills.length} installed skill${skills.length !== 1 ? "s" : ""}`}
      />

      {skills.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-8 text-center">
          <Puzzle className="w-8 h-8 text-muted/30 mb-2" />
          <p className="text-xs text-muted/50">No skills configured</p>
        </div>
      ) : (
        <div className="space-y-2">
          {skills.map(skill => (
            <div
              key={skill.name}
              className="flex items-center justify-between py-2.5 px-3 rounded-xl bg-white/[0.02] border border-white/[0.04] hover:border-white/[0.08] transition-colors"
            >
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <div className={`w-2 h-2 rounded-full shrink-0 ${skill.enabled !== false ? "bg-green" : "bg-muted/40"}`} />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-white/80 truncate font-mono">{skill.name}</p>
                  {skill.description && (
                    <p className="text-[10px] text-muted/60 truncate mt-0.5">{skill.description}</p>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0 ml-2">
                {skill.hasApiKey !== undefined && (
                  <span className={`text-[10px] flex items-center gap-0.5 ${skill.hasApiKey ? "text-green/70" : "text-muted/40"}`}>
                    {skill.hasApiKey ? <Lock className="w-2.5 h-2.5" /> : <XCircle className="w-2.5 h-2.5" />}
                    {skill.hasApiKey ? "Key set" : "No key"}
                  </span>
                )}
                {skill.docsUrl && (
                  <a
                    href={skill.docsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-muted/40 hover:text-white/60 transition-colors"
                    title="Skill docs"
                  >
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Workspace Section ────────────────────────────────────────────────────────

function WorkspaceSection({ config }: { config: GatewayConfig }) {
  const ws = config.workspace ?? {};
  const hookOn = ws.sessionMemoryHook === true || ws.sessionMemoryHook === "on";

  return (
    <div className="bg-white/[0.03] border border-white/[0.06] backdrop-blur rounded-2xl p-5">
      <SectionHeader
        icon={FolderOpen}
        title="Workspace"
        description="Local workspace configuration"
      />

      <div className="space-y-0">
        {ws.path && (
          <InfoRow label="Path" value={ws.path} mono />
        )}
        {ws.compactionMode && (
          <InfoRow label="Compaction Mode" value={ws.compactionMode} mono />
        )}
        <InfoRow
          label="Session Memory Hook"
          value={hookOn ? "Enabled" : "Disabled"}
          badge={<ToggleDisplay on={hookOn} />}
        />
      </div>
    </div>
  );
}

// ─── Cron Summary ─────────────────────────────────────────────────────────────

function CronSummary() {
  const jobs = useQuery(api.cronJobs.list);
  const stats = useQuery(api.cronJobs.stats);

  if (jobs === undefined || stats === undefined) {
    return (
      <div className="bg-white/[0.03] border border-white/[0.06] backdrop-blur rounded-2xl p-5">
        <SectionHeader icon={Zap} title="Cron Jobs" description="Scheduled automation summary" />
        <div className="space-y-2">
          {[1, 2, 3].map(i => <Skeleton key={i} className="h-8 rounded-xl" />)}
        </div>
      </div>
    );
  }

  const enabledJobs = (jobs ?? []).filter(j => j.enabled);
  const disabledJobs = (jobs ?? []).filter(j => !j.enabled);

  return (
    <div className="bg-white/[0.03] border border-white/[0.06] backdrop-blur rounded-2xl p-5">
      <SectionHeader
        icon={Zap}
        title="Cron Jobs"
        description={`${stats?.total ?? 0} jobs · ${stats?.enabled ?? 0} enabled`}
      />

      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="bg-white/[0.02] border border-white/[0.04] rounded-xl p-3 text-center">
          <p className="text-2xl font-bold font-mono text-white">{stats?.enabled ?? 0}</p>
          <p className="text-[11px] text-green mt-0.5">Enabled</p>
        </div>
        <div className="bg-white/[0.02] border border-white/[0.04] rounded-xl p-3 text-center">
          <p className="text-2xl font-bold font-mono text-white">{stats?.runsToday ?? 0}</p>
          <p className="text-[11px] text-muted mt-0.5">Runs Today</p>
        </div>
      </div>

      {enabledJobs.length > 0 && (
        <div className="space-y-1">
          {enabledJobs.slice(0, 5).map(job => (
            <div key={job._id} className="flex items-center gap-2 py-1.5 px-3 rounded-lg bg-white/[0.02] border border-white/[0.04]">
              <div className="w-1.5 h-1.5 rounded-full bg-green shrink-0" />
              <span className="text-xs text-white/70 flex-1 truncate">{job.name}</span>
              <span className="text-[10px] font-mono text-muted/50">{job.schedule}</span>
            </div>
          ))}
          {enabledJobs.length > 5 && (
            <p className="text-[11px] text-muted/40 text-center pt-1">
              +{enabledJobs.length - 5} more
            </p>
          )}
        </div>
      )}

      {disabledJobs.length > 0 && (
        <p className="text-[11px] text-muted/40 mt-3">
          {disabledJobs.length} disabled job{disabledJobs.length !== 1 ? "s" : ""}
        </p>
      )}
    </div>
  );
}

// ─── Stagger animation ────────────────────────────────────────────────────────

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.06 } },
};

const fadeUp = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] as any } },
};

// ─── Appearance Section ───────────────────────────────────────────────────────

function AppearanceSection() {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="bg-white/[0.03] border border-white/[0.06] backdrop-blur rounded-2xl p-5">
      <SectionHeader
        icon={Monitor}
        title="Appearance"
        description="Theme and display preferences"
      />
      <div className="flex items-center justify-between py-2.5">
        <div>
          <span className="text-xs text-white/80 font-medium">Theme</span>
          <p className="text-[11px] text-muted/60 mt-0.5">Switch between dark and light mode</p>
        </div>
        <button
          onClick={toggleTheme}
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.06] transition-colors"
        >
          <span className="text-xs font-mono text-white/70">{theme === "dark" ? "🌙 Dark" : "☀️ Light"}</span>
        </button>
      </div>
    </div>
  );
}

// ─── Modules Section ──────────────────────────────────────────────────────────

function ModulesSection() {
  const { modules, toggleModule } = useModules();

  const moduleList: { key: ModuleKey; label: string; desc: string }[] = [
    { key: "teaching", label: "Teaching", desc: "Students, Sessions, Classroom" },
    { key: "aiOps", label: "AI Operations", desc: "Agents, Cron Jobs, Morning Brief" },
    { key: "ventures", label: "Ventures", desc: "Projects, Investing, Pipeline" },
    { key: "growth", label: "Growth", desc: "BrainDump, Knowledge Graph" },
    { key: "creative", label: "Creative", desc: "Content Factory, Canvas" },
  ];

  return (
    <div className="bg-white/[0.03] border border-white/[0.06] backdrop-blur rounded-2xl p-5">
      <SectionHeader
        icon={Layers}
        title="Modules"
        description="Toggle which sections appear in the sidebar"
      />
      <div className="space-y-1">
        {moduleList.map(({ key, label, desc }) => (
          <div key={key} className="flex items-center justify-between py-2.5 border-b border-white/[0.04] last:border-0">
            <div>
              <span className="text-xs text-white/80 font-medium">{label}</span>
              <p className="text-[10px] text-muted/50 mt-0.5">{desc}</p>
            </div>
            <button onClick={() => toggleModule(key)}>
              <ToggleDisplay on={modules[key]} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Export / Import Section ──────────────────────────────────────────────────

function DataSection() {
  const { isAdmin } = useAuth();

  const handleExport = async () => {
    // Collect all localStorage MC data
    const data: Record<string, any> = {};
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith("mc_")) {
        try {
          data[key] = JSON.parse(localStorage.getItem(key)!);
        } catch {
          data[key] = localStorage.getItem(key);
        }
      }
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `mission-control-export-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json";
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      try {
        const text = await file.text();
        const data = JSON.parse(text);
        for (const [key, value] of Object.entries(data)) {
          if (key.startsWith("mc_")) {
            localStorage.setItem(key, typeof value === "string" ? value : JSON.stringify(value));
          }
        }
        window.location.reload();
      } catch (err) {
        alert("Invalid export file");
      }
    };
    input.click();
  };

  return (
    <div className="bg-white/[0.03] border border-white/[0.06] backdrop-blur rounded-2xl p-5">
      <SectionHeader
        icon={HardDrive}
        title="Data"
        description="Export and import your preferences"
      />
      <div className="flex gap-3">
        <button
          onClick={handleExport}
          className="flex-1 py-2.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.06] text-xs text-white/70 font-medium transition-colors"
        >
          Export Settings
        </button>
        {isAdmin && (
          <button
            onClick={handleImport}
            className="flex-1 py-2.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.06] text-xs text-white/70 font-medium transition-colors"
          >
            Import Settings
          </button>
        )}
      </div>
    </div>
  );
}

// ─── Main Component ────────────────────────────────────────────────────────────

export default function Settings() {
  const { data: config, loading, error, refetch } = useLocalApi<GatewayConfig>("/gateway/config");
  const localMode = isLocal();

  return (
    <Layout>
      <div className="px-4 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-8 max-w-5xl space-y-8">

        {/* ── Header ── */}
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="flex items-center justify-between"
        >
          <div>
            <h1 className="font-sans text-2xl font-bold text-white flex items-center gap-3">
              <SettingsIcon className="w-6 h-6 text-muted" />
              Settings
            </h1>
            <p className="text-muted text-sm mt-1">Moltbot configuration and system status</p>
          </div>
          {localMode && (
            <button
              onClick={refetch}
              className="p-2 rounded-xl hover:bg-white/[0.04] text-muted hover:text-white/70 transition-colors"
              title="Refresh config"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          )}
        </motion.div>

        {/* ── App Settings (always available) ── */}
        <motion.div
          variants={stagger}
          initial="hidden"
          animate="visible"
          className="space-y-6"
        >
          <motion.div variants={fadeUp}>
            <AppearanceSection />
          </motion.div>
          <motion.div variants={fadeUp}>
            <ModulesSection />
          </motion.div>
          <motion.div variants={fadeUp}>
            <DataSection />
          </motion.div>
        </motion.div>

        {/* ── Gateway Config (local only) ── */}
        {!localMode ? (
          <NotLocalFallback />
        ) : error ? (
          <>
            <ServerErrorFallback error={error} refetch={refetch} />
            {/* Still show Cron section (Convex data, always available) */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 }}
            >
              <CronSummary />
            </motion.div>
          </>
        ) : loading ? (
          <div className="space-y-6">
            {[1, 2, 3, 4, 5].map(i => (
              <Skeleton key={i} className="h-48 rounded-2xl" />
            ))}
          </div>
        ) : (
          <motion.div
            variants={stagger}
            initial="hidden"
            animate="visible"
            className="space-y-6"
          >
            {/* Section 1: Gateway Status */}
            <motion.div variants={fadeUp}>
              <GatewaySection config={config ?? {}} />
            </motion.div>

            {/* Section 2: Models */}
            <motion.div variants={fadeUp}>
              <ModelsSection config={config ?? {}} />
            </motion.div>

            {/* Section 3: Channels */}
            <motion.div variants={fadeUp}>
              <ChannelsSection config={config ?? {}} />
            </motion.div>

            {/* Section 4: Skills */}
            <motion.div variants={fadeUp}>
              <SkillsSection config={config ?? {}} />
            </motion.div>

            {/* Section 5: Workspace */}
            <motion.div variants={fadeUp}>
              <WorkspaceSection config={config ?? {}} />
            </motion.div>

            {/* Section 6: Cron Summary (always available via Convex) */}
            <motion.div variants={fadeUp}>
              <CronSummary />
            </motion.div>
          </motion.div>
        )}

      </div>
    </Layout>
  );
}
