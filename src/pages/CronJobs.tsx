import { useState, useCallback } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import Layout from "../components/Layout";
import { motion, AnimatePresence } from "framer-motion";
import {
  Clock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ChevronRight,
  ChevronDown,
  Power,
  Activity,
  Zap,
  SkipForward,
  Loader2,
  ArrowLeft,
  FolderOpen,
  Calendar,
  Timer,
  Repeat,
  Plus,
  Pencil,
  Trash2,
  Copy,
  Play,
  X,
  Save,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import { formatDistanceToNow, format } from "date-fns";
import { Id } from "../../convex/_generated/dataModel";
import { FileTree } from "../components/FileTree";
import { FilePreview } from "../components/FilePreview";
import { isLocal, fetchLocal } from "../lib/local-api";

// ─── Types ─────────────────────────────────────────────────────────────────────

type CronView =
  | { type: "dashboard" }
  | { type: "job"; jobId: string };

// Form shape for create/edit modal
interface CronJobForm {
  name: string;
  description: string;
  scheduleMode: "interval" | "cron" | "oneshot";
  intervalValue: string;
  intervalUnit: "minutes" | "hours" | "days";
  cronExpression: string;
  oneshotDatetime: string;
  timezone: string;
  sessionTarget: "main" | "isolated";
  model: string;
  payloadMessage: string;
  deliver: boolean;
  discordChannel: string;
  enabled: boolean;
}

const EMPTY_FORM: CronJobForm = {
  name: "",
  description: "",
  scheduleMode: "interval",
  intervalValue: "2",
  intervalUnit: "hours",
  cronExpression: "0 9 * * *",
  oneshotDatetime: "",
  timezone: "America/Toronto",
  sessionTarget: "main",
  model: "claude-opus-4-6",
  payloadMessage: "",
  deliver: false,
  discordChannel: "",
  enabled: true,
};

const TIMEZONES = [
  "America/Toronto",
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Los_Angeles",
  "America/Vancouver",
  "Europe/London",
  "Europe/Paris",
  "Europe/Berlin",
  "Asia/Tokyo",
  "Asia/Shanghai",
  "UTC",
];

const MODELS = [
  "claude-opus-4-6",
  "claude-sonnet-4-5",
  "claude-haiku-4-5",
  "gemini-2.5-flash-preview",
  "gemini-2.5-pro-preview",
  "gpt-4.1",
];

// Convert form → schedule string
function formToSchedule(form: CronJobForm): string {
  if (form.scheduleMode === "interval") {
    return `Every ${form.intervalValue} ${form.intervalUnit}`;
  } else if (form.scheduleMode === "cron") {
    return form.cronExpression;
  } else {
    return form.oneshotDatetime;
  }
}

// Convert schedule string → form fields (best-effort parse)
function scheduleToFormFields(schedule: string): Partial<CronJobForm> {
  if (!schedule) return {};

  // "Every X unit" pattern
  const everyMatch = schedule.match(/^every\s+(\d+)\s+(minute|minutes|hour|hours|day|days)/i);
  if (everyMatch) {
    const val = everyMatch[1];
    const unit = everyMatch[2].toLowerCase().replace(/s$/, "");
    const unitMap: Record<string, "minutes" | "hours" | "days"> = {
      minute: "minutes",
      hour: "hours",
      day: "days",
    };
    return {
      scheduleMode: "interval",
      intervalValue: val,
      intervalUnit: unitMap[unit] ?? "hours",
    };
  }

  // Date/time pattern for one-shot
  if (/^\d{4}-\d{2}-\d{2}/.test(schedule)) {
    return { scheduleMode: "oneshot", oneshotDatetime: schedule };
  }

  // Default: cron expression
  return { scheduleMode: "cron", cronExpression: schedule };
}

// ─── Cron Output Paths ─────────────────────────────────────────────────────────

const CRON_OUTPUT_PATHS: Record<string, { path: string; description: string }[]> = {
  "Daily Transcript Monitor": [
    { path: "tutoring-evaluator/evaluations", description: "Session evaluations by date" },
  ],
  "Daily Session Evaluator": [
    { path: "tutoring-evaluator/evaluations", description: "Evaluation scorecards" },
    { path: "tutoring-evaluator/scorecards", description: "Tutor scorecards" },
  ],
  "Brain Dump Evening Digest": [
    { path: "brain-dump/processed", description: "Processed thoughts" },
    { path: "brain-dump/triage", description: "Triage state" },
  ],
  "Brain Dump Daily Extraction": [
    { path: "brain-dump/raw", description: "Raw extractions" },
    { path: "brain-dump/processed", description: "Processed outputs" },
  ],
  "AI Use Case Daily Scan": [
    { path: "content-engine/scans", description: "Content research scans" },
    { path: "content-engine/ideas", description: "Idea bank" },
  ],
  "Nightly Content Research": [
    { path: "content-engine/scans", description: "French content research" },
  ],
  "Nightly AI Educator Research": [
    { path: "content-engine/scans", description: "AI educator research" },
  ],
  "Daily Data Moat Intelligence": [
    { path: "investing/insights", description: "Daily investment insights" },
    { path: "investing/candidates", description: "Company profiles" },
  ],
  "Data Moat Quick Scan": [
    { path: "investing/insights", description: "Quick scan results" },
  ],
  "Teaching Growth Daily": [
    { path: "teaching-growth/series", description: "Active teaching series" },
    { path: "teaching-growth/exports", description: "Exported content" },
  ],
  "Teaching Growth Weekly Digest": [
    { path: "teaching-growth/series", description: "Weekly digest" },
  ],
  "Flow Intelligence Scan": [
    { path: "flow-project/intelligence", description: "Intelligence scans" },
  ],
  "Daily Business Briefing": [
    { path: "business-ops", description: "Business ops files" },
  ],
  "Classroom Lesson Generator": [
    { path: "projects/mission-control/scripts", description: "Generated lesson scripts" },
  ],
  "Daily Public Speaking Exercise": [],
  "Classroom Daily Briefing": [],
  "Mission Control Sync": [],
  "Discord Activity Sync": [],
  "Mission Control Capabilities Reminder": [],
};

// ─── Schedule Grouping ─────────────────────────────────────────────────────────

type ScheduleGroup = "Every Few Hours" | "Daily" | "Every Few Days" | "Weekly" | "One-time" | "Other";

function classifySchedule(schedule: string): ScheduleGroup {
  if (!schedule) return "Other";
  const s = schedule.trim();

  if (/^\d{4}-\d{2}-\d{2}/.test(s)) return "One-time";

  if (/\*\/[1-9]/.test(s) && s.split(" ").length === 5) {
    const parts = s.split(" ");
    const hourField = parts[1];
    if (/^\*\/[1-6]$/.test(hourField)) return "Every Few Hours";
    if (/^\*\/[2-4]$/.test(parts[2])) return "Every Few Days";
  }

  const everyHoursMatch = s.match(/every\s+(\d+)\s+hour/i);
  if (everyHoursMatch) {
    const hrs = parseInt(everyHoursMatch[1]);
    if (hrs <= 8) return "Every Few Hours";
  }

  if (/every\s+\d+\s+day/i.test(s)) return "Every Few Days";
  if (/every\s+(monday|tuesday|wednesday|thursday|friday|saturday|sunday)/i.test(s)) return "Weekly";
  if (/\b(weekly|week)\b/i.test(s)) return "Weekly";

  if (s.split(" ").length === 5) {
    const parts = s.split(" ");
    const dow = parts[4];
    if (/^[0-7]$/.test(dow)) return "Weekly";
  }

  if (/\b(daily|every day|each day)\b/i.test(s)) return "Daily";
  if (/at\s+\d{1,2}:\d{2}/i.test(s)) return "Daily";

  if (s.split(" ").length === 5) {
    const parts = s.split(" ");
    if (parts[2] === "*" && parts[3] === "*" && parts[4] === "*") return "Daily";
  }

  return "Other";
}

const GROUP_ORDER: ScheduleGroup[] = ["Every Few Hours", "Daily", "Every Few Days", "Weekly", "One-time", "Other"];

const GROUP_ICONS: Record<ScheduleGroup, React.ReactNode> = {
  "Every Few Hours": <Repeat className="w-3.5 h-3.5" />,
  "Daily": <Calendar className="w-3.5 h-3.5" />,
  "Every Few Days": <Timer className="w-3.5 h-3.5" />,
  "Weekly": <Clock className="w-3.5 h-3.5" />,
  "One-time": <Zap className="w-3.5 h-3.5" />,
  "Other": <Clock className="w-3.5 h-3.5" />,
};

const GROUP_COLORS: Record<ScheduleGroup, string> = {
  "Every Few Hours": "text-blue",
  "Daily": "text-green",
  "Every Few Days": "text-orange",
  "Weekly": "text-purple-400",
  "One-time": "text-yellow-400",
  "Other": "text-muted",
};

// ─── Helpers ───────────────────────────────────────────────────────────────────

function relativeTime(ts: number): string {
  return formatDistanceToNow(new Date(ts), { addSuffix: true });
}

function formatDuration(ms: number): string {
  if (ms < 1000) return `${ms}ms`;
  if (ms < 60000) return `${(ms / 1000).toFixed(1)}s`;
  const mins = Math.floor(ms / 60000);
  const secs = Math.round((ms % 60000) / 1000);
  return secs > 0 ? `${mins}m ${secs}s` : `${mins}m`;
}

// Model display helpers
function shortModelName(model?: string | null): string {
  if (!model) return "";
  // Known patterns
  if (model.includes("opus")) return "Opus 4.5";
  if (model.includes("sonnet")) return "Sonnet 4.5";
  if (model.includes("haiku")) return "Haiku 4.5";
  if (model.includes("gemini-3-flash") || model.includes("gemini-3.0-flash")) return "Gemini Flash";
  if (model.includes("gemini-3-pro") || model.includes("gemini-3.0-pro")) return "Gemini Pro";
  if (model.includes("gpt-4")) return "GPT-4";
  // Fallback: last segment
  const parts = model.split("/");
  return parts[parts.length - 1].replace(/^claude-/, "").replace(/-preview$/, "");
}

function modelColor(model?: string | null): string {
  if (!model) return "bg-white/[0.04] text-muted/50 border-white/[0.06]";
  if (model.includes("opus")) return "bg-purple-500/10 text-purple-400 border-purple-500/20";
  if (model.includes("sonnet")) return "bg-blue/10 text-blue border-blue/20";
  if (model.includes("haiku")) return "bg-cyan-500/10 text-cyan-400 border-cyan-500/20";
  if (model.includes("gemini")) return "bg-yellow-500/10 text-yellow-400 border-yellow-500/20";
  if (model.includes("gpt")) return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
  return "bg-white/[0.04] text-muted/60 border-white/[0.06]";
}

function ModelBadge({ model }: { model?: string | null }) {
  const name = shortModelName(model);
  if (!name) return null;
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium border ${modelColor(model)}`}>
      {name}
    </span>
  );
}

function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`bg-white/[0.04] rounded animate-pulse ${className}`} />;
}

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.05 } },
};

const fadeUp = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.16, 1, 0.3, 1] } },
};

// ─── Toast ─────────────────────────────────────────────────────────────────────

interface ToastState {
  message: string;
  type: "success" | "error" | "info";
  id: number;
}

let toastCounter = 0;

function Toast({ toast, onDismiss }: { toast: ToastState; onDismiss: () => void }) {
  const colors = {
    success: "border-green/30 bg-green/10 text-green",
    error: "border-red/30 bg-red/10 text-red",
    info: "border-blue/30 bg-blue/10 text-blue",
  };
  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 10, scale: 0.96 }}
      transition={{ duration: 0.2 }}
      className={`flex items-center gap-3 px-4 py-3 rounded-xl border text-sm font-medium shadow-2xl backdrop-blur ${colors[toast.type]}`}
    >
      {toast.type === "success" && <CheckCircle2 className="w-4 h-4 shrink-0" />}
      {toast.type === "error" && <XCircle className="w-4 h-4 shrink-0" />}
      {toast.type === "info" && <AlertCircle className="w-4 h-4 shrink-0" />}
      {toast.message}
      <button onClick={onDismiss} className="ml-2 opacity-60 hover:opacity-100 transition-opacity">
        <X className="w-3.5 h-3.5" />
      </button>
    </motion.div>
  );
}

// ─── Run Status Badge ─────────────────────────────────────────────────────────

function RunStatusBadge({ status }: { status: string }) {
  const styles: Record<string, { cls: string; icon: React.ReactNode }> = {
    success: {
      cls: "bg-green/10 text-green border-green/20",
      icon: <CheckCircle2 className="w-3 h-3" />,
    },
    failed: {
      cls: "bg-red/10 text-red border-red/20",
      icon: <XCircle className="w-3 h-3" />,
    },
    running: {
      cls: "bg-blue/10 text-blue border-blue/20",
      icon: <Loader2 className="w-3 h-3 animate-spin" />,
    },
    skipped: {
      cls: "bg-muted/10 text-muted border-muted/20",
      icon: <SkipForward className="w-3 h-3" />,
    },
  };
  const s = styles[status] ?? styles.skipped;
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium border ${s.cls}`}>
      {s.icon}
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
}

function LastStatusDot({ status }: { status?: string | null }) {
  const colors: Record<string, string> = {
    success: "bg-green shadow-green/40",
    failed: "bg-red shadow-red/40",
    skipped: "bg-muted/60",
  };
  return (
    <div
      className={`w-2 h-2 rounded-full shadow-lg shrink-0 ${colors[status ?? ""] ?? "bg-muted/20"}`}
      title={status ?? "never run"}
    />
  );
}

// ─── Health Summary Bar ───────────────────────────────────────────────────────

function HealthSummaryBar({ jobs, stats }: { jobs: any[]; stats: any }) {
  const enabled = jobs.filter((j) => j.enabled).length;
  const errored = jobs.filter((j) => j.lastStatus === "failed").length;
  const disabled = jobs.filter((j) => !j.enabled).length;

  const errorJobs = jobs.filter((j) => j.lastStatus === "failed");

  return (
    <div className="space-y-3">
      {/* Health pill row */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="flex items-center gap-1.5 bg-green/10 border border-green/20 px-3 py-1.5 rounded-full">
          <div className="w-2 h-2 rounded-full bg-green animate-pulse" />
          <span className="text-xs font-medium text-green">{enabled} enabled</span>
        </div>
        {errored > 0 && (
          <div className="flex items-center gap-1.5 bg-red/10 border border-red/20 px-3 py-1.5 rounded-full">
            <div className="w-2 h-2 rounded-full bg-red" />
            <span className="text-xs font-medium text-red">{errored} errored</span>
          </div>
        )}
        {disabled > 0 && (
          <div className="flex items-center gap-1.5 bg-white/[0.04] border border-white/[0.08] px-3 py-1.5 rounded-full">
            <div className="w-2 h-2 rounded-full bg-muted/40" />
            <span className="text-xs font-medium text-muted">{disabled} disabled</span>
          </div>
        )}
        {stats?.runsToday !== undefined && (
          <div className="ml-auto text-[11px] text-muted/50 flex items-center gap-1.5">
            <RefreshCw className="w-3 h-3" />
            {stats.runsToday} runs today
          </div>
        )}
      </div>

      {/* Error job alerts */}
      {errorJobs.length > 0 && (
        <div className="space-y-1.5">
          {errorJobs.map((job: any) => (
            <div
              key={job._id}
              className="flex items-center gap-2.5 py-2 px-3 bg-red/5 border border-red/15 rounded-xl text-xs"
            >
              <AlertTriangle className="w-3.5 h-3.5 text-red/70 shrink-0" />
              <span className="text-red/80 font-medium">{job.name}</span>
              <span className="text-muted/40">last run failed</span>
              {job.lastRunAt && (
                <span className="text-muted/30 ml-auto shrink-0">{relativeTime(job.lastRunAt)}</span>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Cron Job Form Modal ──────────────────────────────────────────────────────

interface CronJobModalProps {
  mode: "create" | "edit";
  initialData?: Partial<CronJobForm>;
  jobId?: Id<"cronJobs">;
  onClose: () => void;
  onSuccess: (msg: string) => void;
  onError: (msg: string) => void;
}

function CronJobModal({ mode, initialData, jobId, onClose, onSuccess, onError }: CronJobModalProps) {
  const createMutation = useMutation(api.cronJobs.create);
  const updateMutation = useMutation(api.cronJobs.update);

  const [form, setForm] = useState<CronJobForm>({
    ...EMPTY_FORM,
    ...initialData,
  });
  const [saving, setSaving] = useState(false);

  function updateField<K extends keyof CronJobForm>(key: K, value: CronJobForm[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function buildSchedulePreview(): string {
    const s = formToSchedule(form);
    if (form.scheduleMode === "interval") {
      return `Runs every ${form.intervalValue} ${form.intervalUnit}`;
    }
    if (form.scheduleMode === "oneshot") {
      try {
        const d = new Date(form.oneshotDatetime);
        return `Runs once at ${format(d, "MMM d, yyyy 'at' h:mm a")}`;
      } catch {
        return "Invalid date";
      }
    }
    return `Schedule: ${s}`;
  }

  async function handleSave() {
    if (!form.name.trim()) {
      onError("Name is required");
      return;
    }
    const schedule = formToSchedule(form);
    if (!schedule.trim()) {
      onError("Schedule is required");
      return;
    }

    setSaving(true);
    try {
      if (mode === "create") {
        await createMutation({
          jobId: crypto.randomUUID(),
          name: form.name.trim(),
          description: form.description.trim() || undefined,
          schedule,
          enabled: form.enabled,
        });
        onSuccess("Job created successfully");
      } else {
        if (!jobId) return;
        await updateMutation({
          id: jobId,
          name: form.name.trim(),
          description: form.description.trim() || undefined,
          schedule,
          enabled: form.enabled,
        });
        onSuccess("Job updated successfully");
      }
      onClose();
    } catch (err: any) {
      onError(err?.message ?? "Save failed");
    } finally {
      setSaving(false);
    }
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4"
        style={{ backdropFilter: "blur(8px)", backgroundColor: "rgba(0,0,0,0.65)" }}
        onClick={(e) => e.target === e.currentTarget && onClose()}
      >
        <motion.div
          initial={{ opacity: 0, y: 40, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.97 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-2xl bg-zinc-900 border border-white/[0.08] rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.06]">
            <div>
              <h2 className="text-base font-bold text-white">
                {mode === "create" ? "New Cron Job" : "Edit Cron Job"}
              </h2>
              <p className="text-xs text-muted mt-0.5">
                {mode === "create" ? "Create a new scheduled automation" : "Update job settings"}
              </p>
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4 text-muted" />
            </button>
          </div>

          {/* Body (scrollable) */}
          <div className="overflow-y-auto flex-1 p-6 space-y-5">
            {/* Name */}
            <div>
              <label className="block text-xs font-medium text-muted/70 mb-1.5 uppercase tracking-wider">Name</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => updateField("name", e.target.value)}
                placeholder="e.g. Daily Digest"
                className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-muted/30 focus:outline-none focus:border-blue/40 focus:bg-white/[0.06] transition-all"
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs font-medium text-muted/70 mb-1.5 uppercase tracking-wider">Description <span className="text-muted/30 normal-case">(optional)</span></label>
              <input
                type="text"
                value={form.description}
                onChange={(e) => updateField("description", e.target.value)}
                placeholder="Short description of what this job does"
                className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-muted/30 focus:outline-none focus:border-blue/40 focus:bg-white/[0.06] transition-all"
              />
            </div>

            {/* Schedule Mode Tabs */}
            <div>
              <label className="block text-xs font-medium text-muted/70 mb-1.5 uppercase tracking-wider">Schedule</label>
              <div className="flex gap-1 p-1 bg-white/[0.03] border border-white/[0.06] rounded-xl mb-3 w-fit">
                {(["interval", "cron", "oneshot"] as const).map((mode) => (
                  <button
                    key={mode}
                    onClick={() => updateField("scheduleMode", mode)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                      form.scheduleMode === mode
                        ? "bg-white/[0.08] text-white"
                        : "text-muted/60 hover:text-muted"
                    }`}
                  >
                    {mode === "interval" ? "Interval" : mode === "cron" ? "Cron Expression" : "One-shot"}
                  </button>
                ))}
              </div>

              {/* Interval picker */}
              {form.scheduleMode === "interval" && (
                <div className="flex items-center gap-3">
                  <span className="text-sm text-muted/60 shrink-0">Every</span>
                  <input
                    type="number"
                    min="1"
                    value={form.intervalValue}
                    onChange={(e) => updateField("intervalValue", e.target.value)}
                    className="w-20 bg-white/[0.04] border border-white/[0.08] rounded-xl px-3 py-2 text-sm text-white text-center focus:outline-none focus:border-blue/40 transition-all"
                  />
                  <select
                    value={form.intervalUnit}
                    onChange={(e) => updateField("intervalUnit", e.target.value as any)}
                    className="bg-white/[0.04] border border-white/[0.08] rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-blue/40 transition-all"
                  >
                    <option value="minutes">minutes</option>
                    <option value="hours">hours</option>
                    <option value="days">days</option>
                  </select>
                </div>
              )}

              {/* Cron expression */}
              {form.scheduleMode === "cron" && (
                <div className="space-y-2">
                  <input
                    type="text"
                    value={form.cronExpression}
                    onChange={(e) => updateField("cronExpression", e.target.value)}
                    placeholder="0 9 * * *"
                    className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 py-2.5 text-sm font-mono text-white placeholder:text-muted/30 focus:outline-none focus:border-blue/40 transition-all"
                  />
                  <p className="text-[11px] text-muted/40">Format: minute hour day month weekday (e.g., <code className="text-muted/60">0 9 * * *</code> = daily at 9am)</p>
                </div>
              )}

              {/* One-shot datetime */}
              {form.scheduleMode === "oneshot" && (
                <input
                  type="datetime-local"
                  value={form.oneshotDatetime}
                  onChange={(e) => updateField("oneshotDatetime", e.target.value)}
                  className="bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue/40 transition-all [color-scheme:dark]"
                />
              )}

              {/* Schedule preview */}
              <div className="mt-2 text-[11px] text-blue/70 bg-blue/5 border border-blue/15 rounded-lg px-3 py-1.5">
                {buildSchedulePreview()}
              </div>
            </div>

            {/* Timezone */}
            <div>
              <label className="block text-xs font-medium text-muted/70 mb-1.5 uppercase tracking-wider">Timezone</label>
              <select
                value={form.timezone}
                onChange={(e) => updateField("timezone", e.target.value)}
                className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue/40 transition-all"
              >
                {TIMEZONES.map((tz) => (
                  <option key={tz} value={tz}>{tz}</option>
                ))}
              </select>
            </div>

            {/* Session Target + Model (two columns) */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-muted/70 mb-1.5 uppercase tracking-wider">Session Target</label>
                <div className="flex gap-2">
                  {(["main", "isolated"] as const).map((target) => (
                    <button
                      key={target}
                      onClick={() => updateField("sessionTarget", target)}
                      className={`flex-1 py-2 px-3 rounded-xl text-xs font-medium border transition-all ${
                        form.sessionTarget === target
                          ? "bg-blue/10 border-blue/30 text-blue"
                          : "bg-white/[0.03] border-white/[0.06] text-muted/60 hover:text-muted hover:border-white/[0.10]"
                      }`}
                    >
                      {target === "main" ? "Main" : "Isolated"}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-muted/70 mb-1.5 uppercase tracking-wider">Model</label>
                <select
                  value={form.model}
                  onChange={(e) => updateField("model", e.target.value)}
                  className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-blue/40 transition-all"
                >
                  {MODELS.map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Payload Message */}
            <div>
              <label className="block text-xs font-medium text-muted/70 mb-1.5 uppercase tracking-wider">Payload Message</label>
              <textarea
                value={form.payloadMessage}
                onChange={(e) => updateField("payloadMessage", e.target.value)}
                rows={4}
                placeholder="The prompt or message to send to the agent when this job fires…"
                className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-muted/30 focus:outline-none focus:border-blue/40 focus:bg-white/[0.06] transition-all resize-none"
              />
            </div>

            {/* Deliver to Discord */}
            <div className="space-y-3">
              <label className="flex items-center gap-3 cursor-pointer group">
                <div
                  onClick={() => updateField("deliver", !form.deliver)}
                  className={`relative w-9 h-5 rounded-full transition-all ${form.deliver ? "bg-blue" : "bg-white/[0.10]"}`}
                >
                  <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all ${form.deliver ? "left-4" : "left-0.5"}`} />
                </div>
                <span className="text-sm text-white/70 group-hover:text-white/90 transition-colors">
                  Deliver output to Discord
                </span>
              </label>

              {form.deliver && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <label className="block text-xs font-medium text-muted/70 mb-1.5 uppercase tracking-wider">Discord Channel ID</label>
                  <input
                    type="text"
                    value={form.discordChannel}
                    onChange={(e) => updateField("discordChannel", e.target.value)}
                    placeholder="e.g. 1051705228250062930"
                    className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 py-2.5 text-sm font-mono text-white placeholder:text-muted/30 focus:outline-none focus:border-blue/40 transition-all"
                  />
                </motion.div>
              )}
            </div>

            {/* Enabled toggle */}
            <div className="flex items-center justify-between p-3 bg-white/[0.02] border border-white/[0.06] rounded-xl">
              <div>
                <p className="text-sm font-medium text-white/80">Enable job</p>
                <p className="text-xs text-muted/50">Job will run on schedule when enabled</p>
              </div>
              <div
                onClick={() => updateField("enabled", !form.enabled)}
                className={`relative w-10 h-6 rounded-full cursor-pointer transition-all ${form.enabled ? "bg-green" : "bg-white/[0.10]"}`}
              >
                <div className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-all ${form.enabled ? "left-5" : "left-1"}`} />
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between px-6 py-4 border-t border-white/[0.06] bg-white/[0.02]">
            <button
              onClick={onClose}
              className="px-4 py-2 text-sm text-muted hover:text-white/80 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={saving || !form.name.trim()}
              className="flex items-center gap-2 px-5 py-2 bg-blue/20 hover:bg-blue/30 border border-blue/30 text-blue rounded-xl text-sm font-medium transition-all disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {saving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              {saving ? "Saving…" : mode === "create" ? "Create Job" : "Save Changes"}
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

// ─── Delete Confirmation Dialog ───────────────────────────────────────────────

function DeleteConfirmDialog({
  jobName,
  onConfirm,
  onCancel,
  deleting,
}: {
  jobName: string;
  onConfirm: () => void;
  onCancel: () => void;
  deleting: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backdropFilter: "blur(8px)", backgroundColor: "rgba(0,0,0,0.65)" }}
      onClick={(e) => e.target === e.currentTarget && onCancel()}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ duration: 0.2 }}
        className="w-full max-w-sm bg-zinc-900 border border-white/[0.08] rounded-2xl p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-red/10 border border-red/20 flex items-center justify-center shrink-0">
            <Trash2 className="w-5 h-5 text-red" />
          </div>
          <div>
            <h3 className="font-bold text-white">Delete Job</h3>
            <p className="text-xs text-muted mt-0.5">This cannot be undone</p>
          </div>
        </div>
        <p className="text-sm text-muted/80 mb-6">
          Are you sure you want to delete <span className="text-white font-medium">"{jobName}"</span>? All run history will also be deleted.
        </p>
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-sm text-muted hover:text-white transition-all"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={deleting}
            className="flex-1 py-2 rounded-xl bg-red/20 hover:bg-red/30 border border-red/30 text-sm text-red font-medium transition-all disabled:opacity-40 flex items-center justify-center gap-2"
          >
            {deleting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
            {deleting ? "Deleting…" : "Delete"}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ─── Dashboard — Job Card ──────────────────────────────────────────────────────

function DashboardJobCard({
  job,
  onClick,
}: {
  job: any;
  onClick: () => void;
}) {
  return (
    <motion.div
      variants={fadeUp}
      onClick={onClick}
      className="bg-white/[0.03] border border-white/[0.06] backdrop-blur rounded-2xl overflow-hidden cursor-pointer hover:bg-white/[0.05] hover:border-white/[0.10] transition-all group"
    >
      <div className={`h-0.5 ${job.enabled ? "bg-gradient-to-r from-green/30 via-green/10 to-transparent" : "bg-gradient-to-r from-muted/20 to-transparent"}`} />
      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-2.5 flex-1 min-w-0">
            <LastStatusDot status={job.lastStatus} />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-semibold text-white/90 text-sm">{job.name}</h3>
                {!job.enabled && (
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/[0.04] text-muted border border-white/[0.06]">
                    disabled
                  </span>
                )}
              </div>
              {job.description && (
                <p className="text-[11px] text-muted mt-0.5 truncate">{job.description}</p>
              )}
              <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                <p className="text-[10px] font-mono text-muted/60 bg-white/[0.03] px-2 py-0.5 rounded inline-block">
                  {job.schedule}
                </p>
                <ModelBadge model={job.model} />
                {job.sessionTarget && (
                  <span className={`text-[10px] px-1.5 py-0.5 rounded border ${
                    job.sessionTarget === "main"
                      ? "bg-orange/5 text-orange/70 border-orange/15"
                      : "bg-white/[0.03] text-muted/50 border-white/[0.05]"
                  }`}>
                    {job.sessionTarget}
                  </span>
                )}
                {job.lastDurationMs && (
                  <span className="text-[10px] text-muted/40 font-mono">
                    {formatDuration(job.lastDurationMs)}
                  </span>
                )}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <div className="text-right hidden sm:block">
              {job.lastRunAt ? (
                <p className="text-[10px] text-muted/60">{relativeTime(job.lastRunAt)}</p>
              ) : (
                <p className="text-[10px] text-muted/40">Never run</p>
              )}
            </div>
            <ChevronRight className="w-4 h-4 text-muted/40 group-hover:text-muted/70 transition-colors" />
          </div>
        </div>
      </div>
    </motion.div>
  );
}

// ─── Dashboard View ────────────────────────────────────────────────────────────

function DashboardView({
  jobs,
  stats,
  onSelectJob,
  onNewJob,
}: {
  jobs: any[];
  stats: any;
  onSelectJob: (job: any) => void;
  onNewJob: () => void;
}) {
  const successRate =
    stats && stats.runsToday > 0
      ? Math.round((stats.successToday / stats.runsToday) * 100)
      : null;

  // Group by schedule
  const groups: Partial<Record<ScheduleGroup, any[]>> = {};
  for (const job of jobs) {
    const g = classifySchedule(job.schedule);
    if (!groups[g]) groups[g] = [];
    groups[g]!.push(job);
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="font-sans text-2xl font-bold text-white">Cron Jobs</h1>
            <p className="text-muted text-sm mt-1">Scheduled automations — click any job to explore run history &amp; outputs</p>
          </div>
          <button
            onClick={onNewJob}
            className="flex items-center gap-2 px-4 py-2 bg-blue/15 hover:bg-blue/25 border border-blue/25 hover:border-blue/40 text-blue rounded-xl text-sm font-medium transition-all shrink-0"
          >
            <Plus className="w-4 h-4" />
            New Job
          </button>
        </div>
      </motion.div>

      {/* Health Summary */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.04, ease: [0.16, 1, 0.3, 1] }}
        className="bg-white/[0.02] border border-white/[0.06] rounded-2xl p-4"
      >
        <HealthSummaryBar jobs={jobs} stats={stats} />
      </motion.div>

      {/* Stats Bar */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
        className="grid grid-cols-2 sm:grid-cols-4 gap-4"
      >
        {[
          { label: "Total Jobs", value: stats?.total ?? "—", icon: Clock, color: "text-blue", loading: stats === undefined },
          { label: "Enabled", value: stats?.enabled ?? "—", icon: Power, color: "text-green", loading: stats === undefined },
          { label: "Runs Today", value: stats?.runsToday ?? "—", icon: Zap, color: "text-orange", loading: stats === undefined },
          {
            label: "Success Rate",
            value: successRate !== null ? `${successRate}%` : "—",
            icon: Activity,
            color: successRate !== null && successRate < 70 ? "text-red" : "text-green",
            loading: stats === undefined,
          },
        ].map(({ label, value, icon: Icon, color, loading }) => (
          <div key={label} className="bg-white/[0.03] border border-white/[0.06] backdrop-blur rounded-2xl p-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] text-muted uppercase tracking-wider">{label}</span>
              <Icon className={`w-4 h-4 ${color}`} />
            </div>
            {loading ? (
              <Skeleton className="h-7 w-12" />
            ) : (
              <p className="text-2xl font-bold text-white font-mono">{value}</p>
            )}
          </div>
        ))}
      </motion.div>

      {/* Failed Today Alert */}
      <AnimatePresence>
        {stats && stats.failedToday > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="flex items-center gap-3 p-4 bg-red/5 border border-red/20 rounded-2xl"
          >
            <AlertTriangle className="w-5 h-5 text-red shrink-0" />
            <p className="text-sm text-red/90">
              <span className="font-semibold">{stats.failedToday} run{stats.failedToday > 1 ? "s" : ""}</span> failed today. Click a job to inspect.
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Grouped Job Cards */}
      {jobs.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center justify-center py-24 text-center"
        >
          <div className="w-16 h-16 rounded-2xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-center mb-4">
            <Clock className="w-8 h-8 text-muted" />
          </div>
          <p className="text-muted text-sm">No cron jobs configured</p>
          <p className="text-muted/50 text-xs mt-1">Jobs will appear here once synced from Moltbot</p>
          <button
            onClick={onNewJob}
            className="mt-4 flex items-center gap-2 px-4 py-2 bg-blue/10 hover:bg-blue/20 border border-blue/20 text-blue/80 rounded-xl text-sm transition-all"
          >
            <Plus className="w-4 h-4" />
            Create first job
          </button>
        </motion.div>
      ) : (
        <div className="space-y-8">
          {GROUP_ORDER.map((groupName) => {
            const groupJobs = groups[groupName];
            if (!groupJobs || groupJobs.length === 0) return null;
            return (
              <motion.div
                key={groupName}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              >
                <div className="flex items-center gap-2 mb-3">
                  <span className={`${GROUP_COLORS[groupName]}`}>{GROUP_ICONS[groupName]}</span>
                  <h2 className="text-xs font-semibold text-white/50 uppercase tracking-widest">{groupName}</h2>
                  <span className="text-[10px] text-muted/40 bg-white/[0.03] px-2 py-0.5 rounded-full border border-white/[0.04]">
                    {groupJobs.length}
                  </span>
                </div>
                <motion.div variants={stagger} initial="hidden" animate="visible" className="space-y-2">
                  {groupJobs.map((job: any) => (
                    <DashboardJobCard
                      key={job._id}
                      job={job}
                      onClick={() => onSelectJob(job)}
                    />
                  ))}
                </motion.div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ─── Run History Timeline ─────────────────────────────────────────────────────

function RunHistoryTimeline({ jobId }: { jobId: Id<"cronJobs"> }) {
  const runs = useQuery(api.cronJobs.getRecentRuns, { jobId, limit: 20 });
  const [expandedRunId, setExpandedRunId] = useState<string | null>(null);

  if (runs === undefined) {
    return (
      <div className="space-y-2">
        {[1, 2, 3].map((i) => <Skeleton key={i} className="h-14 rounded-xl" />)}
      </div>
    );
  }

  if (runs.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-10 text-center">
        <Activity className="w-8 h-8 text-muted/30 mx-auto mb-2" />
        <p className="text-muted text-xs">No runs recorded yet</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {runs.map((run) => {
        const isExpanded = expandedRunId === run._id;
        const hasContent = run.error || run.output;
        return (
          <div
            key={run._id}
            className="bg-white/[0.02] border border-white/[0.05] rounded-xl overflow-hidden"
          >
            <div
              className={`flex items-center gap-3 p-3 ${hasContent ? "cursor-pointer hover:bg-white/[0.02]" : ""} transition-colors`}
              onClick={() => hasContent && setExpandedRunId(isExpanded ? null : run._id)}
            >
              <RunStatusBadge status={run.status} />
              <div className="flex-1 min-w-0">
                <p className="text-[11px] text-muted/60 font-mono">
                  {format(new Date(run.startedAt), "MMM d, HH:mm:ss")}
                </p>
                {run.error && (
                  <p className="text-xs text-red/70 truncate mt-0.5">{run.error}</p>
                )}
                {run.output && !run.error && (
                  <p className="text-xs text-muted/60 truncate mt-0.5">{run.output}</p>
                )}
              </div>
              <div className="text-right shrink-0 flex items-center gap-2">
                {run.duration && (
                  <p className="text-[10px] text-muted/40 font-mono">{(run.duration / 1000).toFixed(1)}s</p>
                )}
                {hasContent && (
                  <motion.div animate={{ rotate: isExpanded ? 90 : 0 }} transition={{ duration: 0.15 }}>
                    <ChevronRight className="w-3.5 h-3.5 text-muted/30" />
                  </motion.div>
                )}
              </div>
            </div>
            <AnimatePresence initial={false}>
              {isExpanded && hasContent && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  className="border-t border-white/[0.05] overflow-hidden"
                >
                  <pre className="p-3 text-[11px] font-mono text-white/55 whitespace-pre-wrap break-all leading-relaxed bg-black/20 max-h-64 overflow-y-auto">
                    {run.error || run.output}
                  </pre>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}

// ─── Output Files Section ─────────────────────────────────────────────────────

function OutputFilesSection({ jobName }: { jobName: string }) {
  const paths = CRON_OUTPUT_PATHS[jobName] ?? [];
  const [selectedFile, setSelectedFile] = useState<{ path: string; name: string } | null>(null);
  const [activePathIndex, setActivePathIndex] = useState(0);

  if (paths.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-8 text-center">
        <FolderOpen className="w-7 h-7 text-muted/30 mb-2" />
        <p className="text-xs text-muted/40">No output paths configured for this job</p>
      </div>
    );
  }

  if (!isLocal()) {
    return (
      <div className="flex flex-col items-center justify-center py-8 text-center gap-2">
        <FolderOpen className="w-7 h-7 text-muted/30" />
        <p className="text-xs text-white/40 font-medium">Run locally to browse output files</p>
        <p className="text-[11px] text-muted/30">File browsing requires the local API server</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {paths.length > 1 && (
        <div className="flex gap-2 flex-wrap">
          {paths.map((p, i) => (
            <button
              key={p.path}
              onClick={() => { setActivePathIndex(i); setSelectedFile(null); }}
              className={`text-[11px] px-3 py-1 rounded-full border transition-all ${
                activePathIndex === i
                  ? "bg-blue/10 border-blue/30 text-blue"
                  : "bg-white/[0.03] border-white/[0.06] text-muted/60 hover:text-muted"
              }`}
            >
              {paths[i].description}
            </button>
          ))}
        </div>
      )}

      <div className={`flex gap-3 ${selectedFile ? "flex-col lg:flex-row" : ""}`}>
        <div className={`bg-white/[0.02] border border-white/[0.06] rounded-xl p-3 ${selectedFile ? "lg:w-64 shrink-0" : "w-full"}`}>
          <div className="flex items-center gap-2 mb-2 pb-2 border-b border-white/[0.05]">
            <FolderOpen className="w-3.5 h-3.5 text-yellow-400/60" />
            <span className="text-[10px] font-mono text-muted/50 truncate">{paths[activePathIndex].path}</span>
          </div>
          <FileTree
            path={paths[activePathIndex].path}
            depth={3}
            selectedPath={selectedFile?.path}
            onFileSelect={(filePath, fileName) => setSelectedFile({ path: filePath, name: fileName })}
          />
        </div>

        <AnimatePresence>
          {selectedFile && (
            <div className="flex-1 min-h-[300px] lg:min-h-[400px]">
              <FilePreview
                filePath={selectedFile.path}
                fileName={selectedFile.name}
                onClose={() => setSelectedFile(null)}
              />
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

// ─── Job Detail View ──────────────────────────────────────────────────────────

interface JobDetailViewProps {
  job: any;
  onBack: () => void;
  onEditJob: (job: any) => void;
  onDuplicateJob: (job: any) => void;
  onShowToast: (msg: string, type: "success" | "error" | "info") => void;
}

function JobDetailView({
  job,
  onBack,
  onEditJob,
  onDuplicateJob,
  onShowToast,
}: JobDetailViewProps) {
  const toggle = useMutation(api.cronJobs.toggle);
  const removeMutation = useMutation(api.cronJobs.remove);
  const [toggling, setToggling] = useState(false);
  const [activeTab, setActiveTab] = useState<"history" | "config" | "files">("history");
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [runningNow, setRunningNow] = useState(false);

  const outputPaths = CRON_OUTPUT_PATHS[job.name] ?? [];

  async function handleToggle() {
    setToggling(true);
    try { await toggle({ id: job._id }); } finally { setToggling(false); }
  }

  async function handleDelete() {
    setDeleting(true);
    try {
      await removeMutation({ id: job._id });
      onShowToast("Job deleted", "success");
      onBack();
    } catch (err: any) {
      onShowToast(err?.message ?? "Delete failed", "error");
      setDeleting(false);
      setShowDeleteConfirm(false);
    }
  }

  async function handleRunNow() {
    setRunningNow(true);
    try {
      // Try the local API first
      const result = await fetchLocal(`/gateway/cron/run`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobId: job.jobId }),
      });

      if (result) {
        onShowToast(`▶ Run triggered for "${job.name}"`, "success");
      } else {
        // Fallback: copy command to clipboard
        const cmd = `moltbot cron run ${job.jobId}`;
        await navigator.clipboard.writeText(cmd);
        onShowToast(`Copied: ${cmd}`, "info");
      }
    } catch {
      const cmd = `moltbot cron run ${job.jobId}`;
      await navigator.clipboard.writeText(cmd).catch(() => {});
      onShowToast(`Copied run command to clipboard`, "info");
    } finally {
      setRunningNow(false);
    }
  }

  return (
    <>
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -20 }}
        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
        className="space-y-6"
      >
        {/* Back button */}
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-muted hover:text-white/80 transition-colors text-sm group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
          All Cron Jobs
        </button>

        {/* Job Header Card */}
        <div className="bg-white/[0.03] border border-white/[0.06] backdrop-blur rounded-2xl overflow-hidden">
          <div className={`h-0.5 ${job.enabled ? "bg-gradient-to-r from-green/40 via-green/10 to-transparent" : "bg-gradient-to-r from-muted/20 to-transparent"}`} />
          <div className="p-6">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3 flex-1 min-w-0">
                <LastStatusDot status={job.lastStatus} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-lg font-bold text-white">{job.name}</h2>
                    {!job.enabled && (
                      <span className="text-[10px] px-2 py-0.5 rounded bg-white/[0.04] text-muted border border-white/[0.06]">
                        disabled
                      </span>
                    )}
                    {job.lastStatus && <RunStatusBadge status={job.lastStatus} />}
                  </div>
                  {job.description && (
                    <p className="text-sm text-muted mt-1">{job.description}</p>
                  )}
                  <div className="flex items-center gap-3 mt-3 flex-wrap">
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-muted/50" />
                      <p className="text-xs font-mono text-muted/70 bg-white/[0.03] px-2 py-0.5 rounded">
                        {job.schedule}
                      </p>
                    </div>
                    <ModelBadge model={job.model} />
                    {job.sessionTarget && (
                      <span className={`text-[10px] px-1.5 py-0.5 rounded border ${
                        job.sessionTarget === "main"
                          ? "bg-orange/5 text-orange/70 border-orange/15"
                          : "bg-white/[0.03] text-muted/50 border-white/[0.05]"
                      }`}>
                        {job.sessionTarget}
                      </span>
                    )}
                    {job.lastRunAt && (
                      <div className="flex items-center gap-1.5">
                        <Timer className="w-3.5 h-3.5 text-muted/50" />
                        <p className="text-xs text-muted/60">Last run {relativeTime(job.lastRunAt)}</p>
                      </div>
                    )}
                    {job.lastDurationMs && (
                      <span className="text-[10px] text-muted/50 font-mono bg-white/[0.03] px-2 py-0.5 rounded">
                        ⏱ {formatDuration(job.lastDurationMs)}
                      </span>
                    )}
                    {job.deliverChannel && (
                      <span className="text-[10px] text-indigo-400/70 bg-indigo-500/5 px-2 py-0.5 rounded border border-indigo-500/15">
                        → {job.deliverChannel}{job.deliverTo ? ` / ${job.deliverTo}` : ""}
                      </span>
                    )}
                  </div>

                  {/* Error banner */}
                  {job.lastError && (
                    <div className="mt-3 flex items-start gap-2 p-2.5 bg-red/5 border border-red/15 rounded-xl">
                      <AlertTriangle className="w-3.5 h-3.5 text-red/70 shrink-0 mt-0.5" />
                      <p className="text-[11px] text-red/70 leading-relaxed break-all">{job.lastError}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 shrink-0 flex-wrap justify-end">
                {/* Run Now */}
                <button
                  onClick={handleRunNow}
                  disabled={runningNow}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-orange/10 hover:bg-orange/20 border border-orange/20 text-orange text-xs font-medium transition-all disabled:opacity-40"
                  title="Run now (or copy command)"
                >
                  {runningNow ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
                  Run Now
                </button>

                {/* Edit */}
                <button
                  onClick={() => onEditJob(job)}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.06] text-muted hover:text-white text-xs font-medium transition-all"
                  title="Edit job"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  Edit
                </button>

                {/* Duplicate */}
                <button
                  onClick={() => onDuplicateJob(job)}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.06] text-muted hover:text-white text-xs font-medium transition-all"
                  title="Duplicate job"
                >
                  <Copy className="w-3.5 h-3.5" />
                  Duplicate
                </button>

                {/* Delete */}
                <button
                  onClick={() => setShowDeleteConfirm(true)}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-red/5 hover:bg-red/10 border border-red/15 hover:border-red/25 text-red/70 hover:text-red text-xs font-medium transition-all"
                  title="Delete job"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete
                </button>

                {/* Toggle */}
                <button
                  onClick={handleToggle}
                  disabled={toggling}
                  className={`p-2.5 rounded-xl transition-all shrink-0 ${
                    job.enabled
                      ? "bg-green/10 text-green hover:bg-green/20"
                      : "bg-white/[0.04] text-muted hover:bg-white/[0.08]"
                  }`}
                  title={job.enabled ? "Disable job" : "Enable job"}
                >
                  {toggling ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Power className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 p-1 bg-white/[0.03] border border-white/[0.06] rounded-xl w-fit">
          <button
            onClick={() => setActiveTab("history")}
            className={`px-4 py-1.5 rounded-lg text-xs font-medium transition-all ${
              activeTab === "history"
                ? "bg-white/[0.08] text-white"
                : "text-muted/60 hover:text-muted"
            }`}
          >
            <div className="flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5" />
              Run History
            </div>
          </button>
          <button
            onClick={() => setActiveTab("config")}
            className={`px-4 py-1.5 rounded-lg text-xs font-medium transition-all ${
              activeTab === "config"
                ? "bg-white/[0.08] text-white"
                : "text-muted/60 hover:text-muted"
            }`}
          >
            <div className="flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5" />
              Config
            </div>
          </button>
          <button
            onClick={() => setActiveTab("files")}
            className={`px-4 py-1.5 rounded-lg text-xs font-medium transition-all ${
              activeTab === "files"
                ? "bg-white/[0.08] text-white"
                : "text-muted/60 hover:text-muted"
            }`}
          >
            <div className="flex items-center gap-1.5">
              <FolderOpen className="w-3.5 h-3.5" />
              Output Files
              {outputPaths.length > 0 && (
                <span className="bg-white/[0.08] text-muted/60 px-1.5 rounded-full text-[9px]">
                  {outputPaths.length}
                </span>
              )}
            </div>
          </button>
        </div>

        {/* Tab Content */}
        <AnimatePresence mode="wait">
          {activeTab === "history" && (
            <motion.div
              key="history"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
            >
              <div className="bg-white/[0.02] border border-white/[0.06] rounded-2xl p-4">
                <p className="text-[11px] uppercase tracking-widest text-muted/40 mb-3">Recent Runs</p>
                <RunHistoryTimeline jobId={job._id} />
              </div>
            </motion.div>
          )}

          {activeTab === "config" && (
            <motion.div
              key="config"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
            >
              <div className="bg-white/[0.02] border border-white/[0.06] rounded-2xl p-4 space-y-4">
                <p className="text-[11px] uppercase tracking-widest text-muted/40">Job Configuration</p>

                {/* Key-value grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="bg-white/[0.02] border border-white/[0.05] rounded-xl p-3">
                    <p className="text-[10px] text-muted/40 uppercase tracking-wider mb-1">Model</p>
                    <div className="flex items-center gap-2">
                      <ModelBadge model={job.model} />
                      {job.model && <span className="text-[11px] text-muted/50 font-mono">{job.model}</span>}
                      {!job.model && <span className="text-[11px] text-muted/30 italic">Not set</span>}
                    </div>
                  </div>
                  <div className="bg-white/[0.02] border border-white/[0.05] rounded-xl p-3">
                    <p className="text-[10px] text-muted/40 uppercase tracking-wider mb-1">Session Target</p>
                    <span className={`text-sm font-medium ${job.sessionTarget === "main" ? "text-orange" : "text-blue"}`}>
                      {job.sessionTarget || "—"}
                    </span>
                  </div>
                  <div className="bg-white/[0.02] border border-white/[0.05] rounded-xl p-3">
                    <p className="text-[10px] text-muted/40 uppercase tracking-wider mb-1">Schedule</p>
                    <span className="text-sm text-white/80 font-mono">{job.schedule}</span>
                  </div>
                  <div className="bg-white/[0.02] border border-white/[0.05] rounded-xl p-3">
                    <p className="text-[10px] text-muted/40 uppercase tracking-wider mb-1">Delivery</p>
                    {job.deliverChannel ? (
                      <span className="text-sm text-indigo-400">
                        {job.deliverChannel} → {job.deliverTo || "auto"}
                      </span>
                    ) : (
                      <span className="text-sm text-muted/30 italic">No delivery configured</span>
                    )}
                  </div>
                  {job.lastDurationMs && (
                    <div className="bg-white/[0.02] border border-white/[0.05] rounded-xl p-3">
                      <p className="text-[10px] text-muted/40 uppercase tracking-wider mb-1">Last Duration</p>
                      <span className="text-sm text-white/80 font-mono">{formatDuration(job.lastDurationMs)}</span>
                    </div>
                  )}
                  {job.nextRunAt && (
                    <div className="bg-white/[0.02] border border-white/[0.05] rounded-xl p-3">
                      <p className="text-[10px] text-muted/40 uppercase tracking-wider mb-1">Next Run</p>
                      <span className="text-sm text-green/80">{format(new Date(job.nextRunAt), "MMM d, h:mm a")}</span>
                    </div>
                  )}
                </div>

                {/* Payload message */}
                {job.payloadMessage && (
                  <div>
                    <p className="text-[10px] text-muted/40 uppercase tracking-wider mb-2">Payload Message</p>
                    <div className="bg-black/30 border border-white/[0.05] rounded-xl p-4 max-h-96 overflow-y-auto">
                      <pre className="text-[11px] font-mono text-white/60 whitespace-pre-wrap break-words leading-relaxed">
                        {job.payloadMessage}
                      </pre>
                    </div>
                  </div>
                )}

                {/* Last error */}
                {job.lastError && (
                  <div>
                    <p className="text-[10px] text-red/50 uppercase tracking-wider mb-2">Last Error</p>
                    <div className="bg-red/5 border border-red/15 rounded-xl p-3">
                      <pre className="text-[11px] font-mono text-red/70 whitespace-pre-wrap break-words leading-relaxed">
                        {job.lastError}
                      </pre>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {activeTab === "files" && (
            <motion.div
              key="files"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
            >
              <div className="bg-white/[0.02] border border-white/[0.06] rounded-2xl p-4">
                <p className="text-[11px] uppercase tracking-widest text-muted/40 mb-3">Output Files</p>
                <OutputFilesSection jobName={job.name} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Delete confirm dialog */}
      <AnimatePresence>
        {showDeleteConfirm && (
          <DeleteConfirmDialog
            jobName={job.name}
            onConfirm={handleDelete}
            onCancel={() => setShowDeleteConfirm(false)}
            deleting={deleting}
          />
        )}
      </AnimatePresence>
    </>
  );
}

// ─── Main Component ────────────────────────────────────────────────────────────

export default function CronJobs() {
  const jobs = useQuery(api.cronJobs.list);
  const stats = useQuery(api.cronJobs.stats);
  const [view, setView] = useState<CronView>({ type: "dashboard" });
  const [selectedJob, setSelectedJob] = useState<any | null>(null);

  // Modal state
  const [modalMode, setModalMode] = useState<"create" | "edit" | null>(null);
  const [modalInitialData, setModalInitialData] = useState<Partial<CronJobForm> | undefined>(undefined);
  const [modalJobId, setModalJobId] = useState<Id<"cronJobs"> | undefined>(undefined);

  // Toast
  const [toasts, setToasts] = useState<ToastState[]>([]);

  const showToast = useCallback((message: string, type: "success" | "error" | "info" = "success") => {
    const id = ++toastCounter;
    setToasts((prev) => [...prev, { message, type, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  function dismissToast(id: number) {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }

  function handleSelectJob(job: any) {
    setSelectedJob(job);
    setView({ type: "job", jobId: job._id });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleBack() {
    setView({ type: "dashboard" });
    setSelectedJob(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleNewJob() {
    setModalInitialData(undefined);
    setModalJobId(undefined);
    setModalMode("create");
  }

  function handleEditJob(job: any) {
    // Parse schedule into form fields
    const scheduleFields = scheduleToFormFields(job.schedule);
    setModalInitialData({
      name: job.name,
      description: job.description ?? "",
      enabled: job.enabled,
      ...scheduleFields,
    });
    setModalJobId(job._id);
    setModalMode("edit");
  }

  function handleDuplicateJob(job: any) {
    const scheduleFields = scheduleToFormFields(job.schedule);
    setModalInitialData({
      name: `${job.name} (copy)`,
      description: job.description ?? "",
      enabled: false, // Start disabled for safety
      ...scheduleFields,
    });
    setModalJobId(undefined);
    setModalMode("create");
  }

  function closeModal() {
    setModalMode(null);
    setModalInitialData(undefined);
    setModalJobId(undefined);
  }

  // Keep selectedJob in sync with live Convex data
  const liveJob = view.type === "job" && jobs
    ? jobs.find((j: any) => j._id === view.jobId) ?? selectedJob
    : null;

  return (
    <Layout>
      <div className="px-4 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-8 max-w-5xl">
        <AnimatePresence mode="wait">
          {view.type === "dashboard" && (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              {jobs === undefined ? (
                <div className="space-y-4 mt-8">
                  {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-20 rounded-2xl" />)}
                </div>
              ) : (
                <DashboardView
                  jobs={jobs}
                  stats={stats}
                  onSelectJob={handleSelectJob}
                  onNewJob={handleNewJob}
                />
              )}
            </motion.div>
          )}

          {view.type === "job" && liveJob && (
            <motion.div
              key={`job-${view.jobId}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <JobDetailView
                job={liveJob}
                onBack={handleBack}
                onEditJob={handleEditJob}
                onDuplicateJob={handleDuplicateJob}
                onShowToast={showToast}
              />
            </motion.div>
          )}

          {view.type === "job" && !liveJob && (
            <motion.div
              key="loading-job"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex items-center justify-center py-24"
            >
              <Loader2 className="w-6 h-6 animate-spin text-muted/40" />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Create/Edit Modal */}
      <AnimatePresence>
        {modalMode && (
          <CronJobModal
            key={modalMode === "edit" ? `edit-${modalJobId}` : "create"}
            mode={modalMode}
            initialData={modalInitialData}
            jobId={modalJobId}
            onClose={closeModal}
            onSuccess={(msg) => showToast(msg, "success")}
            onError={(msg) => showToast(msg, "error")}
          />
        )}
      </AnimatePresence>

      {/* Toast Container */}
      <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-2 pointer-events-none">
        <AnimatePresence>
          {toasts.map((toast) => (
            <div key={toast.id} className="pointer-events-auto">
              <Toast toast={toast} onDismiss={() => dismissToast(toast.id)} />
            </div>
          ))}
        </AnimatePresence>
      </div>
    </Layout>
  );
}
