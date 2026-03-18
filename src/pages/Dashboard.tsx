import { motion } from "framer-motion";
import Layout from "../components/Layout";
import AgentRoster from "../components/AgentRoster";
import ActivityFeed from "../components/ActivityFeed";
import TutoringToday from "../components/TutoringToday";
import QuickStats from "../components/QuickStats";
import CronMonitor from "../components/CronMonitor";
import ChannelActivity from "../components/ChannelActivity";

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.06,
    },
  },
};

const item = {
  hidden: { opacity: 0, y: 16 },
  show: {
    opacity: 1,
    y: 0,
    transition: {
      type: "spring" as const,
      stiffness: 100,
      damping: 15,
    },
  },
};

function getTimeGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

function formatDate(): string {
  const now = new Date();
  return now.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

export default function Dashboard() {
  return (
    <Layout>
      <div className="relative min-h-screen px-4 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-8 pb-16">
        {/* Ambient glow */}
        <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-blue/[0.03] rounded-full blur-[200px] pointer-events-none" />
        
        <motion.div
          initial="hidden"
          animate="show"
          variants={container}
          className="relative z-10 space-y-8"
        >
          {/* Hero Section */}
          <motion.div variants={item} className="mb-12">
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white/90 mb-2 tracking-tight">
              {getTimeGreeting()}, Daniel
            </h1>
            <p className="font-learn-display text-xl text-white/40 italic tracking-wide">
              {formatDate()}
            </p>
          </motion.div>

          {/* Stats Row */}
          <motion.div variants={item}>
            <QuickStats />
          </motion.div>

          {/* Main Bento Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Agent Roster - horizontal pills */}
            <motion.div variants={item} className="col-span-1 lg:col-span-12">
              <AgentRoster />
            </motion.div>

            {/* Tutoring + Cron (Left) */}
            <motion.div variants={item} className="col-span-1 lg:col-span-4 space-y-6">
              <TutoringToday />
              <CronMonitor />
            </motion.div>

            {/* Channel Activity (Center) */}
            <motion.div variants={item} className="col-span-1 lg:col-span-5">
              <ChannelActivity />
            </motion.div>

            {/* Activity Feed (Right) */}
            <motion.div variants={item} className="col-span-1 lg:col-span-3">
              <ActivityFeed />
            </motion.div>
          </div>
        </motion.div>
      </div>
    </Layout>
  );
}
