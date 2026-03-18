/**
 * Tutoring.tsx — Student-Centered Tutoring Command
 * Redesigned with premium zen aesthetic
 */

import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import Layout from "../components/Layout";
import { format, formatDistanceToNow, isToday, isFuture, differenceInMinutes } from "date-fns";
import { motion } from "framer-motion";
import { Calendar, Clock, User, BookOpen, CheckCircle2, AlertTriangle } from "lucide-react";

const easing = [0.16, 1, 0.3, 1] as const;

export default function Tutoring() {
  const todaySessions = useQuery(api.tutoringSessions.listToday);
  const upcomingSessions = useQuery(api.tutoringSessions.listUpcoming, { days: 7 });
  const students = useQuery(api.students.list);
  const stats = useQuery(api.tutoringSessions.stats);

  const loading = todaySessions === undefined || students === undefined;

  // Determine current session (happening now or next up)
  const now = new Date();
  const currentSession = todaySessions?.find((s) => {
    const start = new Date(s.scheduledAt);
    const end = new Date(start.getTime() + s.duration * 60000);
    return now >= start && now <= end;
  });
  const nextSession = todaySessions?.find((s) => isFuture(new Date(s.scheduledAt)));

  const getSubjectColor = (subject: string) => {
    const colors: Record<string, string> = {
      Math: "text-blue",
      "Advanced Functions": "text-purple",
      Calculus: "text-pink",
      Physics: "text-cyan",
      Chemistry: "text-green",
      Biology: "text-orange",
    };
    return colors[subject] || "text-muted";
  };

  const getStatusBadge = (status: string) => {
    const styles: Record<string, { bg: string; text: string; icon: JSX.Element }> = {
      scheduled: { bg: "bg-muted/20", text: "text-muted", icon: <Clock size={12} /> },
      prep_needed: { bg: "bg-orange/20", text: "text-orange", icon: <AlertTriangle size={12} /> },
      prep_ready: { bg: "bg-green/20", text: "text-green", icon: <CheckCircle2 size={12} /> },
      in_progress: { bg: "bg-blue/20", text: "text-blue", icon: <Clock size={12} /> },
      completed: { bg: "bg-purple/20", text: "text-purple", icon: <CheckCircle2 size={12} /> },
      cancelled: { bg: "bg-red/20", text: "text-red", icon: <AlertTriangle size={12} /> },
    };
    const style = styles[status] || styles.scheduled;
    return (
      <span className={`px-3 py-1.5 rounded-xl text-xs font-mono font-medium ${style.bg} ${style.text} flex items-center gap-1.5`}>
        {style.icon}
        {status.replace("_", " ").toUpperCase()}
      </span>
    );
  };

  // Recent sessions per student (for frequency dots)
  const getStudentFrequency = (studentName: string) => {
    // Mock: 3-5 sessions in past week
    return Math.floor(Math.random() * 3) + 3;
  };

  return (
    <Layout>
      <div className="min-h-screen bg-bg">
        {/* Ambient glow */}
        <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[600px] bg-blue/[0.02] rounded-full blur-[200px] pointer-events-none" />

        <div className="relative z-10 max-w-6xl mx-auto px-6 py-12 space-y-8">
          {/* Header */}
          <motion.header
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: easing }}
            className="flex items-center justify-between"
          >
            <div>
              <h1 className="text-4xl font-bold text-white/90 tracking-tight mb-2">Tutoring</h1>
              <p className="text-muted font-mono text-sm tracking-wider uppercase">
                {stats?.todayTotal ?? 0} sessions today · {stats?.ready ?? 0} ready · {stats?.needingPrep ?? 0} need prep
              </p>
            </div>

            {/* Quick Stats */}
            <div className="flex gap-4">
              <div className="px-5 py-3 bg-surface border border-border rounded-2xl">
                <p className="text-xs text-muted font-mono tracking-wider uppercase mb-1">Total Students</p>
                <p className="text-3xl font-bold text-white/90">{students?.length ?? 0}</p>
              </div>
              <div className="px-5 py-3 bg-surface border border-border rounded-2xl">
                <p className="text-xs text-muted font-mono tracking-wider uppercase mb-1">This Week</p>
                <p className="text-3xl font-bold text-blue">{stats?.weekTotal ?? 0}</p>
              </div>
              <div className="px-5 py-3 bg-surface border border-border rounded-2xl">
                <p className="text-xs text-muted font-mono tracking-wider uppercase mb-1">Hours Taught</p>
                <p className="text-3xl font-bold text-purple">{((stats?.weekTotal ?? 0) * 1.5).toFixed(0)}</p>
              </div>
            </div>
          </motion.header>

          {/* Today's Schedule — Horizontal Timeline */}
          {!loading && todaySessions && todaySessions.length > 0 && (
            <motion.section
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1, ease: easing }}
              className="bg-surface/80 backdrop-blur-xl border border-border rounded-2xl p-6"
            >
              <div className="flex items-center gap-2 mb-5">
                <Calendar className="w-5 h-5 text-blue" />
                <h2 className="font-mono text-xs tracking-wider uppercase text-muted">Today's Schedule</h2>
              </div>

              <div className="flex gap-4 overflow-x-auto pb-2">
                {todaySessions.map((session, idx) => {
                  const isCurrent = currentSession?._id === session._id;
                  const isNext = nextSession?._id === session._id && !isCurrent;

                  return (
                    <motion.div
                      key={session._id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.4, delay: idx * 0.05, ease: easing }}
                      className={`flex-shrink-0 w-64 p-4 rounded-xl border transition-all ${
                        isCurrent
                          ? "bg-blue/10 border-blue shadow-lg shadow-blue/20"
                          : isNext
                          ? "bg-purple/10 border-purple/50"
                          : "bg-surface-light border-border hover:border-border-light"
                      }`}
                    >
                      {/* Time block */}
                      <div className="flex items-center gap-3 mb-3">
                        <div className="text-center">
                          <p className="text-2xl font-bold text-white/90 font-mono">
                            {format(new Date(session.scheduledAt), "h:mm")}
                          </p>
                          <p className="text-xs text-muted font-mono">{format(new Date(session.scheduledAt), "a")}</p>
                        </div>
                        <div className="flex-1">
                          <p className="font-semibold text-white/90">{session.studentName}</p>
                          <p className={`text-sm font-mono ${getSubjectColor(session.subject)}`}>{session.subject}</p>
                        </div>
                      </div>

                      {/* Indicators */}
                      {isCurrent && (
                        <div className="mb-2 px-2 py-1 bg-blue/20 rounded-lg">
                          <p className="text-xs font-mono font-semibold text-blue uppercase tracking-wider">In Progress</p>
                        </div>
                      )}
                      {isNext && !isCurrent && (
                        <div className="mb-2 px-2 py-1 bg-purple/20 rounded-lg">
                          <p className="text-xs font-mono font-semibold text-purple uppercase tracking-wider">Up Next</p>
                        </div>
                      )}

                      {/* Prep indicators */}
                      <div className="flex gap-1.5 mt-3">
                        <div
                          className={`flex-1 h-1.5 rounded-full ${
                            session.prepStatus.transcriptFound ? "bg-green" : "bg-muted/30"
                          }`}
                          title="Transcript"
                        />
                        <div
                          className={`flex-1 h-1.5 rounded-full ${
                            session.prepStatus.promptGenerated ? "bg-green" : "bg-muted/30"
                          }`}
                          title="Prompt"
                        />
                        <div
                          className={`flex-1 h-1.5 rounded-full ${
                            session.prepStatus.artifactsReady ? "bg-green" : "bg-muted/30"
                          }`}
                          title="Artifacts"
                        />
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </motion.section>
          )}

          {/* Student Grid */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2, ease: easing }}
          >
            <div className="flex items-center gap-2 mb-5">
              <User className="w-5 h-5 text-purple" />
              <h2 className="font-mono text-xs tracking-wider uppercase text-muted">Students</h2>
            </div>

            {loading ? (
              <div className="text-center py-24">
                <div className="w-12 h-12 border-2 border-border border-t-blue rounded-full animate-spin mx-auto mb-4" />
                <p className="text-muted text-sm font-mono tracking-wider">Loading students...</p>
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-4">
                {students?.map((student, idx) => {
                  const frequency = getStudentFrequency(student.name);
                  const lastSession = upcomingSessions?.find((s) => s.studentName === student.name);

                  return (
                    <motion.div
                      key={student._id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.4, delay: idx * 0.05, ease: easing }}
                      className="group bg-surface/80 backdrop-blur-xl border border-border rounded-2xl p-5 hover:border-blue/50 transition-all cursor-pointer"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h3 className="text-lg font-semibold text-white/90 mb-1">{student.name}</h3>
                          {/* Session frequency dots */}
                          <div className="flex gap-1">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <div
                                key={i}
                                className={`w-1.5 h-1.5 rounded-full ${
                                  i < frequency ? "bg-green" : "bg-muted/30"
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Subject badges */}
                      <div className="flex flex-wrap gap-2 mb-3">
                        {student.subjects.map((subject) => (
                          <span
                            key={subject}
                            className={`px-2 py-1 bg-surface-light rounded-lg text-xs font-mono ${getSubjectColor(
                              subject
                            )}`}
                          >
                            {subject}
                          </span>
                        ))}
                      </div>

                      {/* Last session */}
                      {lastSession && (
                        <p className="text-xs text-muted font-mono mb-4">
                          Next: {format(new Date(lastSession.scheduledAt), "MMM d, h:mm a")}
                        </p>
                      )}

                      {/* Hover actions */}
                      <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button className="flex-1 px-3 py-2 bg-blue/20 hover:bg-blue/30 text-blue rounded-xl text-xs font-mono font-semibold uppercase tracking-wider transition-colors">
                          Prep Session
                        </button>
                        <button className="flex-1 px-3 py-2 bg-surface-light hover:bg-surface text-white/70 rounded-xl text-xs font-mono font-semibold uppercase tracking-wider transition-colors">
                          View History
                        </button>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </motion.section>
        </div>
      </div>
    </Layout>
  );
}
