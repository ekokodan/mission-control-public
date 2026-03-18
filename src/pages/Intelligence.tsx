/**
 * Intelligence.tsx — Sleek Intelligence Overview
 * Redesigned with premium zen aesthetic
 */

import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import Layout from "../components/Layout";
import { formatDistanceToNow } from "date-fns";
import { useState } from "react";
import { motion } from "framer-motion";
import { Brain, TrendingUp, AlertTriangle, Target, Activity } from "lucide-react";

const easing = [0.16, 1, 0.3, 1] as const;

function PredictionCard({ p }: { p: any }) {
  const typeConfig: Record<string, { icon: string; color: string; bg: string; border: string }> = {
    "struggle-forecast": {
      icon: "⚠️",
      color: "text-orange",
      bg: "bg-orange/10",
      border: "border-orange/30",
    },
    "engagement-alert": {
      icon: "📉",
      color: "text-red",
      bg: "bg-red/10",
      border: "border-red/30",
    },
    "readiness-signal": {
      icon: "🟢",
      color: "text-green",
      bg: "bg-green/10",
      border: "border-green/30",
    },
    "churn-risk": {
      icon: "🚨",
      color: "text-red",
      bg: "bg-red/10",
      border: "border-red/30",
    },
  };
  const cfg = typeConfig[p.type] || typeConfig["struggle-forecast"];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: easing }}
      className={`${cfg.bg} rounded-2xl p-5 border ${cfg.border} transition-all hover:scale-[1.01]`}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <span className="text-2xl">{cfg.icon}</span>
          <div>
            <span className="font-semibold text-white/90">{p.studentName}</span>
            <span className="text-muted text-xs ml-2 font-mono">{p.subject}</span>
          </div>
        </div>
        {/* Circular confidence */}
        <div className="relative w-12 h-12">
          <svg className="transform -rotate-90 w-12 h-12">
            <circle
              cx="24"
              cy="24"
              r="20"
              stroke="currentColor"
              strokeWidth="4"
              fill="none"
              className="text-surface-light"
            />
            <circle
              cx="24"
              cy="24"
              r="20"
              stroke="currentColor"
              strokeWidth="4"
              fill="none"
              strokeDasharray={`${(p.confidence / 100) * 125.6} 125.6`}
              className={
                p.confidence >= 75 ? "text-red" : p.confidence >= 50 ? "text-orange" : "text-muted"
              }
            />
          </svg>
          <span
            className={`absolute inset-0 flex items-center justify-center text-xs font-bold font-mono ${
              p.confidence >= 75 ? "text-red" : p.confidence >= 50 ? "text-orange" : "text-muted"
            }`}
          >
            {p.confidence}%
          </span>
        </div>
      </div>
      <p className="text-sm text-white/80 leading-relaxed mb-2">{p.prediction}</p>
      <p className="text-xs text-muted mb-3 font-mono">{p.reasoning}</p>
      <div className="flex items-center justify-between">
        <div className="bg-surface/50 rounded-xl px-3 py-1.5 text-xs text-green font-mono">
          💡 {p.actionSuggestion}
        </div>
        <span className="text-[10px] text-muted font-mono tracking-wider">
          {formatDistanceToNow(p.createdAt, { addSuffix: true })}
        </span>
      </div>
    </motion.div>
  );
}

function TopicNode({ topic, rank }: { topic: any; rank: number }) {
  const masteryColor = topic.avgMastery >= 70 ? "green" : topic.avgMastery >= 40 ? "orange" : "red";
  const bgColor = topic.avgMastery >= 70 ? "bg-green/20" : topic.avgMastery >= 40 ? "bg-orange/20" : "bg-red/20";
  const textColor = topic.avgMastery >= 70 ? "text-green" : topic.avgMastery >= 40 ? "text-orange" : "text-red";

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3, delay: rank * 0.05, ease: easing }}
      className="flex items-center gap-4 p-4 bg-surface/80 backdrop-blur-xl rounded-xl border border-border hover:border-border-light transition-all"
    >
      <div className={`w-10 h-10 rounded-xl ${bgColor} flex items-center justify-center ${textColor} font-bold text-sm`}>
        #{rank}
      </div>
      <div className="flex-1">
        <div className="flex items-center gap-2 mb-1">
          <span className="font-semibold text-white/90">{topic.name}</span>
          <span className="text-[10px] px-2 py-0.5 rounded-lg bg-surface text-muted font-mono">
            {topic.studentCount} students
          </span>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex-1 h-1.5 bg-surface-light rounded-full overflow-hidden max-w-[140px]">
            <div
              className={`h-full rounded-full ${
                masteryColor === "green"
                  ? "bg-green"
                  : masteryColor === "orange"
                  ? "bg-orange"
                  : "bg-red"
              }`}
              style={{ width: `${topic.avgMastery}%` }}
            />
          </div>
          <span className="text-xs text-muted font-mono">{topic.avgMastery}% mastery</span>
          <span className="text-xs text-red font-mono">{topic.struggleRate}% struggle</span>
        </div>
      </div>
    </motion.div>
  );
}

export default function Intelligence() {
  const predictions = useQuery(api.predictions.list, { unresolvedOnly: true });
  const predStats = useQuery(api.predictions.stats);
  const patterns = useQuery(api.knowledgeGraph.getPatterns);
  const [tab, setTab] = useState<"predictions" | "graph" | "patterns">("predictions");

  return (
    <Layout>
      <div className="min-h-screen bg-bg">
        {/* Ambient glow */}
        <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[600px] bg-purple/[0.02] rounded-full blur-[200px] pointer-events-none" />

        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-12 space-y-8">
          {/* Header */}
          <motion.header
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: easing }}
          >
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white/90 tracking-tight mb-2 flex items-center gap-3">
              <Brain className="w-8 h-8 sm:w-10 sm:h-10 text-purple" />
              Intelligence
            </h1>
            <p className="text-muted font-mono text-sm tracking-wider uppercase">
              Knowledge & Predictions
            </p>
          </motion.header>

          {/* Alert Banner */}
          {predStats && predStats.active > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1, ease: easing }}
              className="bg-gradient-to-r from-orange/10 to-red/10 rounded-2xl p-5 border border-orange/20 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
            >
              <div className="flex items-center gap-3">
                <AlertTriangle className="w-6 h-6 text-orange" />
                <div>
                  <span className="font-semibold text-white/90">{predStats.active} active predictions</span>
                  <span className="text-muted text-sm ml-2 font-mono">
                    across {predStats.studentsWithAlerts} students
                  </span>
                </div>
              </div>
              <div className="flex gap-4 text-sm font-mono">
                {predStats.byType.struggles > 0 && (
                  <span className="text-orange">⚠️ {predStats.byType.struggles} struggles</span>
                )}
                {predStats.byType.engagement > 0 && (
                  <span className="text-red">📉 {predStats.byType.engagement} engagement</span>
                )}
                {predStats.byType.churn > 0 && (
                  <span className="text-red">🚨 {predStats.byType.churn} churn risk</span>
                )}
                {predStats.byType.readiness > 0 && (
                  <span className="text-green">🟢 {predStats.byType.readiness} ready</span>
                )}
              </div>
            </motion.div>
          )}

          {/* Stats Grid */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15, ease: easing }}
            className="grid grid-cols-2 sm:grid-cols-4 gap-4"
          >
            <div className="bg-gradient-to-br from-blue/20 to-cyan/20 rounded-2xl p-5 border border-blue/30">
              <div className="text-3xl font-bold text-white/90 mb-1">{patterns?.totalEdges || 0}</div>
              <div className="text-sm text-blue font-mono tracking-wider uppercase">Knowledge Edges</div>
            </div>
            <div className="bg-gradient-to-br from-purple/20 to-pink/20 rounded-2xl p-5 border border-purple/30">
              <div className="text-3xl font-bold text-white/90 mb-1">{patterns?.totalSessions || 0}</div>
              <div className="text-sm text-purple font-mono tracking-wider uppercase">Sessions Tracked</div>
            </div>
            <div className="bg-gradient-to-br from-orange/20 to-red/20 rounded-2xl p-5 border border-orange/30">
              <div className="text-3xl font-bold text-white/90 mb-1">{predStats?.active || 0}</div>
              <div className="text-sm text-orange font-mono tracking-wider uppercase">Active Predictions</div>
            </div>
            <div className="bg-gradient-to-br from-red/20 to-pink/20 rounded-2xl p-5 border border-red/30">
              <div className="text-3xl font-bold text-white/90 mb-1">{predStats?.highConfidence || 0}</div>
              <div className="text-sm text-red font-mono tracking-wider uppercase">High Confidence</div>
            </div>
          </motion.div>

          {/* Tab Navigation */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.2, ease: easing }}
            className="flex items-center gap-1 p-1 bg-surface-light rounded-2xl border border-border w-full sm:w-fit overflow-x-auto"
          >
            {(["predictions", "graph", "patterns"] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`px-6 py-2.5 rounded-xl text-sm font-mono font-medium tracking-wider uppercase transition-all ${
                  tab === t
                    ? "bg-purple text-white shadow-lg shadow-purple/20"
                    : "text-muted hover:text-white/80"
                }`}
              >
                {t === "predictions" ? "⚡ Predictions" : t === "graph" ? "🔗 Graph" : "📊 Patterns"}
              </button>
            ))}
          </motion.div>

          {/* Predictions Tab */}
          {tab === "predictions" && (
            <div className="space-y-4">
              {!predictions || predictions.length === 0 ? (
                <div className="text-center py-24">
                  <p className="text-6xl mb-4">🔮</p>
                  <p className="text-lg text-white/70 mb-2">No active predictions yet</p>
                  <p className="text-sm text-muted font-mono">
                    Predictions will appear as session data flows through the Knowledge Graph
                  </p>
                </div>
              ) : (
                predictions.map((p) => <PredictionCard key={p._id} p={p} />)
              )}
            </div>
          )}

          {/* Knowledge Graph Tab */}
          {tab === "graph" && (
            <div className="space-y-6">
              <div className="bg-surface/80 backdrop-blur-xl rounded-2xl p-6 border border-border shadow-lg shadow-purple/5">
                <div className="flex items-center gap-2 mb-4">
                  <Activity className="w-5 h-5 text-blue" />
                  <h3 className="font-mono text-xs tracking-wider uppercase text-muted">
                    Student Learning Maps
                  </h3>
                </div>
                <p className="text-white/70 text-sm mb-5 leading-relaxed">
                  Each node represents a topic-student connection. Green = mastered, amber = developing, red
                  = struggling. As more sessions are tracked, the graph reveals which topics are universally
                  hard and which teaching methods work best.
                </p>
                <div className="grid grid-cols-2 gap-3">
                  {patterns?.atRiskStudents && patterns.atRiskStudents.length > 0 ? (
                    patterns.atRiskStudents.map((s: any, i: number) => (
                      <div
                        key={i}
                        className="flex items-center gap-3 p-3 bg-red/10 rounded-xl border border-red/20"
                      >
                        <span className="text-xl">📉</span>
                        <div>
                          <span className="font-semibold text-white/90 text-sm">{s.name}</span>
                          <span className="text-red text-xs ml-2 font-mono">
                            {s.decliningTopics} declining topics
                          </span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="col-span-2 text-center py-12">
                      <p className="text-5xl mb-3">🌱</p>
                      <p className="text-white/60">
                        Knowledge graph is empty — data will populate as sessions are evaluated
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Patterns Tab */}
          {tab === "patterns" && (
            <div className="space-y-6">
              <div className="bg-surface/80 backdrop-blur-xl rounded-2xl p-6 border border-border shadow-lg shadow-blue/5">
                <div className="flex items-center gap-2 mb-2">
                  <Target className="w-5 h-5 text-orange" />
                  <h3 className="font-mono text-xs tracking-wider uppercase text-muted">
                    Hardest Topics (Across All Students)
                  </h3>
                </div>
                <p className="text-muted text-xs mb-5 font-mono">
                  Topics ranked by average mastery — lowest first
                </p>
                <div className="space-y-3">
                  {patterns?.hardestTopics && patterns.hardestTopics.length > 0 ? (
                    patterns.hardestTopics.map((t: any, i: number) => (
                      <TopicNode key={i} topic={t} rank={i + 1} />
                    ))
                  ) : (
                    <div className="text-center py-12">
                      <p className="text-5xl mb-3">📊</p>
                      <p className="text-white/60">
                        No pattern data yet — topics will appear as learning edges are tracked
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
