import { useState, useEffect, useMemo } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import Layout from "../components/Layout";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sun, Moon, Cloud, Calendar, Users, Bell, Brain, TrendingUp,
  Lightbulb, CheckCircle2, Circle, ChevronDown, ChevronLeft,
  ChevronRight, Clock, Zap, BookOpen, Sparkles, Coffee, Star,
  Search, X, GraduationCap, BarChart3, Palette, Terminal, Copy, Check,
} from "lucide-react";
import {
  format, addDays, subDays, startOfWeek, endOfWeek,
  eachDayOfInterval, isToday, isSameDay,
} from "date-fns";

/* ── Types ─────────────────────────────────────────────────── */

interface CronDelivery {
  cronJobId?: string;
  cronJobName: string;
  channel: string;
  channelId: string;
  deliveredAt: number;
  domain: "command" | "teaching" | "ventures" | "growth" | "creative";
  summary: string;
  fullContent: string;
  messageId?: string;
  starred: boolean;
}

interface ActionItem {
  id: string;
  text: string;
  source: string;
  priority: "high" | "medium" | "low";
  dueDate?: string;
  completed: boolean;
  studentId?: string;
}

interface Brief {
  _id: any;
  date: string;
  generatedAt: number;
  schedule: {
    totalSessions: number;
    sessions: Array<{
      student: string;
      subject: string;
      time: string;
      duration: number;
      prepStatus?: string;
    }>;
  };
  cronDeliveries?: CronDelivery[];
  actionItems: ActionItem[];
  brainDump?: {
    newThoughts: number;
    themes: string[];
    gems: Array<{ text: string; domain: string }>;
    unresolvedItems: string[];
  };
  status: "generating" | "ready" | "read";
  readAt?: number;
  starred?: boolean;
  // Legacy fields (v1 compat)
  overnightIntel?: any;
  businessOps?: any;
  selfImprovement?: any;
}

/* ── Domain Config ─────────────────────────────────────────── */

const DOMAIN_CFG: Record<string, {
  label: string; icon: typeof Sun; color: string; bg: string; border: string;
}> = {
  command:  { label: "Command",  icon: Terminal,      color: "text-blue-400",    bg: "bg-blue-500/10",    border: "border-blue-500/20" },
  teaching: { label: "Teaching", icon: GraduationCap, color: "text-amber-400",   bg: "bg-amber-500/10",   border: "border-amber-500/20" },
  ventures: { label: "Ventures", icon: TrendingUp,    color: "text-emerald-400", bg: "bg-emerald-500/10", border: "border-emerald-500/20" },
  growth:   { label: "Growth",   icon: Sparkles,      color: "text-purple-400",  bg: "bg-purple-500/10",  border: "border-purple-500/20" },
  creative: { label: "Creative", icon: Palette,       color: "text-rose-400",    bg: "bg-rose-500/10",    border: "border-rose-500/20" },
};

/* ── Animations ────────────────────────────────────────────── */

const stagger = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.06, delayChildren: 0.1 } },
};
const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 90, damping: 18 } },
};

/* ── Greeting ──────────────────────────────────────────────── */

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return { text: "Good morning", icon: Sun, accent: "text-amber-400" };
  if (h < 18) return { text: "Good afternoon", icon: Cloud, accent: "text-blue-400" };
  return { text: "Good evening", icon: Moon, accent: "text-indigo-400" };
}

/* ── Collapsible Section ───────────────────────────────────── */

function Section({
  icon: Icon, title, badge, domainKey = "command", children, defaultOpen = true,
}: {
  icon: typeof Sun; title: string; badge?: string | number;
  domainKey?: string; children: React.ReactNode; defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const c = DOMAIN_CFG[domainKey] || DOMAIN_CFG.command;

  return (
    <motion.div variants={fadeUp}
      className={`rounded-2xl border backdrop-blur-xl bg-gradient-to-br from-white/[0.03] to-white/[0.01] ${c.border} transition-all`}
    >
      <button onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-5 py-4 group"
      >
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-xl ${c.bg}`}>
            <Icon className={`w-5 h-5 ${c.color}`} />
          </div>
          <span className="text-[15px] font-semibold text-white/90 tracking-tight">{title}</span>
          {badge !== undefined && (
            <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${c.bg} ${c.color}`}>
              {badge}
            </span>
          )}
        </div>
        <motion.div animate={{ rotate: open ? 0 : -90 }} transition={{ duration: 0.2 }}>
          <ChevronDown className="w-4 h-4 text-white/40 group-hover:text-white/60 transition-colors" />
        </motion.div>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div className="px-5 pb-5 pt-0">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

/* ── Delivery Card (expandable cron output) ────────────────── */

function DeliveryCard({
  delivery, index, date, onToggleStar,
}: {
  delivery: CronDelivery; index: number; date: string;
  onToggleStar: () => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const [copied, setCopied] = useState(false);
  const c = DOMAIN_CFG[delivery.domain] || DOMAIN_CFG.command;

  const copyContent = () => {
    navigator.clipboard.writeText(delivery.fullContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="border-b border-white/[0.04] last:border-0 py-3">
      <div className="flex items-start gap-3">
        <div className={`mt-1 p-1.5 rounded-lg ${c.bg} shrink-0`}>
          {(() => { const I = c.icon; return <I className={`w-3.5 h-3.5 ${c.color}`} />; })()}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <button onClick={() => setExpanded(!expanded)} className="text-left flex-1 min-w-0">
              <div className="text-sm font-medium text-white/85 leading-relaxed">{delivery.summary}</div>
              <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                <span className="text-[10px] uppercase tracking-wider text-white/25 font-medium">
                  {delivery.cronJobName}
                </span>
                <span className="w-1 h-1 rounded-full bg-white/15" />
                <span className="text-[10px] text-white/20">{delivery.channel}</span>
                {delivery.deliveredAt > 0 && (
                  <>
                    <span className="w-1 h-1 rounded-full bg-white/15" />
                    <span className="text-[10px] text-white/20">
                      {format(new Date(delivery.deliveredAt), "h:mm a")}
                    </span>
                  </>
                )}
              </div>
            </button>
            <div className="flex items-center gap-1 shrink-0">
              <button onClick={onToggleStar}
                className={`p-1.5 rounded-lg transition-all ${
                  delivery.starred
                    ? "text-amber-400 bg-amber-500/10"
                    : "text-white/20 hover:text-white/40 hover:bg-white/[0.04]"
                }`}
              >
                <Star className="w-3.5 h-3.5" fill={delivery.starred ? "currentColor" : "none"} />
              </button>
              <button onClick={() => setExpanded(!expanded)}
                className="p-1.5 rounded-lg text-white/20 hover:text-white/40 hover:bg-white/[0.04] transition-all"
              >
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${expanded ? "rotate-180" : ""}`} />
              </button>
            </div>
          </div>

          <AnimatePresence>
            {expanded && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div className="mt-3 relative">
                  <div className="rounded-xl bg-white/[0.02] border border-white/[0.06] p-4 max-h-[400px] overflow-y-auto">
                    <pre className="text-sm text-white/60 leading-relaxed whitespace-pre-wrap break-words"
                      style={{ fontFamily: "'DM Sans', sans-serif" }}
                    >
                      {delivery.fullContent}
                    </pre>
                  </div>
                  <div className="absolute top-2 right-2 flex items-center gap-1">
                    {delivery.messageId && delivery.channelId && (
                      <a
                        href={`https://discord.com/channels/YOUR_DISCORD_GUILD_ID/${delivery.channelId}/${delivery.messageId}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 rounded-lg bg-white/[0.06] border border-white/[0.08] text-white/40 hover:text-[#5865F2] transition-all"
                        title="View in Discord"
                      >
                        <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M20.317 4.37a19.79 19.79 0 00-4.885-1.515.074.074 0 00-.079.037c-.21.375-.444.865-.608 1.25a18.27 18.27 0 00-5.487 0 12.64 12.64 0 00-.618-1.25.077.077 0 00-.079-.037A19.74 19.74 0 003.677 4.37a.07.07 0 00-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 00.031.057 19.9 19.9 0 005.993 3.03.078.078 0 00.084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 00-.041-.106 13.11 13.11 0 01-1.872-.892.077.077 0 01-.008-.128c.126-.094.252-.192.372-.291a.074.074 0 01.078-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 01.078.009c.12.099.246.198.373.292a.077.077 0 01-.006.127 12.3 12.3 0 01-1.873.892.076.076 0 00-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 00.084.028 19.84 19.84 0 006.002-3.03.077.077 0 00.032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 00-.031-.03z"/>
                        </svg>
                      </a>
                    )}
                    <button onClick={copyContent}
                      className="p-2 rounded-lg bg-white/[0.06] border border-white/[0.08] text-white/40 hover:text-white/70 transition-all"
                    >
                      {copied
                        ? <Check className="w-3.5 h-3.5 text-emerald-400" />
                        : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

/* ── Session Row ───────────────────────────────────────────── */

function SessionRow({ session }: { session: any }) {
  const prep: Record<string, string> = {
    ready: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
    "needs-prep": "bg-amber-500/20 text-amber-300 border-amber-500/30",
    none: "bg-white/[0.06] text-white/40 border-white/10",
  };
  return (
    <div className="flex items-center justify-between py-3 border-b border-white/[0.04] last:border-0">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-white/[0.04] flex items-center justify-center">
          <Clock className="w-4 h-4 text-white/50" />
        </div>
        <div>
          <div className="text-sm font-medium text-white/90">{session.student}</div>
          <div className="text-xs text-white/40 flex items-center gap-2">
            <span>{session.time}</span>
            <span className="w-1 h-1 rounded-full bg-white/20" />
            <span>{session.subject}</span>
            <span className="w-1 h-1 rounded-full bg-white/20" />
            <span>{session.duration}m</span>
          </div>
        </div>
      </div>
      <span className={`text-[10px] uppercase tracking-wider font-semibold px-2 py-1 rounded-lg border ${prep[session.prepStatus || "none"]}`}>
        {session.prepStatus === "ready" ? "Prep ✓" : session.prepStatus === "needs-prep" ? "Needs Prep" : "—"}
      </span>
    </div>
  );
}

/* ── Action Item Row ───────────────────────────────────────── */

function ActionItemRow({ item, onToggle }: { item: ActionItem; onToggle: () => void }) {
  const pc: Record<string, string> = {
    high: "text-rose-400", medium: "text-amber-400", low: "text-white/40",
  };
  return (
    <div className="flex items-start gap-3 py-2.5 border-b border-white/[0.04] last:border-0 cursor-pointer group"
      onClick={onToggle}
    >
      <button className="mt-0.5 shrink-0">
        {item.completed
          ? <CheckCircle2 className="w-5 h-5 text-emerald-400" />
          : <Circle className={`w-5 h-5 ${pc[item.priority]} opacity-60 group-hover:opacity-100 transition-opacity`} />}
      </button>
      <div className="flex-1 min-w-0">
        <span className={`text-sm leading-relaxed ${item.completed ? "text-white/30 line-through" : "text-white/80"}`}>
          {item.text}
        </span>
        <div className="flex items-center gap-2 mt-0.5">
          <span className="text-[10px] uppercase tracking-wider text-white/25 font-medium">{item.source}</span>
          {item.dueDate && (
            <>
              <span className="w-1 h-1 rounded-full bg-white/15" />
              <span className="text-[10px] text-white/25">{item.dueDate}</span>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

/* ── Date Navigator ────────────────────────────────────────── */

function DateNav({ date, onChange }: { date: Date; onChange: (d: Date) => void }) {
  const [mode, setMode] = useState<"day" | "week">("day");
  const ws = startOfWeek(date, { weekStartsOn: 1 });
  const days = eachDayOfInterval({ start: ws, end: endOfWeek(date, { weekStartsOn: 1 }) });

  return (
    <div className="flex items-center gap-3 flex-wrap">
      <div className="flex items-center gap-1 bg-white/[0.04] rounded-xl border border-white/[0.06] p-1">
        {(["day", "week"] as const).map((m) => (
          <button key={m} onClick={() => setMode(m)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all capitalize ${
              mode === m ? "bg-white/[0.08] text-white/90" : "text-white/40 hover:text-white/60"
            }`}
          >{m}</button>
        ))}
      </div>

      <div className="flex items-center gap-2">
        <button onClick={() => onChange(subDays(date, 1))}
          className="p-2 rounded-xl bg-white/[0.04] border border-white/[0.06] text-white/40 hover:text-white/70 hover:bg-white/[0.06] transition-all"
        ><ChevronLeft className="w-4 h-4" /></button>

        {mode === "day" ? (
          <div className="min-w-[180px] text-center">
            <div className="text-sm font-medium text-white/80">{format(date, "EEEE")}</div>
            <div className="text-xs text-white/35">{format(date, "MMMM d, yyyy")}</div>
          </div>
        ) : (
          <div className="flex items-center gap-1">
            {days.map((d) => (
              <button key={d.toISOString()} onClick={() => onChange(d)}
                className={`w-9 h-9 rounded-xl text-xs font-medium flex flex-col items-center justify-center gap-0.5 transition-all ${
                  isSameDay(d, date)
                    ? "bg-blue-500/20 text-blue-300 border border-blue-500/30"
                    : isToday(d)
                    ? "bg-white/[0.06] text-white/60 border border-white/[0.08]"
                    : "text-white/30 hover:text-white/50 hover:bg-white/[0.04]"
                }`}
              >
                <span className="text-[9px] uppercase">{format(d, "EEE").slice(0, 2)}</span>
                <span>{format(d, "d")}</span>
              </button>
            ))}
          </div>
        )}

        <button onClick={() => onChange(addDays(date, 1))}
          className="p-2 rounded-xl bg-white/[0.04] border border-white/[0.06] text-white/40 hover:text-white/70 hover:bg-white/[0.06] transition-all"
        ><ChevronRight className="w-4 h-4" /></button>

        {!isToday(date) && (
          <button onClick={() => onChange(new Date())}
            className="px-3 py-2 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-300 text-xs font-medium hover:bg-blue-500/20 transition-all"
          >Today</button>
        )}
      </div>
    </div>
  );
}

/* ── Search Overlay ────────────────────────────────────────── */

function SearchOverlay({ onClose }: { onClose: () => void }) {
  const [query, setQuery] = useState("");
  const results = useQuery(
    api.morningBrief.search,
    query.length >= 2 ? { query, limit: 15 } : "skip",
  );

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-start justify-center pt-24"
      onClick={onClose}
    >
      <motion.div initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
        exit={{ y: -20, opacity: 0 }}
        className="w-full max-w-2xl mx-4 rounded-2xl bg-zinc-900 border border-white/[0.08] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-5 py-4 border-b border-white/[0.06]">
          <Search className="w-5 h-5 text-white/40" />
          <input autoFocus value={query} onChange={(e) => setQuery(e.target.value)}
            placeholder="Search across all briefs..."
            className="flex-1 bg-transparent text-sm text-white/90 placeholder:text-white/30 outline-none"
          />
          <kbd className="text-[10px] text-white/20 bg-white/[0.06] px-2 py-1 rounded-md border border-white/[0.08]">ESC</kbd>
        </div>
        <div className="max-h-[400px] overflow-y-auto">
          {query.length < 2 ? (
            <div className="p-8 text-center text-sm text-white/30">Type at least 2 characters to search</div>
          ) : !results ? (
            <div className="p-8 text-center text-sm text-white/30">Searching...</div>
          ) : results.length === 0 ? (
            <div className="p-8 text-center text-sm text-white/30">No results found</div>
          ) : (
            results.map((r: any, i: number) => {
              const cfg = DOMAIN_CFG[r.domain] || DOMAIN_CFG.command;
              return (
                <div key={i} className="px-5 py-3 border-b border-white/[0.04] hover:bg-white/[0.02] transition-colors">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`text-[10px] uppercase tracking-wider font-semibold px-1.5 py-0.5 rounded ${cfg.bg} ${cfg.color}`}>
                      {r.domain || "action"}
                    </span>
                    <span className="text-[10px] text-white/20">{r.date}</span>
                    {r.cronJobName && <span className="text-[10px] text-white/20">· {r.cronJobName}</span>}
                  </div>
                  <div className="text-sm text-white/70 line-clamp-2">
                    {r.summary || r.text || (r.fullContent ? r.fullContent.slice(0, 150) : "")}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

/* ── Starred View ──────────────────────────────────────────── */

function StarredView() {
  const starred = useQuery(api.morningBrief.getStarred);

  if (!starred || starred.length === 0) {
    return (
      <div className="text-center py-12 text-white/30">
        <Star className="w-8 h-8 mx-auto mb-3 opacity-40" />
        <p className="text-sm">No starred items yet</p>
        <p className="text-xs mt-1 text-white/20">Star cron outputs or briefs to save them here</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {starred.map((item: any, i: number) => {
        const cfg = DOMAIN_CFG[item.domain] || DOMAIN_CFG.command;
        return (
          <div key={i} className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
            <div className="flex items-center gap-2 mb-2">
              <Star className="w-3.5 h-3.5 text-amber-400" fill="currentColor" />
              <span className={`text-[10px] uppercase tracking-wider font-semibold px-1.5 py-0.5 rounded ${cfg.bg} ${cfg.color}`}>
                {item.domain}
              </span>
              <span className="text-[10px] text-white/20">{item.date}</span>
              {item.cronJobName && <span className="text-[10px] text-white/20">· {item.cronJobName}</span>}
            </div>
            <div className="text-sm text-white/70">{item.summary}</div>
            {item.fullContent && (
              <details className="mt-2">
                <summary className="text-xs text-white/30 cursor-pointer hover:text-white/50 transition-colors">
                  Show full content
                </summary>
                <pre className="mt-2 text-xs text-white/40 whitespace-pre-wrap leading-relaxed max-h-[200px] overflow-y-auto">
                  {item.fullContent}
                </pre>
              </details>
            )}
          </div>
        );
      })}
    </div>
  );
}

/* ── Empty State ───────────────────────────────────────────── */

function EmptyBrief({ date }: { date: Date }) {
  return (
    <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring" as const, stiffness: 60, damping: 18 }}
      className="flex flex-col items-center justify-center py-20 text-center"
    >
      <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-blue-500/10 to-purple-500/10 border border-white/[0.06] flex items-center justify-center mb-6">
        <Coffee className="w-9 h-9 text-white/30" />
      </div>
      <h2 className="text-xl font-semibold text-white/60 mb-2"
        style={{ fontFamily: "'Instrument Serif', serif" }}
      >
        {isToday(date) ? "No Brief Yet" : "No Brief for This Day"}
      </h2>
      <p className="text-sm text-white/30 max-w-sm leading-relaxed">
        {isToday(date)
          ? "Your morning command brief generates at 7:30 AM. Check back soon."
          : `No brief was generated for ${format(date, "MMMM d, yyyy")}.`}
      </p>
    </motion.div>
  );
}

/* ══════════════════════════════════════════════════════════════
   MAIN COMPONENT
   ══════════════════════════════════════════════════════════════ */

export default function MorningBrief() {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [activeTab, setActiveTab] = useState<"brief" | "starred">("brief");
  const [searchOpen, setSearchOpen] = useState(false);
  const [domainFilter, setDomainFilter] = useState<string | null>(null);

  const dateStr = format(selectedDate, "yyyy-MM-dd");
  const brief = useQuery(api.morningBrief.getByDate, { date: dateStr }) as Brief | null | undefined;
  const markRead = useMutation(api.morningBrief.markRead);
  const toggleItem = useMutation(api.morningBrief.toggleActionItem);
  const toggleStar = useMutation(api.morningBrief.toggleDeliveryStar);
  const toggleBrief = useMutation(api.morningBrief.toggleBriefStar);

  const greeting = getGreeting();
  const GIcon = greeting.icon;

  // Mark as read
  useEffect(() => {
    if (brief && brief.status === "ready" && isToday(selectedDate)) {
      markRead({ date: brief.date });
    }
  }, [brief?.status, dateStr]);

  // Keyboard shortcuts
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); setSearchOpen(true); }
      if (e.key === "Escape") setSearchOpen(false);
      if (e.key === "ArrowLeft" && !searchOpen) setSelectedDate((d) => subDays(d, 1));
      if (e.key === "ArrowRight" && !searchOpen) setSelectedDate((d) => addDays(d, 1));
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [searchOpen]);

  // Group deliveries by domain
  const deliveries = brief?.cronDeliveries || [];
  const grouped = useMemo(() => {
    const filtered = domainFilter ? deliveries.filter((d) => d.domain === domainFilter) : deliveries;
    const m: Record<string, CronDelivery[]> = {};
    for (const d of filtered) {
      if (!m[d.domain]) m[d.domain] = [];
      m[d.domain].push(d);
    }
    return m;
  }, [deliveries, domainFilter]);

  return (
    <Layout>
      <div className="relative min-h-screen px-4 sm:px-6 lg:px-8 py-6 sm:py-8 pb-16">
        {/* Ambient */}
        <div className="fixed top-0 left-1/3 w-[800px] h-[400px] bg-blue-500/[0.02] rounded-full blur-[200px] pointer-events-none" />
        <div className="fixed bottom-0 right-1/4 w-[600px] h-[300px] bg-purple-500/[0.015] rounded-full blur-[180px] pointer-events-none" />

        <div className="relative z-10 max-w-4xl mx-auto">

          {/* ── Header ──────────────────────────────────────── */}
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
            <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
              <div>
                <div className="flex items-center gap-2 text-white/30 text-sm mb-1">
                  <GIcon className={`w-4 h-4 ${greeting.accent}`} />
                  <span>{greeting.text}, Daniel</span>
                </div>
                <h1 className="text-3xl sm:text-4xl font-bold text-white/95 tracking-tight"
                  style={{ fontFamily: "'Instrument Serif', serif" }}
                >
                  Command Brief
                </h1>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => setSearchOpen(true)}
                  className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white/[0.04] border border-white/[0.06] text-white/40 hover:text-white/60 hover:bg-white/[0.06] transition-all text-sm"
                >
                  <Search className="w-4 h-4" />
                  <span className="hidden sm:inline">Search</span>
                  <kbd className="text-[10px] bg-white/[0.06] px-1.5 py-0.5 rounded border border-white/[0.08] hidden sm:inline">⌘K</kbd>
                </button>
                {brief && (
                  <button onClick={() => toggleBrief({ date: brief.date })}
                    className={`p-2 rounded-xl border transition-all ${
                      brief.starred
                        ? "bg-amber-500/10 border-amber-500/20 text-amber-400"
                        : "bg-white/[0.04] border-white/[0.06] text-white/40 hover:text-white/60"
                    }`}
                  >
                    <Star className="w-4 h-4" fill={brief.starred ? "currentColor" : "none"} />
                  </button>
                )}
              </div>
            </div>

            {/* Tabs + Date Nav */}
            <div className="flex items-center gap-4 mb-4 flex-wrap">
              <div className="flex items-center gap-1 bg-white/[0.04] rounded-xl border border-white/[0.06] p-1">
                <button onClick={() => setActiveTab("brief")}
                  className={`px-4 py-2 rounded-lg text-xs font-medium transition-all ${
                    activeTab === "brief" ? "bg-white/[0.08] text-white/90" : "text-white/40 hover:text-white/60"
                  }`}
                >Brief</button>
                <button onClick={() => setActiveTab("starred")}
                  className={`px-4 py-2 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 ${
                    activeTab === "starred" ? "bg-white/[0.08] text-white/90" : "text-white/40 hover:text-white/60"
                  }`}
                >
                  <Star className="w-3 h-3" /> Starred
                </button>
              </div>
              {activeTab === "brief" && <DateNav date={selectedDate} onChange={setSelectedDate} />}
            </div>
          </motion.div>

          {/* Search */}
          <AnimatePresence>
            {searchOpen && <SearchOverlay onClose={() => setSearchOpen(false)} />}
          </AnimatePresence>

          {/* ── Content ─────────────────────────────────────── */}
          {activeTab === "starred" ? (
            <StarredView />
          ) : !brief ? (
            <EmptyBrief date={selectedDate} />
          ) : (
            <motion.div initial="hidden" animate="show" variants={stagger} className="space-y-4">

              {/* Quick Stats */}
              <motion.div variants={fadeUp} className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { label: "Sessions", value: brief.schedule?.totalSessions ?? 0, icon: Users, color: "text-blue-400" },
                  { label: "Action Items", value: brief.actionItems?.filter((i) => !i.completed).length ?? 0, icon: Zap, color: "text-amber-400" },
                  { label: "Cron Outputs", value: deliveries.length, icon: Bell, color: "text-purple-400" },
                  { label: "Brain Dumps", value: brief.brainDump?.newThoughts ?? 0, icon: Brain, color: "text-emerald-400" },
                ].map((s) => (
                  <div key={s.label} className="rounded-xl border border-white/[0.06] bg-white/[0.02] backdrop-blur-sm px-4 py-3">
                    <div className="flex items-center gap-2 mb-1">
                      <s.icon className={`w-3.5 h-3.5 ${s.color}`} />
                      <span className="text-[10px] uppercase tracking-wider text-white/30 font-medium">{s.label}</span>
                    </div>
                    <div className="text-2xl font-bold text-white/90 tabular-nums"
                      style={{ fontFamily: "'Space Grotesk', sans-serif" }}
                    >{s.value}</div>
                  </div>
                ))}
              </motion.div>

              {/* Schedule */}
              {brief.schedule?.totalSessions > 0 && (
                <Section icon={Calendar} title="Today's Sessions"
                  badge={brief.schedule.totalSessions} domainKey="command"
                >
                  {brief.schedule.sessions.map((s, i) => <SessionRow key={i} session={s} />)}
                </Section>
              )}

              {/* Action Items */}
              {brief.actionItems?.length > 0 && (
                <Section icon={Zap} title="Action Items"
                  badge={brief.actionItems.filter((i) => !i.completed).length} domainKey="command"
                >
                  {brief.actionItems
                    .sort((a, b) => {
                      if (a.completed !== b.completed) return a.completed ? 1 : -1;
                      const p = { high: 0, medium: 1, low: 2 };
                      return (p[a.priority] ?? 2) - (p[b.priority] ?? 2);
                    })
                    .map((item) => (
                      <ActionItemRow key={item.id} item={item}
                        onToggle={() => toggleItem({ date: brief.date, itemId: item.id })}
                      />
                    ))}
                </Section>
              )}

              {/* Domain Filter for Cron Deliveries */}
              {deliveries.length > 0 && (
                <motion.div variants={fadeUp}>
                  <div className="flex items-center gap-3 mb-3 flex-wrap">
                    <h2 className="text-lg font-semibold text-white/80"
                      style={{ fontFamily: "'Instrument Serif', serif" }}
                    >
                      Cron Intelligence
                    </h2>
                    <div className="flex items-center gap-1 flex-wrap">
                      <button onClick={() => setDomainFilter(null)}
                        className={`px-2.5 py-1 rounded-lg text-[10px] uppercase tracking-wider font-semibold transition-all ${
                          !domainFilter ? "bg-white/[0.08] text-white/70" : "text-white/30 hover:text-white/50"
                        }`}
                      >All ({deliveries.length})</button>
                      {Object.keys(DOMAIN_CFG).map((d) => {
                        const count = deliveries.filter((del) => del.domain === d).length;
                        if (count === 0) return null;
                        const cfg = DOMAIN_CFG[d];
                        return (
                          <button key={d}
                            onClick={() => setDomainFilter(domainFilter === d ? null : d)}
                            className={`px-2.5 py-1 rounded-lg text-[10px] uppercase tracking-wider font-semibold transition-all ${
                              domainFilter === d ? `${cfg.bg} ${cfg.color}` : "text-white/30 hover:text-white/50"
                            }`}
                          >{cfg.label} ({count})</button>
                        );
                      })}
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Cron Deliveries by Domain */}
              {Object.entries(grouped).map(([domain, items]) => {
                const cfg = DOMAIN_CFG[domain];
                return (
                  <Section key={domain} icon={cfg.icon} title={cfg.label}
                    badge={items.length} domainKey={domain}
                    defaultOpen={domain === "teaching" || domain === "command"}
                  >
                    {items.map((d, i) => {
                      const gi = deliveries.indexOf(d);
                      return (
                        <DeliveryCard key={i} delivery={d} index={gi} date={brief.date}
                          onToggleStar={() => toggleStar({ date: brief.date, deliveryIndex: gi })}
                        />
                      );
                    })}
                  </Section>
                );
              })}

              {/* Brain Dump */}
              {brief.brainDump && brief.brainDump.newThoughts > 0 && (
                <Section icon={Brain} title="Brain Dump"
                  badge={`${brief.brainDump.newThoughts} thoughts`}
                  domainKey="growth" defaultOpen={false}
                >
                  {brief.brainDump.themes.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mb-3">
                      {brief.brainDump.themes.map((t) => (
                        <span key={t} className="text-[10px] uppercase tracking-wider font-semibold px-2 py-1 rounded-lg bg-white/[0.04] text-white/40 border border-white/[0.06]">
                          {t}
                        </span>
                      ))}
                    </div>
                  )}
                  {brief.brainDump.gems.map((g, i) => (
                    <div key={i} className="rounded-xl border border-purple-500/20 bg-purple-500/5 p-3 mb-2 last:mb-0">
                      <div className="flex items-start gap-2">
                        <Lightbulb className="w-4 h-4 text-amber-400 mt-0.5 shrink-0" />
                        <div>
                          <div className="text-sm text-white/80 leading-relaxed">{g.text}</div>
                          <div className="text-[10px] uppercase tracking-wider text-white/25 font-medium mt-1">{g.domain}</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </Section>
              )}

              {/* Footer */}
              <motion.div variants={fadeUp} className="text-center pt-4 pb-8">
                <p className="text-[11px] text-white/20">
                  Generated {brief.generatedAt ? format(new Date(brief.generatedAt), "h:mm a") : "—"}{" "}
                  · {brief.status === "read" ? "Read ✓" : "New"}{" "}
                  · ← → to navigate days · ⌘K to search
                </p>
              </motion.div>
            </motion.div>
          )}
        </div>
      </div>
    </Layout>
  );
}