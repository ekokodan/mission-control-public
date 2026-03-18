import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";

export function useBadges() {
  const cronStats = useQuery(api.cronJobs.stats);
  const taskStats = useQuery(api.tasks.stats);
  const brainStats = useQuery(api.braindump.getTriageStats);

  return {
    // Show "!" if there were any failed cron runs today
    cron: (cronStats?.failedToday ?? 0) > 0 ? "!" : null,
    // Count of inbox tasks
    tasks: taskStats?.inbox ?? 0,
    // Count of thoughts in inbox triage state
    brainDump: brainStats?.inbox ?? 0,
  };
}
