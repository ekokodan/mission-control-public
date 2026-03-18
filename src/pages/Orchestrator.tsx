/**
 * Orchestrator.tsx — Premium Pipeline Dashboard
 * Redesigned with zen minimalist aesthetic
 */

import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import Layout from "../components/Layout";
import { formatDistanceToNow } from "date-fns";
import { useState } from "react";
import { motion } from "framer-motion";
import { GitBranch, Clock, CheckCircle2, XCircle, Pause, Play, ChevronDown, ChevronUp } from "lucide-react";

const easing = [0.16, 1, 0.3, 1] as const;

function PipelineCard({ pipeline, onToggle }: { pipeline: any; onToggle: () => void }) {
  const [expanded, setExpanded] = useState(false);

  const triggerIcons: Record<string, string> = {
    "agent-output": "🔗",
    schedule: "⏰",
    manual: "👆",
    threshold: "📊",
    event: "⚡",
  };

  const triggerType = pipeline.trigger?.split(":")[0] || "manual";

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: easing }}
      className={`rounded-2xl border transition-all duration-300 ${
        pipeline.enabled
          ? "bg-surface/80 backdrop-blur-xl border-border hover:border-purple/40"
          : "bg-surface/40 border-border/50 opacity-60"
      }`}
    >
      <div className="p-5">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <span className="text-2xl">{triggerIcons[triggerType] || "🔮"}</span>
            <div>
              <h3 className="font-semibold text-white/90 text-lg">{pipeline.name}</h3>
              <p className="text-xs text-muted font-mono">{pipeline.pipelineId}</p>
            </div>
          </div>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggle();
            }}
            className={`px-4 py-2 rounded-xl text-xs font-mono font-medium tracking-wider uppercase transition-all ${
              pipeline.enabled
                ? "bg-green/20 text-green hover:bg-green/30 border border-green/30"
                : "bg-surface-light text-muted hover:bg-surface border border-border"
            }`}
          >
            {pipeline.enabled ? "Enabled" : "Disabled"}
          </button>
        </div>

        {/* Description */}
        <p className="text-sm text-white/70 leading-relaxed mb-4">{pipeline.description}</p>

        {/* Pipeline Flow Visualization */}
        <div className="flex items-center gap-2 mb-4 overflow-x-auto pb-2">
          {pipeline.steps?.map((step: any, i: number) => (
            <div key={step.id} className="flex items-center gap-2 flex-shrink-0">
              <div className="bg-surface-light border border-border rounded-xl px-3 py-2 hover:border-blue/30 transition-all">
                <p className="text-[10px] text-muted uppercase tracking-wider font-mono">{step.action}</p>
                <p className="text-xs text-white/80 mt-0.5 whitespace-nowrap font-mono">{step.description}</p>
              </div>
              {i < (pipeline.steps?.length || 0) - 1 && (
                <span className="text-purple text-lg flex-shrink-0">→</span>
              )}
            </div>
          ))}
        </div>

        {/* Stats Row */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4 text-xs text-muted font-mono">
            <span>
              Trigger: <span className="text-white/70">{pipeline.trigger}</span>
            </span>
            <span>
              Runs: <span className="text-white/70">{pipeline.runCount}</span>
            </span>
            {pipeline.sourceAgent && (
              <span>
                From: <span className="text-blue">{pipeline.sourceAgent}</span>
              </span>
            )}
            {pipeline.targetAgent && (
              <span>
                To: <span className="text-green">{pipeline.targetAgent}</span>
              </span>
            )}
          </div>
          {pipeline.lastRun && (
            <span className="text-xs text-muted font-mono">
              Last: {formatDistanceToNow(pipeline.lastRun, { addSuffix: true })}
            </span>
          )}
        </div>
      </div>

      {/* Expanded: Step Details */}
      {expanded && (
        <div className="border-t border-border/50 p-5 bg-surface-light/50">
          <h4 className="text-xs font-medium text-muted uppercase tracking-wider mb-3 font-mono">
            Pipeline Steps
          </h4>
          <div className="space-y-3">
            {pipeline.steps?.map((step: any, i: number) => (
              <div key={step.id} className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-purple/20 text-purple flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5 font-mono">
                  {i + 1}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-white/90">{step.description}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-lg bg-surface text-muted font-mono">
                      {step.action}
                    </span>
                  </div>
                  <p className="text-xs text-muted mt-1 font-mono">ID: {step.id}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Click to expand */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full py-3 text-xs text-muted hover:text-white/70 transition-colors border-t border-border/50 flex items-center justify-center gap-2 font-mono tracking-wider uppercase"
      >
        {expanded ? (
          <>
            <ChevronUp size={14} /> Collapse
          </>
        ) : (
          <>
            <ChevronDown size={14} /> Show step details
          </>
        )}
      </button>
    </motion.div>
  );
}

function RunCard({ run }: { run: any }) {
  const statusColors: Record<string, { bg: string; text: string; border: string; icon: JSX.Element }> = {
    running: {
      bg: "bg-blue/20",
      text: "text-blue",
      border: "border-blue/30",
      icon: <Play size={12} />,
    },
    completed: {
      bg: "bg-green/20",
      text: "text-green",
      border: "border-green/30",
      icon: <CheckCircle2 size={12} />,
    },
    failed: {
      bg: "bg-red/20",
      text: "text-red",
      border: "border-red/30",
      icon: <XCircle size={12} />,
    },
    "awaiting-approval": {
      bg: "bg-orange/20",
      text: "text-orange",
      border: "border-orange/30",
      icon: <Pause size={12} />,
    },
  };

  const config = statusColors[run.status] || statusColors.running;

  return (
    <motion.div
      initial={{ opacity: 0, x: 10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3, ease: easing }}
      className="bg-surface/80 backdrop-blur-xl rounded-xl p-4 border border-border hover:border-border-light transition-all"
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-lg">{run.status === "running" ? "⏳" : run.status === "completed" ? "✅" : run.status === "failed" ? "❌" : "⏸️"}</span>
          <span className="font-medium text-white/90 text-sm">{run.pipelineName}</span>
        </div>
        <span
          className={`px-3 py-1.5 rounded-xl text-[10px] font-mono font-medium uppercase tracking-wider border ${config.bg} ${config.text} ${config.border} flex items-center gap-1.5`}
        >
          {config.icon}
          {run.status}
        </span>
      </div>
      <div className="flex items-center gap-4 text-xs text-muted font-mono mb-3">
        <span>Trigger: {run.trigger}</span>
        {run.context?.student && (
          <span>
            Student: <span className="text-white/70">{run.context.student}</span>
          </span>
        )}
        {run.context?.initiatedBy && (
          <span>
            By: <span className="text-purple">{run.context.initiatedBy}</span>
          </span>
        )}
        <span>{formatDistanceToNow(run.startedAt, { addSuffix: true })}</span>
      </div>
      {/* Step progress */}
      <div className="flex gap-1">
        {run.steps?.map((step: any, i: number) => {
          const colors: Record<string, string> = {
            completed: "bg-green",
            running: "bg-blue animate-pulse",
            pending: "bg-surface-light",
            failed: "bg-red",
            skipped: "bg-muted/30",
          };
          return (
            <div
              key={i}
              className={`h-1.5 flex-1 rounded-full ${colors[step.status] || colors.pending}`}
              title={`${step.id}: ${step.status}`}
            />
          );
        })}
      </div>
    </motion.div>
  );
}

export default function Orchestrator() {
  const pipelines = useQuery(api.orchestrator.listPipelines);
  const runs = useQuery(api.orchestrator.listRuns, { limit: 20 });
  const stats = useQuery(api.orchestrator.stats);

  return (
    <Layout>
      <div className="min-h-screen bg-bg">
        {/* Ambient glow */}
        <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[600px] bg-purple/[0.02] rounded-full blur-[200px] pointer-events-none" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-12 space-y-8">
          {/* Header */}
          <motion.header
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: easing }}
          >
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white/90 tracking-tight mb-2 flex items-center gap-3">
              <GitBranch className="w-8 h-8 sm:w-10 sm:h-10 text-purple" />
              Pipeline & Orchestration
            </h1>
            <p className="text-muted font-mono text-sm tracking-wider uppercase">
              {stats?.totalPipelines ?? 0} pipelines · {stats?.enabledPipelines ?? 0} active
            </p>
          </motion.header>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1, ease: easing }}
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4"
          >
            <div className="bg-gradient-to-br from-purple/20 to-pink/20 rounded-2xl p-5 border border-purple/30">
              <div className="text-3xl font-bold text-white/90 mb-1">{stats?.totalPipelines || 0}</div>
              <div className="text-sm text-purple font-mono tracking-wider uppercase">Pipelines</div>
            </div>
            <div className="bg-gradient-to-br from-green/20 to-emerald/20 rounded-2xl p-5 border border-green/30">
              <div className="text-3xl font-bold text-white/90 mb-1">{stats?.enabledPipelines || 0}</div>
              <div className="text-sm text-green font-mono tracking-wider uppercase">Active</div>
            </div>
            <div className="bg-gradient-to-br from-blue/20 to-cyan/20 rounded-2xl p-5 border border-blue/30">
              <div className="text-3xl font-bold text-white/90 mb-1">{stats?.runsToday || 0}</div>
              <div className="text-sm text-blue font-mono tracking-wider uppercase">Runs Today</div>
            </div>
            <div className="bg-gradient-to-br from-orange/20 to-red/20 rounded-2xl p-5 border border-orange/30">
              <div className="text-3xl font-bold text-white/90 mb-1">{stats?.awaitingApproval || 0}</div>
              <div className="text-sm text-orange font-mono tracking-wider uppercase">Awaiting</div>
            </div>
            <div className="bg-gradient-to-br from-red/20 to-pink/20 rounded-2xl p-5 border border-red/30">
              <div className="text-3xl font-bold text-white/90 mb-1">{stats?.failedToday || 0}</div>
              <div className="text-sm text-red font-mono tracking-wider uppercase">Failed Today</div>
            </div>
          </motion.div>

          {/* Two Column Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Pipelines */}
            <div className="lg:col-span-2 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-mono text-xs tracking-wider uppercase text-muted">Pipelines</h2>
                <span className="text-xs text-muted font-mono">{pipelines?.length || 0} defined</span>
              </div>
              {!pipelines || pipelines.length === 0 ? (
                <div className="text-center py-24">
                  <p className="text-6xl mb-4">🔗</p>
                  <p className="text-white/70 text-lg mb-2">No pipelines registered yet</p>
                  <p className="text-xs text-muted font-mono">Pipelines will appear here once synced</p>
                </div>
              ) : (
                pipelines.map((p) => <PipelineCard key={p._id} pipeline={p} onToggle={() => {}} />)
              )}
            </div>

            {/* Recent Runs */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-mono text-xs tracking-wider uppercase text-muted">Recent Runs</h2>
                <span className="text-xs text-muted font-mono">{stats?.totalRuns || 0} total</span>
              </div>
              {!runs || runs.length === 0 ? (
                <div className="text-center py-24">
                  <p className="text-6xl mb-4">⏳</p>
                  <p className="text-white/70 text-lg mb-2">No pipeline runs yet</p>
                  <p className="text-xs text-muted font-mono">Runs will appear as pipelines execute</p>
                </div>
              ) : (
                runs.map((r) => <RunCard key={r._id} run={r} />)
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
