/**
 * MonthlyRetro.tsx — Monthly Retrospective
 * Ported to Mission Control with Convex backend
 */

import React, { useMemo } from "react";
import { motion } from "framer-motion";
import { TrendingUp, TrendingDown, Minus, Target, Zap, Award } from "lucide-react";
import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { formatMonth, DOMAIN_COLORS } from "../../types/braindump";
import type { MonthlyReport } from "../../types/braindump";

interface MonthlyRetroProps {
  month: string;
}

const easing = [0.16, 1, 0.3, 1] as const;

const ScoreCardStat: React.FC<{ label: string; value: number; delay?: number }> = ({ label, value, delay = 0 }) => (
  <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5, delay, ease: easing }}
    className="bg-surface-light border border-border rounded-[20px] p-6 text-center">
    <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ duration: 0.6, delay: delay + 0.2, ease: easing }}
      className="text-5xl font-bold text-white/90 mb-2">{value}</motion.div>
    <div className="text-xs tracking-wider uppercase text-muted font-mono">{label}</div>
  </motion.div>
);

const AlignmentBar: React.FC<{ label: string; domains: Record<string, number>; delay?: number }> = ({ label, domains, delay = 0 }) => {
  const sortedDomains = Object.entries(domains).sort((a, b) => b[1] - a[1]).filter(([, count]) => count > 0);
  const total = sortedDomains.reduce((sum, [, count]) => sum + count, 0);
  return (
    <div className="space-y-2">
      <span className="text-[8px] tracking-[0.15em] uppercase opacity-40 font-mono">{label}</span>
      <div className="flex h-4 w-full rounded-full overflow-hidden bg-white/[0.03]">
        {sortedDomains.map(([domain, count], index) => {
          const percentage = (count / total) * 100;
          return (
            <motion.div key={domain} className="h-full relative group"
              style={{ backgroundColor: DOMAIN_COLORS[domain] || "#94A3B8" }}
              initial={{ width: 0 }} animate={{ width: `${percentage}%` }}
              transition={{ duration: 0.8, delay: delay + index * 0.05, ease: easing }}>
              <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-10">
                <div className="bg-surface border border-border px-2 py-1 rounded-lg text-[10px] text-white/80 font-mono">{domain}: {count}</div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

const VelocitySparkline: React.FC<{ weeklyVelocity: number[]; delay?: number }> = ({ weeklyVelocity, delay = 0 }) => {
  const max = Math.max(...weeklyVelocity);
  const points = weeklyVelocity.map((val, i) => `${(i / (weeklyVelocity.length - 1)) * 100},${100 - (val / max) * 80}`).join(" ");
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay, ease: easing }}
      className="bg-surface-light border border-border rounded-[20px] p-6">
      <h4 className="text-xs tracking-wider uppercase font-semibold text-muted mb-4 font-mono flex items-center gap-2">
        <Zap size={14} className="text-blue" />Weekly Velocity
      </h4>
      <div className="relative h-24">
        <svg viewBox="0 0 100 100" className="w-full h-full" preserveAspectRatio="none">
          <line x1="0" y1="20" x2="100" y2="20" stroke="rgba(255,255,255,0.05)" strokeWidth="0.5" />
          <line x1="0" y1="50" x2="100" y2="50" stroke="rgba(255,255,255,0.05)" strokeWidth="0.5" />
          <line x1="0" y1="80" x2="100" y2="80" stroke="rgba(255,255,255,0.05)" strokeWidth="0.5" />
          <motion.polyline points={points} fill="none" stroke="#4f7df3" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
            initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.2, delay: delay + 0.2, ease: easing }} />
          {weeklyVelocity.map((val, i) => (
            <motion.circle key={i} cx={(i / (weeklyVelocity.length - 1)) * 100} cy={100 - (val / max) * 80}
              r="2" fill="#4f7df3" initial={{ scale: 0 }} animate={{ scale: 1 }}
              transition={{ duration: 0.3, delay: delay + 0.3 + i * 0.05, ease: easing }} />
          ))}
        </svg>
      </div>
      <div className="flex justify-between mt-3 text-[10px] text-muted font-mono">
        <span>Week 1</span><span>Week 2</span><span>Week 3</span><span>Week 4</span>
      </div>
    </motion.div>
  );
};

const GoalProgressCard: React.FC<{ goal: { goalId: string; title: string; startPercent: number; endPercent: number }; delay?: number }> = ({ goal, delay = 0 }) => {
  const progress = goal.endPercent - goal.startPercent;
  const isPositive = progress > 0;
  return (
    <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4, delay, ease: easing }}
      className="flex items-center justify-between py-3 border-b border-border last:border-0">
      <div className="flex-1 min-w-0">
        <h5 className="text-sm text-white/80 font-medium mb-1">{goal.title}</h5>
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-muted font-mono">{goal.startPercent}% → {goal.endPercent}%</span>
          <span className={`text-[10px] font-mono font-semibold ${isPositive ? "text-emerald-400" : "text-muted"}`}>{isPositive ? "+" : ""}{progress}%</span>
        </div>
      </div>
      {isPositive ? <TrendingUp size={16} className="text-emerald-500/60" /> : <Minus size={16} className="text-white/20" />}
    </motion.div>
  );
};

const MomentumIndicator: React.FC<{ weeklyVelocity: number[]; delay?: number }> = ({ weeklyVelocity, delay = 0 }) => {
  const trend = useMemo(() => {
    if (weeklyVelocity.length < 2) return "steady";
    const recent = weeklyVelocity.slice(-2);
    const diff = recent[1] - recent[0];
    return diff > 2 ? "up" : diff < -2 ? "down" : "steady";
  }, [weeklyVelocity]);
  const config = { up: { icon: <TrendingUp size={20} />, text: "Momentum Building", color: "text-emerald-400", bg: "bg-emerald-500/10" },
    down: { icon: <TrendingDown size={20} />, text: "Momentum Slowing", color: "text-red-400", bg: "bg-red-500/10" },
    steady: { icon: <Minus size={20} />, text: "Steady Pace", color: "text-amber-400", bg: "bg-amber-500/10" } }[trend];
  return (
    <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5, delay, ease: easing }}
      className={`flex items-center gap-3 px-5 py-3 rounded-full border border-border ${config.bg}`}>
      <div className={config.color}>{config.icon}</div>
      <span className={`text-sm font-semibold ${config.color} font-mono`}>{config.text}</span>
    </motion.div>
  );
};

export const MonthlyRetro: React.FC<MonthlyRetroProps> = ({ month }) => {
  const reportData = useQuery(api.accomplishments.getMonthlyReport, { month });
  const report = reportData as MonthlyReport | null;

  if (!report) {
    return (
      <div className="text-center py-16">
        <Award size={48} className="text-white/10 mx-auto mb-4" />
        <p className="text-muted text-sm font-mono">No data available for {formatMonth(month)}</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-8">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: easing }} className="text-center">
        <h2 className="text-4xl font-bold text-white/95 mb-2">{formatMonth(month)} Retrospective</h2>
        <p className="text-muted text-sm font-mono">Your month in focus</p>
      </motion.div>

      <div className="grid grid-cols-2 gap-4">
        <ScoreCardStat label="Ideas Captured" value={report.ideasCaptured} delay={0.1} />
        <ScoreCardStat label="Ideas Acted On" value={report.ideasPromoted} delay={0.15} />
        <ScoreCardStat label="Goals Advanced" value={report.goalProgress.length} delay={0.2} />
        <ScoreCardStat label="Accomplishments" value={report.ideasCompleted} delay={0.25} />
      </div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.3, ease: easing }}
        className="bg-surface-light border border-border rounded-[24px] p-6">
        <h4 className="text-xs tracking-wider uppercase font-semibold text-muted mb-4 font-mono flex items-center gap-2">
          <Target size={14} className="text-blue" />Domain Focus
        </h4>
        <AlignmentBar label="Where Your Energy Went" domains={report.domainBreakdown} delay={0.35} />
      </motion.div>

      <VelocitySparkline weeklyVelocity={report.weeklyVelocity} delay={0.4} />

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.45, ease: easing }}
        className="bg-surface-light border border-border rounded-[24px] p-6">
        <h4 className="text-xs tracking-wider uppercase font-semibold text-muted mb-4 font-mono flex items-center gap-2">
          <Award size={14} className="text-blue" />Goal Progress
        </h4>
        <div>{report.goalProgress.map((goal, i) => <GoalProgressCard key={goal.goalId} goal={goal} delay={0.5 + i * 0.05} />)}</div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.55, ease: easing }}
        className="bg-blue/[0.06] border border-blue/20 rounded-[24px] p-6">
        <h4 className="text-xs tracking-wider uppercase font-semibold text-muted mb-4 font-mono">Patterns</h4>
        <div className="space-y-2">
          {report.topPatterns.map((pattern, i) => (
            <motion.p key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.6 + i * 0.05, ease: easing }} className="text-sm text-white/70 leading-relaxed">• {pattern}</motion.p>
          ))}
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.65, ease: easing }} className="flex justify-center">
        <MomentumIndicator weeklyVelocity={report.weeklyVelocity} delay={0.7} />
      </motion.div>
    </div>
  );
};
