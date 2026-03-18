import { NavLink, useLocation } from "react-router-dom";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Home,
  CheckSquare,
  Lightbulb,
  FolderOpen,
  MoreHorizontal,
  X,
  Bot,
  Clock,
  Users,
  BookOpen,
  TrendingUp,
  Film,
  PenTool,
  Brain,
  Calendar,
  Sun,
  Settings,
  MessageSquare,
  FolderTree,
  Wallet,
} from "lucide-react";

const primaryTabs = [
  { to: "/home", icon: Home, label: "Home" },
  { to: "/tasks", icon: CheckSquare, label: "Tasks" },
  { to: "/brain-dump", icon: Lightbulb, label: "Brain" },
  { to: "/projects", icon: FolderOpen, label: "Projects" },
];

const moreItems = [
  { to: "/brief", icon: Sun, label: "Morning Brief" },
  { to: "/agents", icon: Bot, label: "Agents" },
  { to: "/cron", icon: Clock, label: "Cron Jobs" },
  { to: "/comms", icon: MessageSquare, label: "Comms" },
  { to: "/students", icon: Users, label: "Students" },
  { to: "/sessions", icon: Calendar, label: "Sessions" },
  { to: "/classroom", icon: BookOpen, label: "Classroom" },
  { to: "/investing", icon: TrendingUp, label: "Investing" },
  { to: "/portfolio", icon: Wallet, label: "Portfolio" },
  { to: "/intelligence", icon: Brain, label: "Knowledge" },
  { to: "/content", icon: Film, label: "Content" },
  { to: "/canvas", icon: PenTool, label: "Canvas" },
  { to: "/workspace", icon: FolderTree, label: "Workspace" },
  { to: "/settings", icon: Settings, label: "Settings" },
];

export default function MobileNav() {
  const [showMore, setShowMore] = useState(false);
  const location = useLocation();

  return (
    <>
      {/* More menu overlay */}
      <AnimatePresence>
        {showMore && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
              onClick={() => setShowMore(false)}
            />
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="fixed bottom-16 left-0 right-0 bg-[#111] border-t border-white/[0.08] rounded-t-2xl z-50 max-h-[60vh] overflow-y-auto"
            >
              <div className="p-4">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-sm font-semibold text-white/80">All Modules</span>
                  <button
                    onClick={() => setShowMore(false)}
                    className="p-1.5 rounded-lg hover:bg-white/[0.06] text-muted"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {moreItems.map((item) => (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      onClick={() => setShowMore(false)}
                      className={({ isActive }) =>
                        `flex flex-col items-center gap-1.5 p-3 rounded-xl transition-colors ${
                          isActive
                            ? "bg-blue/20 text-blue"
                            : "text-muted hover:bg-white/[0.04]"
                        }`
                      }
                    >
                      <item.icon className="w-5 h-5" strokeWidth={1.5} />
                      <span className="text-[10px] font-medium">{item.label}</span>
                    </NavLink>
                  ))}
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Bottom tab bar */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-[#0c0c0c]/95 backdrop-blur-xl border-t border-white/[0.06] z-40 safe-area-bottom">
        <div className="flex items-center justify-around h-16 px-2">
          {primaryTabs.map((tab) => (
            <NavLink
              key={tab.to}
              to={tab.to}
              className={({ isActive }) =>
                `flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl transition-colors ${
                  isActive ? "text-blue" : "text-muted"
                }`
              }
            >
              <tab.icon className="w-5 h-5" strokeWidth={1.5} />
              <span className="text-[10px] font-medium">{tab.label}</span>
            </NavLink>
          ))}
          <button
            onClick={() => setShowMore(!showMore)}
            className={`flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl transition-colors ${
              showMore ? "text-blue" : "text-muted"
            }`}
          >
            <MoreHorizontal className="w-5 h-5" strokeWidth={1.5} />
            <span className="text-[10px] font-medium">More</span>
          </button>
        </div>
      </nav>
    </>
  );
}
