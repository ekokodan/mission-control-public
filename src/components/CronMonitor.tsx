import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { formatDistanceToNow } from "date-fns";
import { Clock, Check, X, SkipForward, Loader2 } from "lucide-react";

export default function CronMonitor() {
  const jobs = useQuery(api.cronJobs.list);

  const getStatusIcon = (status?: string) => {
    switch (status) {
      case "success":
        return <Check className="w-3 h-3 text-green" />;
      case "failed":
        return <X className="w-3 h-3 text-red" />;
      case "skipped":
        return <SkipForward className="w-3 h-3 text-orange" />;
      default:
        return <Loader2 className="w-3 h-3 text-muted animate-spin" />;
    }
  };

  const getStatusDot = (status?: string) => {
    switch (status) {
      case "success":
        return "bg-green/30";
      case "failed":
        return "bg-red/30";
      case "skipped":
        return "bg-orange/30";
      default:
        return "bg-muted/30";
    }
  };

  return (
    <div className="bg-surface/80 backdrop-blur border border-border rounded-2xl p-5">
      <div className="flex items-center gap-2 mb-4">
        <Clock className="w-4 h-4 text-cyan" />
        <h3 className="text-xs uppercase tracking-[0.15em] text-muted font-mono">
          Cron Monitor
        </h3>
      </div>

      {/* 2-column grid */}
      <div className="grid grid-cols-2 gap-2">
        {jobs === undefined ? (
          <div className="col-span-2 text-center py-4 text-muted text-sm">Loading...</div>
        ) : jobs.length === 0 ? (
          <div className="col-span-2 text-center py-4 text-muted text-sm">No cron jobs</div>
        ) : (
          jobs.map((job) => {
            const isFailed = job.lastStatus === "failed";
            return (
              <div
                key={job._id}
                className={`p-3 rounded-xl transition-all ${
                  isFailed
                    ? "bg-red/[0.08] border border-red/20"
                    : "bg-surface-light border border-border/50 hover:border-border"
                }`}
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex items-center gap-1.5">
                    {getStatusIcon(job.lastStatus)}
                    <span className="text-xs font-medium text-white/90 line-clamp-1">
                      {job.name}
                    </span>
                  </div>
                  <div
                    className={`w-2 h-2 rounded-full flex-shrink-0 mt-1 ${
                      job.enabled ? getStatusDot(job.lastStatus) : "bg-muted/20"
                    }`}
                  />
                </div>
                <p className="text-xs text-muted font-mono mb-1 truncate">
                  {job.schedule}
                </p>
                {job.lastRunAt && (
                  <p className="text-xs text-muted/60">
                    {formatDistanceToNow(job.lastRunAt, { addSuffix: true })}
                  </p>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
