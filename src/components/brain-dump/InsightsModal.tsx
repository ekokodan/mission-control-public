/**
 * InsightsModal.tsx — Full-Screen Insights Overlay
 * Ported to Mission Control with Convex backend
 */

import React, { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, TrendingUp, TrendingDown, Minus, Flame, Brain, Sparkles, Target, Hash } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, LineChart, Line } from "recharts";
import type { ProcessedThought } from "../../types/braindump";
import { getDomainColor, getCurrentMonth } from "../../types/braindump";
import { FocusDrift } from "./FocusDrift";
import { AccomplishmentFeed } from "./AccomplishmentFeed";
import { MonthlyRetro } from "./MonthlyRetro";

interface InsightsModalProps {
  isOpen: boolean;
  onClose: () => void;
  thoughts: ProcessedThought[];
}

interface Alert {
  icon: React.ReactNode;
  title: string;
  description: string;
  type: "info" | "warning" | "success";
}

const easing = [0.16, 1, 0.3, 1] as const;

function getWeekDates(weekOffset: number = 0): { start: Date; end: Date } {
  const now = new Date();
  const dayOfWeek = now.getDay();
  const start = new Date(now);
  start.setDate(now.getDate() - dayOfWeek - weekOffset * 7);
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  end.setHours(23, 59, 59, 999);
  return { start, end };
}

function formatDateRange(start: Date, end: Date): string {
  const options: Intl.DateTimeFormatOptions = { month: "short", day: "numeric" };
  return `${start.toLocaleDateString("en-US", options)} – ${end.toLocaleDateString("en-US", options)}`;
}

function getDayLabel(dayIndex: number): string {
  return ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][dayIndex];
}

const CustomTooltip: React.FC<{ active?: boolean; payload?: any[]; label?: string }> = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-surface border border-border text-white px-3 py-2 rounded-lg text-xs shadow-xl font-mono">
        <p className="font-semibold text-white/90">{label}</p>
        <p className="text-blue">{payload[0].value} ideas</p>
      </div>
    );
  }
  return null;
};

const VelocityCard: React.FC<{ thisWeek: number; lastWeek: number; label: string }> = ({ thisWeek, lastWeek, label }) => {
  const change = lastWeek > 0 ? ((thisWeek - lastWeek) / lastWeek) * 100 : thisWeek > 0 ? 100 : 0;
  const isUp = change > 0;
  const isDown = change < 0;
  const perDay = (thisWeek / 7).toFixed(1);
  return (
    <div className="bg-surface rounded-[24px] p-6 border border-border">
      <div className="flex items-center justify-between mb-4">
        <span className="text-xs tracking-wider uppercase text-muted font-mono">{label}</span>
        <div className={`flex items-center gap-1 text-xs tracking-wider uppercase font-semibold font-mono ${isUp ? "text-emerald-400" : isDown ? "text-red-400" : "text-muted"}`}>
          {isUp ? <TrendingUp size={14} /> : isDown ? <TrendingDown size={14} /> : <Minus size={14} />}
          {Math.abs(change).toFixed(0)}%
        </div>
      </div>
      <div className="flex items-baseline gap-2 mb-2">
        <span className="text-4xl font-bold text-white/90">{thisWeek}</span>
        <span className="text-sm text-muted">ideas</span>
      </div>
      <div className="text-xs text-muted font-mono">~{perDay}/day • Last week: {lastWeek}</div>
    </div>
  );
};

const PatternCard: React.FC<{ alert: Alert }> = ({ alert }) => {
  const config = { warning: "bg-red-500/[0.06] border-red-500/20 text-red-400",
    success: "bg-emerald-500/[0.06] border-emerald-500/20 text-emerald-400",
    info: "bg-blue/[0.06] border-blue/20 text-blue" }[alert.type];
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease: easing }}
      className={`border rounded-[20px] p-5 ${config}`}>
      <div className="flex items-start gap-3">
        <div>{alert.icon}</div>
        <div>
          <h4 className="font-semibold text-white/80 mb-1">{alert.title}</h4>
          <p className="text-sm text-muted leading-relaxed">{alert.description}</p>
        </div>
      </div>
    </motion.div>
  );
};

export const InsightsModal: React.FC<InsightsModalProps> = ({ isOpen, onClose, thoughts }) => {
  const thisWeekRange = useMemo(() => getWeekDates(0), []);
  const lastWeekRange = useMemo(() => getWeekDates(1), []);

  const thisWeekThoughts = useMemo(() => thoughts.filter((t) => {
    const date = new Date(t.timestamp);
    return date >= thisWeekRange.start && date <= thisWeekRange.end;
  }), [thoughts, thisWeekRange]);

  const lastWeekThoughts = useMemo(() => thoughts.filter((t) => {
    const date = new Date(t.timestamp);
    return date >= lastWeekRange.start && date <= lastWeekRange.end;
  }), [thoughts, lastWeekRange]);

  const domainData = useMemo(() => {
    const counts: Record<string, { thisWeek: number; lastWeek: number }> = {};
    thisWeekThoughts.forEach((t) => t.domains.forEach((d) => { if (!counts[d]) counts[d] = { thisWeek: 0, lastWeek: 0 }; counts[d].thisWeek++; }));
    lastWeekThoughts.forEach((t) => t.domains.forEach((d) => { if (!counts[d]) counts[d] = { thisWeek: 0, lastWeek: 0 }; counts[d].lastWeek++; }));
    return Object.entries(counts).map(([domain, data]) => ({ domain, thisWeek: data.thisWeek, lastWeek: data.lastWeek })).sort((a, b) => b.thisWeek - a.thisWeek);
  }, [thisWeekThoughts, lastWeekThoughts]);

  const sentimentTrend = useMemo(() => [0, 1, 2, 3, 4, 5, 6].map((dayIndex) => {
    const dayThoughts = thisWeekThoughts.filter((t) => new Date(t.timestamp).getDay() === dayIndex);
    const sentimentScore = dayThoughts.reduce((acc, t) => acc + (t.sentiment === "excited" ? 2 : t.sentiment === "exploratory" ? 1 : t.sentiment === "frustrated" ? -1 : 0), 0);
    return { day: getDayLabel(dayIndex), score: dayThoughts.length > 0 ? sentimentScore / dayThoughts.length : 0, count: dayThoughts.length };
  }), [thisWeekThoughts]);

  const topTags = useMemo(() => {
    const tagCounts: Record<string, number> = {};
    thisWeekThoughts.forEach((t) => t.tags.forEach((tag) => { tagCounts[tag] = (tagCounts[tag] || 0) + 1; }));
    return Object.entries(tagCounts).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([tag, count]) => ({ tag, count }));
  }, [thisWeekThoughts]);

  const patterns = useMemo((): Alert[] => {
    const detected: Alert[] = [];
    domainData.forEach((d) => {
      const avgWeekly = d.lastWeek > 0 ? d.lastWeek : 1;
      if (d.thisWeek >= avgWeekly * 3 && d.thisWeek >= 4) {
        detected.push({ icon: <Flame size={18} />, title: `${d.domain} is heating up`,
          description: `${d.thisWeek} ideas this week — ${Math.round(d.thisWeek / avgWeekly)}x your weekly average`, type: "info" });
      }
    });
    const avgSentiment = sentimentTrend.reduce((acc, d) => acc + d.score, 0) / sentimentTrend.length;
    if (avgSentiment < -0.3) detected.push({ icon: <Brain size={18} />, title: "Feeling frustrated?", description: "Ideas have been mostly frustrated this week. Take a breather.", type: "warning" });
    else if (avgSentiment > 0.5) detected.push({ icon: <Sparkles size={18} />, title: "Creative energy high", description: "You've been in an excited/exploratory state. Keep it up!", type: "success" });
    return detected;
  }, [domainData, sentimentTrend]);

  const [activeTab, setActiveTab] = useState<"overview" | "accomplishments" | "retrospective">("overview");
  const currentMonth = useMemo(() => getCurrentMonth(), []);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}
            className="fixed inset-0 bg-black/80 backdrop-blur-md z-40" />
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.3, ease: easing }}
            className="fixed inset-4 md:inset-8 bg-bg rounded-[36px] border border-border shadow-2xl z-50 overflow-hidden flex flex-col">
            <div className="px-8 py-6 border-b border-border">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-white/90">Insights</h2>
                  <p className="text-xs tracking-wider uppercase text-muted mt-1 font-mono">{formatDateRange(thisWeekRange.start, thisWeekRange.end)}</p>
                </div>
                <button onClick={onClose} className="p-3 hover:bg-surface-light rounded-[12px] transition-colors">
                  <X size={20} className="text-muted" />
                </button>
              </div>
              <div className="flex gap-2">
                {(["overview", "accomplishments", "retrospective"] as const).map((tab) => (
                  <button key={tab} onClick={() => setActiveTab(tab)}
                    className={`px-4 py-2 rounded-full text-sm font-semibold font-mono transition-all ${
                      activeTab === tab ? "bg-blue text-white" : "bg-surface-light text-muted hover:bg-white/[0.06] hover:text-white/60"}`}>
                    {tab.charAt(0).toUpperCase() + tab.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-8 py-8">
              <div className="max-w-5xl mx-auto">
                <AnimatePresence mode="wait">
                  {activeTab === "overview" && (
                    <motion.div key="overview" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.3, ease: easing }} className="space-y-8">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <VelocityCard thisWeek={thisWeekThoughts.length} lastWeek={lastWeekThoughts.length} label="Total Captures" />
                        <VelocityCard thisWeek={thisWeekThoughts.filter((t) => t.status === "starred").length}
                          lastWeek={lastWeekThoughts.filter((t) => t.status === "starred").length} label="Starred Ideas" />
                      </div>

                      {patterns.length > 0 && (
                        <div className="space-y-4">
                          <h3 className="text-xs tracking-wider uppercase font-semibold text-muted flex items-center gap-2 font-mono">
                            <Target size={16} className="text-blue" />Patterns Detected
                          </h3>
                          <div className="grid gap-4">{patterns.map((pattern, i) => <PatternCard key={i} alert={pattern} />)}</div>
                        </div>
                      )}

                      <div className="bg-surface rounded-[24px] p-8 border border-border">
                        <h4 className="text-xs tracking-wider uppercase font-semibold text-muted mb-6 font-mono">Domain Breakdown</h4>
                        <div className="h-64">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={domainData} layout="vertical">
                              <XAxis type="number" hide />
                              <YAxis type="category" dataKey="domain" tick={{ fontSize: 12, fill: "#ffffff40", fontFamily: "monospace" }} width={100} />
                              <Tooltip content={<CustomTooltip />} />
                              <Bar dataKey="thisWeek" radius={[0, 12, 12, 0]}>
                                {domainData.map((entry, index) => <Cell key={index} fill={getDomainColor(entry.domain)} opacity={0.8} />)}
                              </Bar>
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                      </div>

                      <div className="bg-surface rounded-[24px] p-8 border border-border">
                        <h4 className="text-xs tracking-wider uppercase font-semibold text-muted mb-6 flex items-center gap-2 font-mono">
                          <Sparkles size={16} className="text-blue" />Sentiment Flow
                        </h4>
                        <div className="h-48">
                          <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={sentimentTrend}>
                              <XAxis dataKey="day" tick={{ fontSize: 11, fill: "#ffffff30", fontFamily: "monospace" }} axisLine={false} tickLine={false} />
                              <YAxis hide domain={[-2, 2]} />
                              <Tooltip content={({ active, payload }) => {
                                if (active && payload && payload.length) {
                                  const score = payload[0].value as number;
                                  const mood = score > 0.5 ? "😊 Positive" : score < -0.3 ? "😔 Frustrated" : "😐 Neutral";
                                  return (
                                    <div className="bg-surface border border-border text-white px-3 py-2 rounded-lg text-xs font-mono">
                                      <p>{mood}</p><p className="text-muted text-[10px]">{payload[0].payload.count} ideas</p>
                                    </div>
                                  );
                                }
                                return null;
                              }} />
                              <Line type="monotone" dataKey="score" stroke="#4f7df3" strokeWidth={3}
                                dot={{ fill: "#4f7df3", strokeWidth: 0, r: 4 }} activeDot={{ fill: "#6b8ff5", strokeWidth: 0, r: 6 }} />
                            </LineChart>
                          </ResponsiveContainer>
                        </div>
                      </div>

                      <div className="bg-surface rounded-[24px] p-8 border border-border">
                        <h4 className="text-xs tracking-wider uppercase font-semibold text-muted mb-6 flex items-center gap-2 font-mono">
                          <Hash size={16} className="text-blue" />Top Tags This Week
                        </h4>
                        <div className="flex flex-wrap gap-3">
                          {topTags.map(({ tag, count }) => (
                            <span key={tag} className="px-4 py-2 bg-surface-light hover:bg-white/[0.06] border border-border rounded-full text-sm text-white/60 transition-colors cursor-default font-mono">
                              #{tag}<span className="ml-2 text-muted text-xs">{count}</span>
                            </span>
                          ))}
                          {topTags.length === 0 && <span className="text-sm text-muted font-mono">No tags yet</span>}
                        </div>
                      </div>

                      <FocusDrift thoughts={thoughts} />
                    </motion.div>
                  )}

                  {activeTab === "accomplishments" && (
                    <motion.div key="accomplishments" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.3, ease: easing }}>
                      <AccomplishmentFeed month={currentMonth} />
                    </motion.div>
                  )}

                  {activeTab === "retrospective" && (
                    <motion.div key="retrospective" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.3, ease: easing }}>
                      <MonthlyRetro month={currentMonth} />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
