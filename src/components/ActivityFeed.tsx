import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { formatDistanceToNow } from "date-fns";
import { motion } from "framer-motion";
import { Activity, Bot, CheckSquare, Clock, GraduationCap } from "lucide-react";

const iconMap = {
  agent: Bot,
  task: CheckSquare,
  cron: Clock,
  session: GraduationCap,
  default: Activity,
};

const item = {
  hidden: { opacity: 0, x: -8 },
  show: {
    opacity: 1,
    x: 0,
    transition: {
      type: "spring" as const,
      stiffness: 100,
      damping: 15,
    },
  },
};

export default function ActivityFeed() {
  const activities = useQuery(api.activities.recent);

  const getIcon = (type: string) => {
    if (type.startsWith("agent")) return iconMap.agent;
    if (type.startsWith("task")) return iconMap.task;
    if (type.startsWith("cron")) return iconMap.cron;
    if (type.startsWith("session")) return iconMap.session;
    return iconMap.default;
  };

  const getIconColor = (type: string) => {
    if (type.includes("error") || type.includes("failed")) return "text-red";
    if (type.includes("completed") || type.includes("done")) return "text-green";
    if (type.includes("started") || type.includes("created")) return "text-blue";
    return "text-muted";
  };

  const recentActivities = activities?.slice(0, 8) || [];

  return (
    <div className="bg-surface/80 backdrop-blur border border-border rounded-2xl p-5 h-full">
      <div className="flex items-center gap-2 mb-4">
        <Activity className="w-4 h-4 text-purple" />
        <h3 className="text-xs uppercase tracking-[0.15em] text-muted font-mono">
          Activity
        </h3>
      </div>

      {/* Timeline */}
      <div className="relative space-y-4 max-h-[600px] overflow-y-auto pr-2">
        {/* Timeline line */}
        <div className="absolute left-[7px] top-2 bottom-2 w-px bg-border" />

        {activities === undefined ? (
          <div className="text-center py-8 text-muted text-sm">Loading...</div>
        ) : recentActivities.length === 0 ? (
          <div className="text-center py-8 text-muted text-sm">No activity yet</div>
        ) : (
          recentActivities.map((activity, index) => {
            const Icon = getIcon(activity.type);
            const iconColor = getIconColor(activity.type);
            return (
              <motion.div
                key={activity._id}
                variants={item}
                initial="hidden"
                animate="show"
                transition={{ delay: index * 0.06 }}
                className="relative flex gap-3 pl-6"
              >
                {/* Timeline dot */}
                <div className={`absolute left-0 top-1 w-4 h-4 rounded-full bg-surface border-2 ${
                  iconColor === "text-red" ? "border-red" :
                  iconColor === "text-green" ? "border-green" :
                  iconColor === "text-blue" ? "border-blue" :
                  "border-muted"
                } flex items-center justify-center`}>
                  <div className={`w-1.5 h-1.5 rounded-full ${
                    iconColor === "text-red" ? "bg-red" :
                    iconColor === "text-green" ? "bg-green" :
                    iconColor === "text-blue" ? "bg-blue" :
                    "bg-muted"
                  }`} />
                </div>

                {/* Content */}
                <div className="flex-1 pb-1">
                  <div className="flex items-start gap-2">
                    <Icon className={`w-3.5 h-3.5 mt-0.5 ${iconColor}`} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-white/90 leading-tight">
                        {activity.title}
                      </p>
                      {activity.description && (
                        <p className="text-xs text-muted mt-0.5 line-clamp-1">
                          {activity.description}
                        </p>
                      )}
                      <p className="text-xs text-muted/60 mt-1 font-mono">
                        {formatDistanceToNow(activity.createdAt, { addSuffix: true })}
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })
        )}
      </div>

      {activities && activities.length > 8 && (
        <div className="mt-4 pt-3 border-t border-border">
          <button className="text-xs text-blue hover:text-blue/80 transition-colors font-mono uppercase tracking-wider">
            View all →
          </button>
        </div>
      )}
    </div>
  );
}
