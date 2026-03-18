import { useState, useRef, useCallback } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import Layout from "../components/Layout";
import { motion, AnimatePresence } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import {
  Bot,
  Clock,
  Users,
  Calendar,
  CheckSquare,
  Zap,
  Brain,
  Activity,
  AlertCircle,
  CheckCircle2,
  PlayCircle,
  XCircle,
  ArrowRight,
  MessageSquare,
  Timer,
  BookOpen,
  RefreshCw,
  Plus,
  Lightbulb,
  Search,
  Inbox,
  X,
} from "lucide-react";
import { formatDistanceToNow, format } from "date-fns";

// ─── Simple Toast ─────────────────────────────────────────────────────────────

type ToastItem = { id: number; message: string; type: "success" | "error" | "info" };

function ToastContainer({ toasts, onDismiss }: { toasts: ToastItem[]; onDismiss: (id: number) => void }) {
  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 pointer-events-none">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 40 }}
            transition={{ duration: 0.25 }}
            className={`pointer-events-auto flex items-center gap-2 px-4 py-3 rounded-xl border shadow-xl text-sm font-medium ${
              t.type === "success" ? "bg-zinc-900 border-green-500/30 text-green-400" :
              t.type === "error" ? "bg-zinc-900 border-red-500/30 text-red-400" :
              "bg-zinc-900 border-blue-500/30 text-blue-400"
            }`}
          >
            {t.type === "success" ? <CheckCircle2 className="w-4 h-4 shrink-0" /> :
             t.type === "error" ? <XCircle className="w-4 h-4 shrink-0" /> :
             <AlertCircle className="w-4 h-4 shrink-0" />}
            {t.message}
            <button onClick={() => onDismiss(t.id)} className="ml-2 opacity-60 hover:opacity-100">
              <X className="w-3 h-3" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

function useToast() {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const counter = useRef(0);

  const addToast = useCallback((message: string, type: ToastItem["type"] = "info") => {
    const id = ++counter.current;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3000);
  }, []);

  const dismiss = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return { toasts, toast: addToast, dismiss };
}

// ─── Helpers ───────────────────────────────────────────────────────────────────

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 5) return "Good night";
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function formatDate(): string {
  return format(new Date(), "EEEE, MMMM d, yyyy");
}

function relativeTime(ts: number): string {
  return formatDistanceToNow(new Date(ts), { addSuffix: true });
}

// ─── Activity icon by type ──────────────────────────────────────────────────────

function ActivityIcon({ type }: { type: string }) {
  const base = "w-4 h-4 shrink-0";
  switch (type) {
    case "agent_started":
    case "agent_completed":
      return <Bot className={`${base} text-purple-400`} />;
    case "agent_error":
      return <XCircle className={`${base} text-red-400`} />;
    case "agent_message":
      return <MessageSquare className={`${base} text-blue-400`} />;
    case "task_created":
    case "task_updated":
      return <CheckSquare className={`${base} text-orange-400`} />;
    case "task_completed":
      return <CheckCircle2 className={`${base} text-green-400`} />;
    case "cron_started":
      return <PlayCircle className={`${base} text-cyan-400`} />;
    case "cron_completed":
      return <CheckCircle2 className={`${base} text-green-400`} />;
    case "cron_failed":
      return <AlertCircle className={`${base} text-red-400`} />;
    case "session_prep":
      return <BookOpen className={`${base} text-blue-400`} />;
    case "memory_update":
      return <Brain className={`${base} text-purple-400`} />;
    default:
      return <Activity className={`${base} text-white/30`} />;
  }
}

// ─── Session status badge ────────────────────────────────────────────────────

function SessionBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    scheduled: "bg-blue-500/10 text-blue-400 border-blue-500/20",
    prep_needed: "bg-orange-500/10 text-orange-400 border-orange-500/20",
    prep_ready: "bg-green-500/10 text-green-400 border-green-500/20",
    in_progress: "bg-purple-500/10 text-purple-400 border-purple-500/20 animate-pulse",
    completed: "bg-white/[0.06] text-white/40 border-white/[0.08]",
    cancelled: "bg-red-500/10 text-red-400 border-red-500/20",
  };
  const labels: Record<string, string> = {
    scheduled: "Scheduled",
    prep_needed: "Prep Needed",
    prep_ready: "Ready",
    in_progress: "In Progress",
    completed: "Done",
    cancelled: "Cancelled",
  };
  return (
    <span className={`px-2 py-0.5 rounded-full text-[11px] font-medium border ${styles[status] ?? "bg-white/[0.05] text-white/40 border-white/[0.06]"}`}>
      {labels[status] ?? status}
    </span>
  );
}

// ─── Skeleton ────────────────────────────────────────────────────────────────

function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`bg-white/[0.04] rounded animate-pulse ${className}`} />;
}

// ─── Stagger container ────────────────────────────────────────────────────────

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.07 } },
};

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] } },
};

// ─── Alert Card ───────────────────────────────────────────────────────────────

function AlertCard({
  variant,
  title,
  description,
  icon: Icon,
  action,
}: {
  variant: "error" | "warning" | "info";
  title: string;
  description?: string;
  icon: React.ComponentType<{ className?: string }>;
  action?: { label: string; to: string };
}) {
  const styles = {
    error: "border-red-500/30 bg-red-500/[0.06] hover:bg-red-500/[0.09]",
    warning: "border-yellow-500/30 bg-yellow-500/[0.06] hover:bg-yellow-500/[0.09]",
    info: "border-blue-500/30 bg-blue-500/[0.06] hover:bg-blue-500/[0.09]",
  };
  const iconStyles = {
    error: "text-red-400",
    warning: "text-yellow-400",
    info: "text-blue-400",
  };
  const dotStyles = {
    error: "bg-red-500",
    warning: "bg-yellow-500",
    info: "bg-blue-500",
  };

  return (
    <div className={`flex items-start gap-3 px-4 py-3 rounded-xl border transition-colors ${styles[variant]}`}>
      <div className={`mt-0.5 shrink-0 ${iconStyles[variant]}`}>
        <Icon className="w-4 h-4" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-0.5">
          <div className={`w-1.5 h-1.5 rounded-full ${dotStyles[variant]} animate-pulse`} />
          <p className="text-sm font-semibold text-white/90">{title}</p>
        </div>
        {description && <p className="text-xs text-white/50 truncate">{description}</p>}
      </div>
      {action && (
        <Link to={action.to} className="shrink-0 text-xs text-white/40 hover:text-white/70 transition-colors flex items-center gap-1 mt-0.5">
          {action.label} <ArrowRight className="w-3 h-3" />
        </Link>
      )}
    </div>
  );
}

// ─── New Task Form ────────────────────────────────────────────────────────────

function NewTaskForm({ onClose, onToast }: { onClose: () => void; onToast: (msg: string, type: ToastItem["type"]) => void }) {
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState<"low" | "medium" | "high" | "urgent">("medium");
  const [submitting, setSubmitting] = useState(false);
  const createTask = useMutation(api.tasks.create);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSubmitting(true);
    try {
      await createTask({ title: title.trim(), priority });
      onToast("Task created!", "success");
      onClose();
    } catch (err) {
      onToast("Failed to create task", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <motion.form
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.2 }}
      onSubmit={handleSubmit}
      className="bg-zinc-900/80 border border-white/[0.1] backdrop-blur rounded-2xl p-4 space-y-3 shadow-xl"
    >
      <div className="flex items-center justify-between mb-1">
        <span className="text-xs font-semibold text-white/60 uppercase tracking-wider">New Task</span>
        <button type="button" onClick={onClose} className="text-white/30 hover:text-white/60 transition-colors">
          <X className="w-4 h-4" />
        </button>
      </div>
      <input
        autoFocus
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Task title..."
        className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl px-3 py-2 text-sm text-white/90 placeholder-white/25 focus:outline-none focus:border-blue-500/50 transition-all"
      />
      <div className="flex items-center gap-2">
        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value as typeof priority)}
          className="flex-1 bg-white/[0.04] border border-white/[0.08] rounded-xl px-3 py-2 text-sm text-white/70 focus:outline-none focus:border-blue-500/50 transition-all"
        >
          <option value="low">Low priority</option>
          <option value="medium">Medium priority</option>
          <option value="high">High priority</option>
          <option value="urgent">Urgent</option>
        </select>
        <button
          type="submit"
          disabled={!title.trim() || submitting}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-medium rounded-xl transition-colors"
        >
          {submitting ? "Adding..." : "Add"}
        </button>
      </div>
    </motion.form>
  );
}

// ─── New Thought Form ─────────────────────────────────────────────────────────

function NewThoughtForm({ onClose, onToast }: { onClose: () => void; onToast: (msg: string, type: ToastItem["type"]) => void }) {
  const [text, setText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const createThought = useMutation(api.braindump.create);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    setSubmitting(true);
    try {
      await createThought({
        rawText: text.trim(),
        domains: [],
        tags: [],
      });
      onToast("Thought captured!", "success");
      onClose();
    } catch (err) {
      onToast("Failed to save thought", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <motion.form
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.2 }}
      onSubmit={handleSubmit}
      className="bg-zinc-900/80 border border-white/[0.1] backdrop-blur rounded-2xl p-4 space-y-3 shadow-xl"
    >
      <div className="flex items-center justify-between mb-1">
        <span className="text-xs font-semibold text-white/60 uppercase tracking-wider">New Thought</span>
        <button type="button" onClick={onClose} className="text-white/30 hover:text-white/60 transition-colors">
          <X className="w-4 h-4" />
        </button>
      </div>
      <textarea
        autoFocus
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="What's on your mind..."
        rows={3}
        className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl px-3 py-2 text-sm text-white/90 placeholder-white/25 resize-none focus:outline-none focus:border-purple-500/50 transition-all"
      />
      <div className="flex justify-end gap-2">
        <button type="button" onClick={onClose} className="px-3 py-2 text-sm text-white/40 hover:text-white/60 transition-colors">Cancel</button>
        <button
          type="submit"
          disabled={!text.trim() || submitting}
          className="px-4 py-2 bg-purple-600 hover:bg-purple-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-medium rounded-xl transition-colors"
        >
          {submitting ? "Saving..." : "Capture"}
        </button>
      </div>
    </motion.form>
  );
}

// ─── Quick Action Button ──────────────────────────────────────────────────────

function QuickAction({
  icon: Icon,
  label,
  color,
  onClick,
  badge,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  color: string;
  onClick: () => void;
  badge?: string | number;
}) {
  return (
    <button
      onClick={onClick}
      className="group relative flex flex-col items-center gap-2 bg-white/[0.03] border border-white/[0.06] hover:border-white/[0.12] hover:bg-white/[0.06] backdrop-blur rounded-2xl px-4 py-4 transition-all duration-200"
    >
      {badge !== undefined && (
        <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1.5 flex items-center justify-center bg-red-500 text-white text-[10px] font-bold rounded-full">
          {badge}
        </span>
      )}
      <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${color}`}>
        <Icon className="w-4 h-4" />
      </div>
      <span className="text-xs font-medium text-white/60 group-hover:text-white/80 transition-colors whitespace-nowrap">{label}</span>
    </button>
  );
}

// ─── Stats Card ───────────────────────────────────────────────────────────────

function StatCard({
  label,
  value,
  icon: Icon,
  color,
  loading,
  to,
  alert,
}: {
  label: string;
  value: string | number;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  loading: boolean;
  to: string;
  alert?: boolean;
}) {
  return (
    <Link to={to}>
      <motion.div
        variants={fadeUp}
        className={`relative bg-white/[0.03] border backdrop-blur rounded-2xl p-5 hover:bg-white/[0.05] transition-all cursor-pointer group ${
          alert ? "border-red-500/30 hover:border-red-500/50" : "border-white/[0.06] hover:border-white/[0.12]"
        }`}
      >
        {alert && (
          <div className="absolute top-3 right-3 w-2 h-2 rounded-full bg-red-500 animate-pulse" />
        )}
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs text-white/40 uppercase tracking-wider">{label}</span>
          <Icon className={`w-4 h-4 ${color}`} />
        </div>
        {loading ? (
          <Skeleton className="h-8 w-12" />
        ) : (
          <p className="text-3xl font-bold text-white font-mono">{value}</p>
        )}
        <div className="mt-2 flex items-center gap-1 text-[10px] text-white/20 group-hover:text-white/40 transition-colors">
          View <ArrowRight className="w-2.5 h-2.5" />
        </div>
      </motion.div>
    </Link>
  );
}

// ─── Main Component ────────────────────────────────────────────────────────────

export default function Home() {
  const navigate = useNavigate();
  const [activeForm, setActiveForm] = useState<"task" | "thought" | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);
  const { toasts, toast, dismiss } = useToast();

  // Queries
  const sessions = useQuery(api.tutoringSessions.listToday);
  const agents = useQuery(api.agents.list);
  const activities = useQuery(api.activities.list, { limit: 15 });
  const studentStats = useQuery(api.students.stats);
  const agentStats = useQuery(api.agents.stats);
  const cronStats = useQuery(api.cronJobs.stats);
  const tasks = useQuery(api.tasks.list);
  const cronJobs = useQuery(api.cronJobs.list);
  const brainDumpInbox = useQuery(api.braindump.getInbox);

  // Derived data
  const pendingTasks = (tasks ?? []).filter(
    (t) => t.status === "inbox" || t.status === "assigned" || t.status === "running"
  ).length;

  const overdueTasks = (tasks ?? []).filter(
    (t) => t.dueAt && t.dueAt < Date.now() && t.status !== "done"
  );

  const failingCrons = (cronJobs ?? []).filter(
    (j) => j.lastStatus === "failed"
  );

  const inboxCount = (brainDumpInbox ?? []).length;

  const hasAlerts = failingCrons.length > 0 || overdueTasks.length > 0 || inboxCount > 0;

  const handleSearchOpen = () => {
    setSearchOpen(true);
    setTimeout(() => searchRef.current?.focus(), 50);
  };

  const handleSyncNow = () => {
    toast("Sync triggered! Check the gateway logs.", "info");
  };

  const totalAlerts = failingCrons.length + overdueTasks.length;

  return (
    <Layout>
      <ToastContainer toasts={toasts} onDismiss={dismiss} />
      <div className="px-4 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-8 max-w-7xl space-y-6 sm:space-y-8">

        {/* ── Hero Greeting ── */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="flex items-start justify-between">
            <div>
              <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-white tracking-tight">
                {getGreeting()}, Daniel
              </h1>
              <p className="text-white/40 text-sm mt-1">{formatDate()}</p>
            </div>
            {hasAlerts && (
              <div className="flex items-center gap-2 px-3 py-1.5 bg-red-500/10 border border-red-500/25 rounded-xl">
                <AlertCircle className="w-3.5 h-3.5 text-red-400" />
                <span className="text-xs font-semibold text-red-400">{totalAlerts} alert{totalAlerts !== 1 ? "s" : ""}</span>
              </div>
            )}
          </div>

          {/* Stats Row */}
          <motion.div
            variants={stagger}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-5"
          >
            <StatCard
              label="Students"
              value={studentStats?.total ?? "—"}
              icon={Users}
              color="text-blue-400"
              loading={studentStats === undefined}
              to="/students"
            />
            <StatCard
              label="Active Agents"
              value={agentStats?.active ?? "—"}
              icon={Bot}
              color="text-purple-400"
              loading={agentStats === undefined}
              to="/agents"
            />
            <StatCard
              label="Tasks Pending"
              value={tasks === undefined ? "—" : pendingTasks}
              icon={CheckSquare}
              color="text-orange-400"
              loading={tasks === undefined}
              to="/tasks"
              alert={overdueTasks.length > 0}
            />
            <StatCard
              label="Cron Jobs"
              value={cronStats ? `${cronStats.enabled}/${cronStats.total}` : "—"}
              icon={Clock}
              color="text-cyan-400"
              loading={cronStats === undefined}
              to="/cron"
              alert={failingCrons.length > 0}
            />
          </motion.div>
        </motion.div>

        {/* ── Alerts Section ── */}
        <AnimatePresence>
          {hasAlerts && (
            <motion.section
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="bg-white/[0.02] border border-white/[0.06] backdrop-blur rounded-2xl overflow-hidden"
            >
              <div className="flex items-center gap-2 px-5 py-3.5 border-b border-white/[0.06]">
                <AlertCircle className="w-4 h-4 text-red-400" />
                <h2 className="text-sm font-semibold text-white">Alerts</h2>
                <span className="ml-auto px-2 py-0.5 bg-red-500/20 text-red-400 text-xs font-bold rounded-full">{totalAlerts}</span>
              </div>
              <div className="p-4 space-y-2">
                {/* Failing crons */}
                {failingCrons.map((job) => (
                  <AlertCard
                    key={job._id}
                    variant="error"
                    title={`Cron failing: ${job.name}`}
                    description={`Job ID: ${job.jobId} · Last run ${job.lastRunAt ? relativeTime(job.lastRunAt) : "never"}`}
                    icon={XCircle}
                    action={{ label: "View", to: "/cron" }}
                  />
                ))}
                {/* Overdue tasks */}
                {overdueTasks.slice(0, 3).map((task) => (
                  <AlertCard
                    key={task._id}
                    variant="warning"
                    title={`Overdue: ${task.title}`}
                    description={task.dueAt ? `Due ${relativeTime(task.dueAt)}` : undefined}
                    icon={AlertCircle}
                    action={{ label: "View", to: "/tasks" }}
                  />
                ))}
                {overdueTasks.length > 3 && (
                  <Link to="/tasks" className="block text-center text-xs text-white/40 hover:text-white/60 transition-colors py-1">
                    +{overdueTasks.length - 3} more overdue tasks
                  </Link>
                )}
                {/* BrainDump inbox */}
                {inboxCount > 0 && (
                  <AlertCard
                    variant="info"
                    title={`${inboxCount} thought${inboxCount !== 1 ? "s" : ""} in BrainDump inbox`}
                    description="Needs triage"
                    icon={Inbox}
                    action={{ label: "Triage", to: "/brain-dump" }}
                  />
                )}
              </div>
            </motion.section>
          )}
        </AnimatePresence>

        {/* ── Quick Actions Bar ── */}
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
          className="bg-white/[0.02] border border-white/[0.06] backdrop-blur rounded-2xl overflow-hidden"
        >
          <div className="flex items-center gap-2 px-5 py-3.5 border-b border-white/[0.06]">
            <Zap className="w-4 h-4 text-yellow-400" />
            <h2 className="text-sm font-semibold text-white">Quick Actions</h2>
          </div>

          <div className="p-4 space-y-3">
            <div className="flex items-center gap-3 flex-wrap">
              <QuickAction
                icon={RefreshCw}
                label="Sync Now"
                color="bg-cyan-500/10 text-cyan-400"
                onClick={handleSyncNow}
              />
              <QuickAction
                icon={Plus}
                label="New Task"
                color="bg-orange-500/10 text-orange-400"
                onClick={() => setActiveForm(activeForm === "task" ? null : "task")}
              />
              <QuickAction
                icon={Lightbulb}
                label="New Thought"
                color="bg-purple-500/10 text-purple-400"
                onClick={() => setActiveForm(activeForm === "thought" ? null : "thought")}
                badge={inboxCount > 0 ? inboxCount : undefined}
              />
              <QuickAction
                icon={Search}
                label="Search"
                color="bg-blue-500/10 text-blue-400"
                onClick={handleSearchOpen}
              />
              <QuickAction
                icon={BookOpen}
                label="Classroom"
                color="bg-green-500/10 text-green-400"
                onClick={() => navigate("/classroom")}
              />
            </div>

            {/* Inline forms */}
            <AnimatePresence>
              {activeForm === "task" && <NewTaskForm onClose={() => setActiveForm(null)} onToast={toast} />}
              {activeForm === "thought" && <NewThoughtForm onClose={() => setActiveForm(null)} onToast={toast} />}
              {searchOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  className="relative"
                >
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30 pointer-events-none" />
                  <input
                    ref={searchRef}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search across students, tasks, thoughts..."
                    className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl pl-9 pr-10 py-2.5 text-sm text-white/90 placeholder-white/25 focus:outline-none focus:border-blue-500/50 transition-all"
                    onKeyDown={(e) => {
                      if (e.key === "Escape") {
                        setSearchOpen(false);
                        setSearchQuery("");
                      }
                    }}
                  />
                  <button
                    onClick={() => { setSearchOpen(false); setSearchQuery(""); }}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.section>

        {/* ── Main Grid: Sessions + Activity ── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* ── Today's Sessions ── */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-2 bg-white/[0.03] border border-white/[0.06] backdrop-blur rounded-2xl overflow-hidden"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.06]">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-cyan-400" />
                <h2 className="text-sm font-semibold text-white">Today's Sessions</h2>
              </div>
              <Link to="/sessions" className="text-xs text-white/30 hover:text-white/60 transition-colors flex items-center gap-1">
                View all <ArrowRight className="w-3 h-3" />
              </Link>
            </div>

            <div className="p-6">
              {sessions === undefined ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="flex items-center gap-4">
                      <Skeleton className="w-10 h-10 rounded-xl" />
                      <div className="flex-1 space-y-2">
                        <Skeleton className="h-3 w-32" />
                        <Skeleton className="h-2 w-24" />
                      </div>
                      <Skeleton className="h-5 w-16 rounded-full" />
                    </div>
                  ))}
                </div>
              ) : sessions.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-10 text-center">
                  <Calendar className="w-9 h-9 text-white/20 mb-3" />
                  <p className="text-white/40 text-sm font-medium mb-1">No sessions synced</p>
                  <p className="text-white/25 text-xs">Run sync to populate today's schedule</p>
                  <button
                    onClick={handleSyncNow}
                    className="mt-4 flex items-center gap-1.5 px-3 py-1.5 bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.06] text-xs text-white/50 rounded-lg transition-colors"
                  >
                    <RefreshCw className="w-3 h-3" /> Sync Now
                  </button>
                </div>
              ) : (
                <motion.div
                  variants={stagger}
                  initial="hidden"
                  animate="visible"
                  className="space-y-3"
                >
                  {sessions.map((session) => (
                    <motion.div
                      key={session._id}
                      variants={fadeUp}
                      className="flex items-center gap-4 p-3 rounded-xl bg-white/[0.02] hover:bg-white/[0.04] transition-colors border border-white/[0.04]"
                    >
                      <div className="w-10 h-10 rounded-xl bg-cyan-500/10 flex items-center justify-center shrink-0">
                        <BookOpen className="w-4 h-4 text-cyan-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-white/90 truncate">{session.studentName}</p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-xs text-white/40">{session.subject}</span>
                          <span className="text-white/20">·</span>
                          <span className="text-xs text-white/40 flex items-center gap-1">
                            <Timer className="w-3 h-3" />
                            {format(new Date(session.scheduledAt), "h:mm a")}
                          </span>
                          <span className="text-white/20">·</span>
                          <span className="text-xs text-white/40">{session.duration}min</span>
                        </div>
                      </div>
                      <SessionBadge status={session.status} />
                    </motion.div>
                  ))}
                </motion.div>
              )}
            </div>
          </motion.div>

          {/* ── System Status Panel ── */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-4"
          >
            {/* Cron Status */}
            <div className="bg-white/[0.03] border border-white/[0.06] backdrop-blur rounded-2xl overflow-hidden">
              <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.06]">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-cyan-400" />
                  <h2 className="text-sm font-semibold text-white">Cron Status</h2>
                </div>
                <Link to="/cron" className="text-xs text-white/30 hover:text-white/60 transition-colors flex items-center gap-1">
                  View <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
              <div className="p-4 space-y-3">
                {cronStats === undefined ? (
                  <div className="space-y-2">
                    {[1, 2, 3].map((i) => <Skeleton key={i} className="h-5 w-full" />)}
                  </div>
                ) : (
                  <>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-white/40">Enabled</span>
                      <span className="text-xs font-mono text-white/70">{cronStats.enabled} / {cronStats.total}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-white/40">Today's runs</span>
                      <span className="text-xs font-mono text-white/70">{cronStats.runsToday}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-white/40">Success / Failed</span>
                      <span className="text-xs font-mono">
                        <span className="text-green-400">{cronStats.successToday}</span>
                        <span className="text-white/30"> · </span>
                        <span className={cronStats.failedToday > 0 ? "text-red-400" : "text-white/30"}>
                          {cronStats.failedToday}
                        </span>
                      </span>
                    </div>
                    {failingCrons.length > 0 && (
                      <div className="mt-1 pt-2 border-t border-white/[0.04]">
                        {failingCrons.slice(0, 2).map((job) => (
                          <div key={job._id} className="flex items-center gap-2 py-1">
                            <div className="w-1.5 h-1.5 rounded-full bg-red-500 shrink-0 animate-pulse" />
                            <span className="text-xs text-red-400 truncate">{job.name}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>

            {/* BrainDump status */}
            <div className="bg-white/[0.03] border border-white/[0.06] backdrop-blur rounded-2xl overflow-hidden">
              <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.06]">
                <div className="flex items-center gap-2">
                  <Brain className="w-4 h-4 text-purple-400" />
                  <h2 className="text-sm font-semibold text-white">BrainDump</h2>
                </div>
                <Link to="/brain-dump" className="text-xs text-white/30 hover:text-white/60 transition-colors flex items-center gap-1">
                  View <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
              <div className="p-4">
                {brainDumpInbox === undefined ? (
                  <Skeleton className="h-8 w-16" />
                ) : (
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-white/40">Inbox</span>
                    <span className={`text-2xl font-bold font-mono ${inboxCount > 0 ? "text-purple-400" : "text-white/40"}`}>
                      {inboxCount}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </div>

        {/* ── Activity Feed ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="bg-white/[0.03] border border-white/[0.06] backdrop-blur rounded-2xl overflow-hidden"
        >
          <div className="flex items-center gap-2 px-6 py-4 border-b border-white/[0.06]">
            <Activity className="w-4 h-4 text-orange-400" />
            <h2 className="text-sm font-semibold text-white">Recent Activity</h2>
          </div>

          <div className="p-6">
            {activities === undefined ? (
              <div className="space-y-4">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className="flex items-start gap-3">
                    <Skeleton className="w-6 h-6 rounded-full shrink-0" />
                    <div className="flex-1 space-y-1.5">
                      <Skeleton className="h-3 w-48" />
                      <Skeleton className="h-2 w-24" />
                    </div>
                  </div>
                ))}
              </div>
            ) : activities.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <Activity className="w-10 h-10 text-white/20 mb-3" />
                <p className="text-white/40 text-sm">No recent activity</p>
              </div>
            ) : (
              <motion.div
                variants={stagger}
                initial="hidden"
                animate="visible"
                className="space-y-0"
              >
                {activities.map((activity, index) => (
                  <motion.div
                    key={activity._id}
                    variants={fadeUp}
                    className="flex items-start gap-3 py-3 relative"
                  >
                    {/* Timeline line */}
                    {index < activities.length - 1 && (
                      <div className="absolute left-[11px] top-10 bottom-0 w-px bg-white/[0.04]" />
                    )}
                    <div className="w-6 h-6 rounded-full bg-white/[0.04] border border-white/[0.06] flex items-center justify-center shrink-0 mt-0.5 z-10">
                      <ActivityIcon type={activity.type} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-white/70 leading-snug">{activity.title}</p>
                      {activity.description && (
                        <p className="text-xs text-white/35 mt-0.5 truncate">{activity.description}</p>
                      )}
                    </div>
                    <span className="text-[11px] text-white/25 shrink-0 pt-0.5">
                      {relativeTime(activity.createdAt)}
                    </span>
                  </motion.div>
                ))}
              </motion.div>
            )}
          </div>
        </motion.div>

      </div>
    </Layout>
  );
}
