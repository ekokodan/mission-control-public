import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import Layout from "../components/Layout";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FolderOpen,
  Play,
  Pause,
  Lock,
  Check,
  Plus,
  X,
  Pencil,
  AlertCircle,
  Zap,
} from "lucide-react";

type StatusFilter = "all" | "active" | "paused" | "blocked" | "completed";

const easing = [0.16, 1, 0.3, 1] as const;

const STATUS_FILTERS: { id: StatusFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "active", label: "Active" },
  { id: "paused", label: "Paused" },
  { id: "blocked", label: "Blocked" },
  { id: "completed", label: "Completed" },
];

const statusBadgeClass: Record<string, string> = {
  active: "bg-green/20 text-green border-green/30",
  paused: "bg-yellow/20 text-yellow border-yellow/30",
  blocked: "bg-red/20 text-red border-red/30",
  completed: "bg-white/10 text-white/40 border-white/10",
};

const colorDot: Record<string, string> = {
  blue: "bg-blue",
  purple: "bg-purple",
  pink: "bg-pink",
  cyan: "bg-cyan",
  orange: "bg-orange",
  green: "bg-green",
  red: "bg-red",
  yellow: "bg-yellow",
};

const colorGlow: Record<string, string> = {
  blue: "hover:shadow-lg hover:shadow-blue/10 hover:border-blue/30",
  purple: "hover:shadow-lg hover:shadow-purple/10 hover:border-purple/30",
  pink: "hover:shadow-lg hover:shadow-pink/10 hover:border-pink/30",
  cyan: "hover:shadow-lg hover:shadow-cyan/10 hover:border-cyan/30",
  orange: "hover:shadow-lg hover:shadow-orange/10 hover:border-orange/30",
  green: "hover:shadow-lg hover:shadow-green/10 hover:border-green/30",
  red: "hover:shadow-lg hover:shadow-red/10 hover:border-red/30",
  yellow: "hover:shadow-lg hover:shadow-yellow/10 hover:border-yellow/30",
};

function StatusIcon({ status }: { status: string }) {
  switch (status) {
    case "active": return <Play className="w-3.5 h-3.5" />;
    case "paused": return <Pause className="w-3.5 h-3.5" />;
    case "blocked": return <Lock className="w-3.5 h-3.5" />;
    case "completed": return <Check className="w-3.5 h-3.5" />;
    default: return null;
  }
}

function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`flex items-center gap-1.5 px-2.5 py-1 border rounded-full text-xs font-medium ${statusBadgeClass[status] || statusBadgeClass.active}`}>
      <StatusIcon status={status} />
      {status}
    </span>
  );
}

interface EditState {
  status: string;
  nextAction: string;
  blockedBy: string;
  name: string;
  description: string;
}

function ProjectCard({ project }: { project: any }) {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<EditState>({
    status: project.status,
    nextAction: project.nextAction || "",
    blockedBy: project.blockedBy || "",
    name: project.name,
    description: project.description || "",
  });
  const updateProject = useMutation(api.projects.update);

  const handleSave = async () => {
    await updateProject({
      id: project._id,
      status: form.status as any,
      nextAction: form.nextAction || undefined,
      blockedBy: form.blockedBy || undefined,
      name: form.name,
      description: form.description || undefined,
    });
    setEditing(false);
  };

  const handleCancel = () => {
    setForm({
      status: project.status,
      nextAction: project.nextAction || "",
      blockedBy: project.blockedBy || "",
      name: project.name,
      description: project.description || "",
    });
    setEditing(false);
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8, scale: 0.98 }}
      transition={{ duration: 0.4, ease: easing }}
      className={`bg-white/[0.03] border border-white/[0.06] backdrop-blur rounded-2xl transition-all ${
        colorGlow[project.color] || colorGlow.blue
      }`}
    >
      <div className="p-6">
        {/* Top row */}
        <div className="flex items-start justify-between mb-3 gap-4">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <div className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${colorDot[project.color] || colorDot.blue}`} />
            <h3 className="font-bold text-xl text-white/90 leading-tight truncate">{project.name}</h3>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <StatusBadge status={project.status} />
            <button
              onClick={() => setEditing(!editing)}
              className="p-1.5 rounded-lg text-muted hover:text-white/70 hover:bg-white/[0.05] transition-all"
              title="Edit project"
            >
              <Pencil className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Description */}
        {project.description && !editing && (
          <p className="text-sm text-white/50 mb-4 leading-relaxed">
            {project.description}
          </p>
        )}

        {/* Next Action highlight */}
        {project.nextAction && !editing && (
          <div className="flex items-start gap-2 mb-3 px-3 py-2 bg-blue/[0.08] border border-blue/[0.15] rounded-xl">
            <Zap className="w-3.5 h-3.5 text-blue flex-shrink-0 mt-0.5" />
            <p className="text-sm text-blue/90 font-medium leading-snug">{project.nextAction}</p>
          </div>
        )}

        {/* Blocked By warning */}
        {project.blockedBy && !editing && (
          <div className="flex items-start gap-2 mb-3 px-3 py-2 bg-red/[0.08] border border-red/[0.15] rounded-xl">
            <AlertCircle className="w-3.5 h-3.5 text-red flex-shrink-0 mt-0.5" />
            <p className="text-sm text-red/90 leading-snug">Blocked by: {project.blockedBy}</p>
          </div>
        )}

        {/* Inline Edit Form */}
        <AnimatePresence>
          {editing && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25, ease: easing }}
              className="overflow-hidden"
            >
              <div className="space-y-3 pt-2 border-t border-white/[0.06]">
                {/* Name */}
                <div>
                  <label className="text-xs text-muted font-mono uppercase tracking-wider mb-1 block">Name</label>
                  <input
                    value={form.name}
                    onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                    className="w-full px-3 py-2 bg-white/[0.04] border border-white/[0.08] rounded-xl text-sm text-white/80 focus:outline-none focus:border-blue/40 transition-colors"
                  />
                </div>

                {/* Description */}
                <div>
                  <label className="text-xs text-muted font-mono uppercase tracking-wider mb-1 block">Description</label>
                  <textarea
                    value={form.description}
                    onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                    rows={2}
                    className="w-full px-3 py-2 bg-white/[0.04] border border-white/[0.08] rounded-xl text-sm text-white/80 focus:outline-none focus:border-blue/40 transition-colors resize-none"
                  />
                </div>

                {/* Status */}
                <div>
                  <label className="text-xs text-muted font-mono uppercase tracking-wider mb-1 block">Status</label>
                  <select
                    value={form.status}
                    onChange={e => setForm(f => ({ ...f, status: e.target.value }))}
                    className="w-full px-3 py-2 bg-white/[0.04] border border-white/[0.08] rounded-xl text-sm text-white/80 focus:outline-none focus:border-blue/40 transition-colors"
                  >
                    <option value="active">Active</option>
                    <option value="paused">Paused</option>
                    <option value="blocked">Blocked</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>

                {/* Next Action */}
                <div>
                  <label className="text-xs text-muted font-mono uppercase tracking-wider mb-1 block">Next Action</label>
                  <input
                    value={form.nextAction}
                    onChange={e => setForm(f => ({ ...f, nextAction: e.target.value }))}
                    placeholder="What's the next concrete step?"
                    className="w-full px-3 py-2 bg-white/[0.04] border border-white/[0.08] rounded-xl text-sm text-white/80 placeholder-white/20 focus:outline-none focus:border-blue/40 transition-colors"
                  />
                </div>

                {/* Blocked By */}
                <div>
                  <label className="text-xs text-muted font-mono uppercase tracking-wider mb-1 block">Blocked By</label>
                  <input
                    value={form.blockedBy}
                    onChange={e => setForm(f => ({ ...f, blockedBy: e.target.value }))}
                    placeholder="What's blocking this? (leave blank if not blocked)"
                    className="w-full px-3 py-2 bg-white/[0.04] border border-white/[0.08] rounded-xl text-sm text-white/80 placeholder-white/20 focus:outline-none focus:border-blue/40 transition-colors"
                  />
                </div>

                {/* Actions */}
                <div className="flex gap-2 pt-1">
                  <button
                    onClick={handleSave}
                    className="flex-1 py-2 bg-blue/20 border border-blue/30 text-blue text-sm font-medium rounded-xl hover:bg-blue/30 transition-colors"
                  >
                    Save
                  </button>
                  <button
                    onClick={handleCancel}
                    className="px-4 py-2 bg-white/[0.04] border border-white/[0.08] text-white/50 text-sm rounded-xl hover:bg-white/[0.07] transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

function AddProjectForm({ onClose }: { onClose: () => void }) {
  const createProject = useMutation(api.projects.create);
  const [form, setForm] = useState({
    name: "",
    description: "",
    status: "active" as "active" | "paused" | "blocked" | "completed",
    color: "blue",
    nextAction: "",
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    setLoading(true);
    try {
      await createProject({
        name: form.name.trim(),
        description: form.description.trim() || undefined,
        status: form.status,
        color: form.color,
        nextAction: form.nextAction.trim() || undefined,
      });
      onClose();
    } finally {
      setLoading(false);
    }
  };

  const COLORS = ["blue", "purple", "pink", "cyan", "orange", "green", "red", "yellow"];

  return (
    <motion.div
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.3, ease: easing }}
      className="bg-white/[0.03] border border-white/[0.08] backdrop-blur rounded-2xl p-6"
    >
      <div className="flex items-center justify-between mb-5">
        <h3 className="font-semibold text-white/90">New Project</h3>
        <button onClick={onClose} className="p-1.5 text-muted hover:text-white/70 rounded-lg hover:bg-white/[0.05] transition-all">
          <X className="w-4 h-4" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Name */}
        <div>
          <label className="text-xs text-muted font-mono uppercase tracking-wider mb-1 block">Project Name *</label>
          <input
            autoFocus
            value={form.name}
            onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
            placeholder="e.g. Mission Control v2"
            className="w-full px-3 py-2.5 bg-white/[0.04] border border-white/[0.08] rounded-xl text-sm text-white/80 placeholder-white/20 focus:outline-none focus:border-blue/40 transition-colors"
            required
          />
        </div>

        {/* Description */}
        <div>
          <label className="text-xs text-muted font-mono uppercase tracking-wider mb-1 block">Description</label>
          <textarea
            value={form.description}
            onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
            placeholder="What is this project about?"
            rows={2}
            className="w-full px-3 py-2.5 bg-white/[0.04] border border-white/[0.08] rounded-xl text-sm text-white/80 placeholder-white/20 focus:outline-none focus:border-blue/40 transition-colors resize-none"
          />
        </div>

        {/* Status + Color row */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-muted font-mono uppercase tracking-wider mb-1 block">Status</label>
            <select
              value={form.status}
              onChange={e => setForm(f => ({ ...f, status: e.target.value as any }))}
              className="w-full px-3 py-2.5 bg-white/[0.04] border border-white/[0.08] rounded-xl text-sm text-white/80 focus:outline-none focus:border-blue/40 transition-colors"
            >
              <option value="active">Active</option>
              <option value="paused">Paused</option>
              <option value="blocked">Blocked</option>
              <option value="completed">Completed</option>
            </select>
          </div>

          <div>
            <label className="text-xs text-muted font-mono uppercase tracking-wider mb-1 block">Color</label>
            <div className="flex gap-1.5 flex-wrap mt-1">
              {COLORS.map(c => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setForm(f => ({ ...f, color: c }))}
                  className={`w-5 h-5 rounded-full transition-all ${colorDot[c] || "bg-blue"} ${
                    form.color === c ? "ring-2 ring-white/40 ring-offset-1 ring-offset-black scale-110" : "opacity-60 hover:opacity-100"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Next Action */}
        <div>
          <label className="text-xs text-muted font-mono uppercase tracking-wider mb-1 block">First Next Action</label>
          <input
            value={form.nextAction}
            onChange={e => setForm(f => ({ ...f, nextAction: e.target.value }))}
            placeholder="What's the first concrete step?"
            className="w-full px-3 py-2.5 bg-white/[0.04] border border-white/[0.08] rounded-xl text-sm text-white/80 placeholder-white/20 focus:outline-none focus:border-blue/40 transition-colors"
          />
        </div>

        <div className="flex gap-2 pt-1">
          <button
            type="submit"
            disabled={loading || !form.name.trim()}
            className="flex-1 py-2.5 bg-blue/20 border border-blue/30 text-blue text-sm font-medium rounded-xl hover:bg-blue/30 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {loading ? "Creating..." : "Create Project"}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 bg-white/[0.04] border border-white/[0.08] text-white/50 text-sm rounded-xl hover:bg-white/[0.07] transition-colors"
          >
            Cancel
          </button>
        </div>
      </form>
    </motion.div>
  );
}

export default function Projects() {
  const projects = useQuery(api.projects.list);
  const stats = useQuery(api.projects.stats);

  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [showAddForm, setShowAddForm] = useState(false);

  const filteredProjects = (projects ?? []).filter(p =>
    statusFilter === "all" ? true : p.status === statusFilter
  );

  return (
    <Layout>
      <div className="px-4 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-8 space-y-6">
        {/* Page Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: easing }}
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-1">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue to-purple flex items-center justify-center shrink-0">
                <FolderOpen className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="font-bold text-xl sm:text-2xl text-white">Projects & Ventures</h1>
                <p className="text-muted text-sm font-mono">
                  {stats?.active ?? 0} active · {stats?.total ?? 0} total
                </p>
              </div>
            </div>
            <button
              onClick={() => setShowAddForm(v => !v)}
              className="flex items-center gap-2 px-4 py-2.5 bg-blue/20 border border-blue/30 text-blue text-sm font-medium rounded-xl hover:bg-blue/30 transition-all self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" />
              New Project
            </button>
          </div>
        </motion.div>

        {/* Stats Bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.08, ease: easing }}
          className="grid grid-cols-2 sm:grid-cols-4 gap-4"
        >
          {[
            { label: "Active", value: stats?.active ?? 0, color: "text-green" },
            { label: "Paused", value: stats?.paused ?? 0, color: "text-yellow" },
            { label: "Blocked", value: stats?.blocked ?? 0, color: "text-red" },
            { label: "Completed", value: stats?.completed ?? 0, color: "text-white/30" },
          ].map(s => (
            <div key={s.label} className="p-4 bg-white/[0.03] border border-white/[0.06] rounded-2xl">
              <p className="text-xs text-muted mb-1 font-mono uppercase tracking-wider">{s.label}</p>
              <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
            </div>
          ))}
        </motion.div>

        {/* Status Filter Pills */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.12, ease: easing }}
          className="flex gap-2 flex-wrap"
        >
          {STATUS_FILTERS.map(f => (
            <button
              key={f.id}
              onClick={() => setStatusFilter(f.id)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all border ${
                statusFilter === f.id
                  ? "bg-blue/20 text-blue border-blue/30"
                  : "bg-white/[0.03] text-muted border-white/[0.06] hover:text-white/60 hover:border-white/[0.1]"
              }`}
            >
              {f.label}
              {f.id !== "all" && (
                <span className="ml-1.5 text-xs opacity-60">
                  {stats?.[f.id as keyof typeof stats] ?? 0}
                </span>
              )}
            </button>
          ))}
        </motion.div>

        {/* Add Project Form */}
        <AnimatePresence>
          {showAddForm && (
            <AddProjectForm onClose={() => setShowAddForm(false)} />
          )}
        </AnimatePresence>

        {/* Project Cards */}
        <AnimatePresence mode="popLayout">
          {projects === undefined ? (
            /* Skeleton loading */
            <motion.div
              key="skeleton"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-4"
            >
              {[1, 2, 3].map(i => (
                <div key={i} className="h-32 bg-white/[0.02] border border-white/[0.04] rounded-2xl animate-pulse" />
              ))}
            </motion.div>
          ) : filteredProjects.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-center py-20 text-muted"
            >
              <FolderOpen className="w-12 h-12 mx-auto mb-3 opacity-20" />
              <p className="text-white/30 mb-1">
                {statusFilter === "all" ? "No projects yet" : `No ${statusFilter} projects`}
              </p>
              {statusFilter === "all" && (
                <button
                  onClick={() => setShowAddForm(true)}
                  className="text-sm text-blue/70 hover:text-blue underline mt-2"
                >
                  Create your first project
                </button>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="list"
              className="space-y-4"
              initial="hidden"
              animate="visible"
              variants={{
                visible: { transition: { staggerChildren: 0.05 } },
              }}
            >
              {filteredProjects.map(project => (
                <ProjectCard key={project._id} project={project} />
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Layout>
  );
}
