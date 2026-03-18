import { Id } from "../../convex/_generated/dataModel";

// Thought types
export type TriageState = "inbox" | "act-now" | "scheduled" | "someday" | "incubate" | "killed";
export type EnergyLevel = "quick" | "medium" | "heavy";
export type ThoughtStatus = "raw" | "processed" | "starred" | "task" | "done" | "archived";
export type Sentiment = "excited" | "exploratory" | "frustrated" | "neutral";

export interface ProcessedThought {
  _id: Id<"thoughts">;
  rawText: string;
  processedSummary?: string;
  timestamp: number;
  domains: string[];
  tags: string[];
  status: ThoughtStatus;
  sentiment: Sentiment;
  connections: string[];
  source?: string;
  capturedDate: string;
  triageState: TriageState;
  energy: EnergyLevel;
  lastReviewed?: number;
  scheduledDate?: string;
  decayDate?: number;
  createdAt: number;
}

// Planning types
export type GoalStatus = "active" | "completed" | "dropped" | "paused";
export type MilestoneStatus = "todo" | "in-progress" | "done" | "dropped";
export type StretchStatus = "committed" | "completed" | "missed" | "dropped";

export interface QuarterGoal {
  _id: Id<"quarterlyGoals">;
  title: string;
  quarter: string;
  status: GoalStatus;
  description?: string;
  color?: string;
  createdAt: number;
  updatedAt: number;
  completedAt?: number;
  milestones: MonthMilestone[];
}

export interface MonthMilestone {
  _id: Id<"monthlyMilestones">;
  goalId: Id<"quarterlyGoals">;
  title: string;
  month: string;
  status: MilestoneStatus;
  completedAt?: number;
  createdAt: number;
}

export interface WeekStretch {
  _id: Id<"weeklyStretches">;
  title: string;
  week: string;
  goalId?: Id<"quarterlyGoals">;
  status: StretchStatus;
  linkedThoughts: string[];
  completedAt?: number;
  createdAt: number;
}

// Accomplishment types
export type AccomplishmentSource = "manual" | "extraction" | "triage" | "thought-promoted" | "stretch-goal" | "milestone";

export interface Accomplishment {
  _id: Id<"accomplishments">;
  title: string;
  description?: string;
  completedAt: string;
  source: AccomplishmentSource;
  sourceId?: string;
  domains: string[];
  goalId?: Id<"quarterlyGoals">;
  impact?: string;
  createdAt: number;
}

// Stats types
export interface TriageStats {
  inbox: number;
  actNow: number;
  scheduled: number;
  someday: number;
  incubate: number;
  killed: number;
  activeTotal: number;
}

export interface AccomplishmentSummary {
  count: number;
  goalsAdvanced: number;
  topDomain: string;
}

export interface GoalAlignment {
  goalDomains: Record<string, number>;
  ideaDomains: Record<string, number>;
  driftScore: number;
  misalignments: { domain: string; ideaPct: number; goalPct: number }[];
}

// Monthly report type
export interface MonthlyReport {
  month: string;
  ideasCaptured: number;
  ideasTriaged: number;
  ideasPromoted: number;
  ideasCompleted: number;
  domainBreakdown: Record<string, number>;
  goalProgress: { goalId: string; title: string; startPercent: number; endPercent: number }[];
  topPatterns: string[];
  driftScore: number;
  weeklyVelocity: number[];
}

// Domain colors
export const DOMAIN_COLORS: Record<string, string> = {
  thinkbridge: "#3B82F6",
  thinkfirst: "#8B5CF6",
  content: "#EF4444",
  product: "#F59E0B",
  bridgecraft: "#06B6D4",
  gridco: "#EAB308",
  personal: "#10B981",
  philosophical: "#6366F1",
  technical: "#475569",
  finance: "#16A34A",
  relationships: "#EC4899",
};

export function getDomainColor(domain: string): string {
  return DOMAIN_COLORS[domain] || "#94A3B8";
}

// Status colors for planning
export const STATUS_COLORS = {
  todo: "#94A3B8",
  "in-progress": "#F59E0B",
  done: "#10B981",
  committed: "#3B82F6",
  missed: "#EF4444",
  completed: "#10B981",
  dropped: "#6B7280",
};

// Helper functions
export function getCurrentQuarter(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;
  const quarter = Math.ceil(month / 3);
  return `${year}-Q${quarter}`;
}

export function getCurrentMonth(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

export function getCurrentWeek(): string {
  const now = new Date();
  const jan4 = new Date(now.getFullYear(), 0, 4);
  const dayOfWeek = jan4.getDay() || 7;
  const mondayOfWeek1 = new Date(jan4);
  mondayOfWeek1.setDate(jan4.getDate() - (dayOfWeek - 1));

  const diff = now.getTime() - mondayOfWeek1.getTime();
  const oneWeek = 7 * 24 * 60 * 60 * 1000;
  const week = Math.floor(diff / oneWeek) + 1;

  return `${now.getFullYear()}-W${String(week).padStart(2, "0")}`;
}

export function navigateWeek(currentWeek: string, direction: "prev" | "next"): string {
  const [year, weekStr] = currentWeek.split("-W");
  const weekNum = parseInt(weekStr, 10);
  const newWeekNum = direction === "next" ? weekNum + 1 : weekNum - 1;
  return `${year}-W${String(newWeekNum).padStart(2, "0")}`;
}

export function formatMonth(monthStr: string): string {
  const [year, month] = monthStr.split("-");
  const date = new Date(parseInt(year), parseInt(month) - 1);
  return date.toLocaleDateString("en-US", { month: "long", year: "numeric" });
}

export function getSourceBadge(source: AccomplishmentSource): {
  label: string;
  color: string;
} {
  switch (source) {
    case "thought-promoted":
      return { label: "Promoted", color: "bg-blue-500/20 text-blue-400 border-blue-500/30" };
    case "stretch-goal":
      return { label: "Stretch Goal", color: "bg-purple-500/20 text-purple-400 border-purple-500/30" };
    case "milestone":
      return { label: "Milestone", color: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30" };
    case "manual":
    default:
      return { label: "Manual", color: "bg-amber-500/20 text-amber-400 border-amber-500/30" };
  }
}
