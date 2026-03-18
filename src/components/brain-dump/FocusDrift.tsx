/**
 * FocusDrift.tsx — Focus Alignment Section
 * Ported to Mission Control with Convex backend
 */

import React, { useMemo } from "react";
import { motion } from "framer-motion";
import { Target, AlertCircle, TrendingUp } from "lucide-react";
import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import type { ProcessedThought } from "../../types/braindump";
import { DOMAIN_COLORS } from "../../types/braindump";

interface FocusDriftProps {
  thoughts: ProcessedThought[];
}

const easing = [0.16, 1, 0.3, 1] as const;

function getAlignmentColor(score: number) {
  if (score >= 70) return { ring: "stroke-emerald-500", text: "text-emerald-400", bg: "bg-emerald-500/10" };
  if (score >= 40) return { ring: "stroke-amber-500", text: "text-amber-400", bg: "bg-amber-500/10" };
  return { ring: "stroke-red-500", text: "text-red-400", bg: "bg-red-500/10" };
}

function getAlignmentMessage(score: number, misalignments: { domain: string; ideaPct: number; goalPct: number }[]): string | null {
  if (score >= 70) return null;
  if (misalignments.length === 0) return "Your ideas are distributed, but your goals need more focus.";
  const top = misalignments[0];
  const domain = top.domain.charAt(0).toUpperCase() + top.domain.slice(1);
  if (top.ideaPct > top.goalPct + 15) return `Your ideas are ${top.ideaPct}% ${domain} but your Q1 priority is elsewhere. Time to recalibrate?`;
  if (top.goalPct > top.ideaPct + 15) return `Your Q1 priority is ${domain} (${top.goalPct}%), but only ${top.ideaPct}% of ideas go there. Consider realigning.`;
  return "Your ideas don't fully align with your quarterly goals. Worth reflecting on.";
}

const AlignmentRing: React.FC<{ score: number }> = ({ score }) => {
  const colors = getAlignmentColor(score);
  const circumference = 2 * Math.PI * 45;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className="relative flex items-center justify-center">
      <svg width="120" height="120" className="transform -rotate-90">
        <circle cx="60" cy="60" r="45" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="8" />
        <motion.circle
          cx="60" cy="60" r="45" fill="none" className={colors.ring} strokeWidth="8" strokeLinecap="round"
          strokeDasharray={circumference} initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }} transition={{ duration: 1.2, ease: easing }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={`text-3xl font-bold ${colors.text}`}>{score}%</span>
        <span className="text-[10px] tracking-wider uppercase text-muted font-mono mt-1">Aligned</span>
      </div>
    </div>
  );
};

const DomainBar: React.FC<{ label: string; domains: Record<string, number> }> = ({ label, domains }) => {
  const sortedDomains = Object.entries(domains).sort((a, b) => b[1] - a[1]).filter(([, pct]) => pct > 0);

  return (
    <div className="space-y-2">
      <span className="text-[8px] tracking-[0.15em] uppercase opacity-40 font-mono">{label}</span>
      <div className="flex h-3 w-full rounded-full overflow-hidden bg-white/[0.03]">
        {sortedDomains.map(([domain, pct], index) => (
          <motion.div
            key={domain} className="h-full relative group"
            style={{ width: `${pct}%`, backgroundColor: DOMAIN_COLORS[domain] || "#94A3B8" }}
            initial={{ width: 0 }} animate={{ width: `${pct}%` }}
            transition={{ duration: 0.8, delay: index * 0.05, ease: easing }}
          >
            <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-10">
              <div className="bg-surface border border-border px-2 py-1 rounded-lg text-[10px] text-white/80 font-mono">
                {domain}: {Math.round(pct)}%
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export const FocusDrift: React.FC<FocusDriftProps> = ({ thoughts }) => {
  const alignment = useQuery(api.accomplishments.getGoalAlignment, { daysBack: 30 });

  // Fallback: compute client-side if Convex query returns null or thoughts are available
  const computedAlignment = useMemo(() => {
    if (alignment) return alignment;
    // Client-side fallback
    const thirtyDaysAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;
    const recentThoughts = thoughts.filter(t => t.timestamp >= thirtyDaysAgo);
    const ideaDomainCounts: Record<string, number> = {};
    let totalIdeas = 0;
    recentThoughts.forEach(t => { t.domains.forEach(d => { ideaDomainCounts[d] = (ideaDomainCounts[d] || 0) + 1; totalIdeas++; }); });
    const ideaDomains: Record<string, number> = {};
    Object.entries(ideaDomainCounts).forEach(([d, c]) => { ideaDomains[d] = totalIdeas > 0 ? (c / totalIdeas) * 100 : 0; });
    const goalDomains: Record<string, number> = { product: 30, thinkbridge: 40, content: 15, thinkfirst: 15 };
    const allDomains = new Set([...Object.keys(ideaDomains), ...Object.keys(goalDomains)]);
    let alignmentSum = 0;
    const misalignments: { domain: string; ideaPct: number; goalPct: number }[] = [];
    allDomains.forEach(domain => {
      const ideaPct = ideaDomains[domain] || 0;
      const goalPct = goalDomains[domain] || 0;
      const maxPct = Math.max(ideaPct, goalPct);
      const minPct = Math.min(ideaPct, goalPct);
      const domainAlignment = maxPct > 0 ? (minPct / maxPct) * 100 : 100;
      alignmentSum += domainAlignment * (Math.max(ideaPct, goalPct) / 100);
      if (Math.abs(ideaPct - goalPct) > 15) misalignments.push({ domain, ideaPct: Math.round(ideaPct), goalPct: Math.round(goalPct) });
    });
    return { goalDomains, ideaDomains, driftScore: Math.round(alignmentSum), misalignments: misalignments.sort((a, b) => Math.abs(b.ideaPct - b.goalPct) - Math.abs(a.ideaPct - a.goalPct)) };
  }, [alignment, thoughts]);

  const message = useMemo(() => getAlignmentMessage(computedAlignment.driftScore, computedAlignment.misalignments), [computedAlignment]);
  const colors = getAlignmentColor(computedAlignment.driftScore);

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: easing }}
      className="bg-surface rounded-[24px] p-8 border border-border">
      <div className="flex items-center gap-2 mb-6">
        <Target size={16} className="text-blue" />
        <h4 className="text-xs tracking-wider uppercase font-semibold text-muted font-mono">Focus Alignment</h4>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="flex flex-col items-center justify-center space-y-4">
          <AlignmentRing score={computedAlignment.driftScore} />
          <div className={`flex items-center gap-2 px-4 py-2 rounded-full ${colors.bg}`}>
            {computedAlignment.driftScore >= 70 ? <TrendingUp size={14} className={colors.text} /> : <AlertCircle size={14} className={colors.text} />}
            <span className={`text-xs font-semibold ${colors.text} font-mono`}>
              {computedAlignment.driftScore >= 70 ? "Well Aligned" : computedAlignment.driftScore >= 40 ? "Moderate Drift" : "Significant Drift"}
            </span>
          </div>
        </div>
        <div className="space-y-6">
          <DomainBar label="Where Your Ideas Go" domains={computedAlignment.ideaDomains} />
          <DomainBar label="Where Your Goals Are" domains={computedAlignment.goalDomains} />
        </div>
      </div>
      {message && (
        <motion.div initial={{ opacity: 0, height: 0, marginTop: 0 }} animate={{ opacity: 1, height: "auto", marginTop: 24 }}
          transition={{ duration: 0.3, ease: easing }} className={`border rounded-[20px] p-4 ${colors.bg} border-border`}>
          <p className="text-sm text-white/70 leading-relaxed">{message}</p>
        </motion.div>
      )}
    </motion.div>
  );
};
