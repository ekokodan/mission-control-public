import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Activity, CheckSquare, DollarSign, GraduationCap } from "lucide-react";

export default function QuickStats() {
  const stats = useQuery(api.stats.getDashboardStats);
  const taskStats = useQuery(api.tasks.stats);

  const statCards = [
    {
      label: "Active Agents",
      value: stats?.activeAgents ?? 0,
      icon: Activity,
      color: "blue",
      detail: "running",
    },
    {
      label: "Open Tasks",
      value: taskStats?.total ? taskStats.total - taskStats.done : 0,
      icon: CheckSquare,
      color: "purple",
      detail: "active",
    },
    {
      label: "Today's Sessions",
      value: stats?.todaySessions ?? 0,
      icon: GraduationCap,
      color: "pink",
      detail: "scheduled",
    },
    {
      label: "System Cost",
      value: `$${stats?.todayCost?.toFixed(2) ?? "0.00"}`,
      icon: DollarSign,
      color: "green",
      detail: "today",
    },
  ];

  const colorMap: Record<string, { bg: string; border: string; text: string; icon: string }> = {
    blue: {
      bg: "bg-blue/[0.05]",
      border: "border-blue/10 hover:border-blue/20",
      text: "text-blue/80",
      icon: "text-blue",
    },
    purple: {
      bg: "bg-purple/[0.05]",
      border: "border-purple/10 hover:border-purple/20",
      text: "text-purple/80",
      icon: "text-purple",
    },
    pink: {
      bg: "bg-pink/[0.05]",
      border: "border-pink/10 hover:border-pink/20",
      text: "text-pink/80",
      icon: "text-pink",
    },
    green: {
      bg: "bg-green/[0.05]",
      border: "border-green/10 hover:border-green/20",
      text: "text-green/80",
      icon: "text-green",
    },
  };

  return (
    <div className="grid grid-cols-4 gap-4">
      {statCards.map((stat) => {
        const colors = colorMap[stat.color];
        return (
          <div
            key={stat.label}
            className={`${colors.bg} border ${colors.border} rounded-2xl p-5 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg`}
          >
            <div className="flex items-center gap-2 mb-3">
              <stat.icon className={`w-4 h-4 ${colors.icon}`} />
              <span className="text-xs uppercase tracking-wider text-muted font-mono">
                {stat.label}
              </span>
            </div>
            <p className="text-3xl font-bold text-white/90 mb-1">{stat.value}</p>
            <p className={`text-xs font-mono ${colors.text}`}>{stat.detail}</p>
          </div>
        );
      })}
    </div>
  );
}
