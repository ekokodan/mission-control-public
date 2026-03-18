/**
 * PlanNavigationHub.tsx — Navigation hub for Plan mode
 * Ported to Mission Control with Convex backend
 */

import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Target, Calendar, CheckSquare, ArrowRight } from "lucide-react";
import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { getCurrentMonth, getCurrentWeek, formatMonth } from "../../types/braindump";

const easing = [0.16, 1, 0.3, 1] as const;

function formatWeek(weekStr: string): string {
  const [, week] = weekStr.split("-W");
  return `Week ${parseInt(week, 10)}`;
}

export const PlanNavigationHub: React.FC = () => {
  const navigate = useNavigate();
  const currentMonth = getCurrentMonth();
  const currentWeek = getCurrentWeek();

  const progress = useQuery(api.planning.getProgress, {});
  const goals = useQuery(api.planning.getQuarterlyGoals, { activeOnly: true }) || [];

  // Calculate average progress for quarterly goals
  const quarterlyAvgProgress = goals.length > 0
    ? Math.round(
        goals.reduce((acc, g) => {
          const milestones = g.milestones || [];
          const completed = milestones.filter((m: any) => m.status === "done").length;
          return acc + (milestones.length > 0 ? (completed / milestones.length) * 100 : 0);
        }, 0) / goals.length
      )
    : 0;

  const cards = [
    {
      id: "quarterly",
      title: "Quarterly Goals",
      subtitle: progress?.quarterly?.quarter || "Q1 2026",
      icon: Target,
      path: "/brain-dump/quarterly",
      stats: `${progress?.quarterly?.count || 0} active goals`,
      progress: quarterlyAvgProgress,
      color: "from-blue/20 to-blue/5",
      glow: "shadow-[0_0_80px_rgba(79,125,243,0.15)]",
    },
    {
      id: "monthly",
      title: "Monthly Milestones",
      subtitle: formatMonth(currentMonth),
      icon: Calendar,
      path: "/brain-dump/monthly",
      stats: `${progress?.monthly?.total || 0} milestones`,
      progress: progress?.monthly?.completion || 0,
      color: "from-amber-500/20 to-amber-500/5",
      glow: "shadow-[0_0_80px_rgba(245,158,11,0.15)]",
    },
    {
      id: "weekly",
      title: "Weekly Stretch Goals",
      subtitle: formatWeek(currentWeek),
      icon: CheckSquare,
      path: "/brain-dump/weekly",
      stats: `${progress?.weekly?.total || 0} stretch goals`,
      progress: progress?.weekly?.completion || 0,
      color: "from-emerald-500/20 to-emerald-500/5",
      glow: "shadow-[0_0_80px_rgba(16,185,129,0.15)]",
    },
  ];

  return (
    <div className="space-y-8 py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: easing }}
        className="text-center mb-12"
      >
        <h2 className="text-3xl font-bold text-white/90 mb-3 tracking-tight">
          Choose Your Horizon
        </h2>
        <p className="text-muted font-mono text-sm">
          Three views. Three time scales. One vision.
        </p>
      </motion.div>

      <div className="space-y-6">
        {cards.map((card, index) => {
          const Icon = card.icon;

          return (
            <motion.button
              key={card.id}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: easing, delay: index * 0.1 }}
              onClick={() => navigate(card.path)}
              className="w-full group relative overflow-hidden"
            >
              <div
                className={`
                  relative p-8 bg-gradient-to-br ${card.color}
                  rounded-[28px] border border-border
                  hover:border-white/[0.12] transition-all duration-500
                  hover:${card.glow}
                `}
              >
                <div className="absolute inset-0 opacity-5">
                  <div className="absolute top-0 right-0 w-64 h-64 bg-white rounded-full blur-3xl" />
                </div>

                <div className="relative flex items-center justify-between">
                  <div className="flex items-center gap-6">
                    <div className="flex-shrink-0 w-16 h-16 bg-white/[0.08] rounded-[16px] flex items-center justify-center">
                      <Icon size={28} className="text-white/80" />
                    </div>

                    <div className="text-left">
                      <h3 className="text-2xl font-bold text-white/95 mb-1 tracking-tight">
                        {card.title}
                      </h3>
                      <p className="text-sm text-muted font-mono mb-2">
                        {card.subtitle}
                      </p>
                      <div className="flex items-center gap-3">
                        <span className="text-xs text-muted/80">
                          {card.stats}
                        </span>
                        {card.progress > 0 && (
                          <>
                            <span className="text-muted/50">•</span>
                            <span className="text-xs text-white/60 font-semibold">
                              {card.progress}% complete
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-6">
                    {card.progress > 0 && (
                      <div className="relative w-14 h-14">
                        <svg className="w-full h-full transform -rotate-90">
                          <circle
                            cx="28"
                            cy="28"
                            r="24"
                            stroke="rgba(255,255,255,0.1)"
                            strokeWidth="3"
                            fill="none"
                          />
                          <circle
                            cx="28"
                            cy="28"
                            r="24"
                            stroke="white"
                            strokeWidth="3"
                            fill="none"
                            strokeDasharray={`${2 * Math.PI * 24}`}
                            strokeDashoffset={`${2 * Math.PI * 24 * (1 - card.progress / 100)}`}
                            strokeLinecap="round"
                            className="opacity-60 transition-all duration-700"
                          />
                        </svg>
                        <div className="absolute inset-0 flex items-center justify-center">
                          <span className="text-xs font-bold text-white/80">{card.progress}%</span>
                        </div>
                      </div>
                    )}

                    <motion.div
                      whileHover={{ x: 10 }}
                      transition={{ duration: 0.3, ease: easing }}
                    >
                      <ArrowRight
                        size={32}
                        className="text-muted group-hover:text-white/80 transition-colors"
                      />
                    </motion.div>
                  </div>
                </div>

                {card.progress > 0 && (
                  <div className="mt-6 h-1 bg-white/[0.1] rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${card.progress}%` }}
                      transition={{ duration: 1, ease: easing, delay: 0.3 + index * 0.1 }}
                      className="h-full bg-white/40"
                    />
                  </div>
                )}
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
};
