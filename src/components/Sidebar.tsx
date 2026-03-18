import { NavLink, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Home,
  Bot,
  Clock,
  MessageSquare,
  Users,
  Calendar,
  BookOpen,
  FolderOpen,
  TrendingUp,
  Workflow,
  Lightbulb,
  Brain,
  Film,
  PenTool,
  Activity,
  ChevronLeft,
  ChevronRight,
  Zap,
  FolderTree,
  Settings as SettingsIcon,
  CheckSquare,
  Sun,
  Wallet,
} from "lucide-react";
import { useSidebar } from "../lib/sidebar-context";
import { useBadges } from "../hooks/useBadges";
import { useModules, ModuleKey } from "../lib/module-context";

interface NavSection {
  label: string;
  moduleKey?: ModuleKey; // If set, section is hidden when module is disabled
  items: NavItem[];
}

interface NavItem {
  to: string;
  icon: any;
  label: string;
  badgeKey?: keyof ReturnType<typeof useBadges>;
}

const navSections: NavSection[] = [
  {
    label: "COMMAND",
    // Command is always visible (core ops)
    items: [
      { to: "/brief", icon: Sun, label: "Morning Brief" },
      { to: "/", icon: Home, label: "Home" },
      { to: "/agents", icon: Bot, label: "Agents" },
      { to: "/cron", icon: Clock, label: "Cron Jobs", badgeKey: "cron" },
      { to: "/comms", icon: MessageSquare, label: "Comms" },
      { to: "/tasks", icon: CheckSquare, label: "Tasks", badgeKey: "tasks" },
      { to: "/workspace", icon: FolderTree, label: "Workspace" },
      { to: "/docs", icon: BookOpen, label: "Docs" },
      { to: "/settings", icon: SettingsIcon, label: "Settings" },
    ],
  },
  {
    label: "TEACHING",
    moduleKey: "teaching",
    items: [
      { to: "/students", icon: Users, label: "Students" },
      { to: "/sessions", icon: Calendar, label: "Sessions" },
      { to: "/classroom", icon: BookOpen, label: "Classroom" },
    ],
  },
  {
    label: "VENTURES",
    moduleKey: "ventures",
    items: [
      { to: "/projects", icon: FolderOpen, label: "Projects" },
      { to: "/investing", icon: TrendingUp, label: "Investing" },
      { to: "/portfolio", icon: Wallet, label: "Portfolio" },
      { to: "/pipeline", icon: Workflow, label: "Pipeline" },
    ],
  },
  {
    label: "GROWTH",
    moduleKey: "growth",
    items: [
      { to: "/brain-dump", icon: Lightbulb, label: "BrainDump", badgeKey: "brainDump" },
      { to: "/intelligence", icon: Brain, label: "Knowledge" },
    ],
  },
  {
    label: "CREATIVE",
    moduleKey: "creative",
    items: [
      { to: "/content", icon: Film, label: "Content" },
      { to: "/canvas", icon: PenTool, label: "Canvas" },
    ],
  },
];

type Badges = ReturnType<typeof useBadges>;

// Inner nav content — shared between desktop and mobile drawers
function SidebarNav({
  collapsed,
  badges,
  onNavigate,
}: {
  collapsed: boolean;
  badges: Badges;
  onNavigate?: () => void;
}) {
  const { isModuleEnabled } = useModules();

  // Filter sections by enabled modules
  const visibleSections = navSections.filter(
    (section) => !section.moduleKey || isModuleEnabled(section.moduleKey)
  );

  return (
    <>
      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto overflow-x-hidden py-6 px-3 space-y-8">
        {visibleSections.map((section, sectionIdx) => (
          <motion.div
            key={section.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: sectionIdx * 0.05, duration: 0.4 }}
          >
            {/* Section Label */}
            {!collapsed && (
              <div className="px-3 mb-2">
                <span className="text-[10px] uppercase tracking-[0.15em] text-muted/40 font-mono">
                  {section.label}
                </span>
              </div>
            )}

            {/* Section Items */}
            <div className="space-y-1">
              {section.items.map((item) => {
                const rawBadge = item.badgeKey ? badges[item.badgeKey] : null;
                // Normalize: falsy values (0, null, undefined) → no badge
                const badge = rawBadge ? rawBadge : null;

                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === "/"}
                    onClick={onNavigate}
                    className={({ isActive }) =>
                      `group relative flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 ${
                        isActive
                          ? "bg-white/[0.04] text-white/90"
                          : "text-muted hover:text-white/80 hover:bg-white/[0.03]"
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        {/* Active Indicator */}
                        {isActive && (
                          <motion.div
                            layoutId="active-indicator"
                            className="absolute left-0 top-0 bottom-0 w-0.5 bg-blue rounded-r"
                            transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                          />
                        )}

                        {/* Icon + badge wrapper */}
                        <div className="relative shrink-0">
                          <item.icon className="w-5 h-5" strokeWidth={1.5} />

                          {/* Collapsed state: show dot badge on icon */}
                          {collapsed && badge !== null && (
                            <span
                              className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-red-500 border border-[#0c0c0c]"
                              aria-label={`${badge} notifications`}
                            />
                          )}
                        </div>

                        {/* Label + expanded badge */}
                        {!collapsed && (
                          <motion.span
                            initial={{ opacity: 0, width: 0 }}
                            animate={{ opacity: 1, width: "auto" }}
                            exit={{ opacity: 0, width: 0 }}
                            transition={{ duration: 0.2 }}
                            className="flex items-center gap-2 flex-1 min-w-0"
                          >
                            <span className="text-sm font-medium whitespace-nowrap overflow-hidden">
                              {item.label}
                            </span>
                            {badge !== null && (
                              <span className="ml-auto shrink-0 bg-red-500 text-white text-[10px] font-bold rounded-full min-w-[1rem] h-4 px-1 flex items-center justify-center leading-none">
                                {badge}
                              </span>
                            )}
                          </motion.span>
                        )}
                      </>
                    )}
                  </NavLink>
                );
              })}
            </div>
          </motion.div>
        ))}
      </nav>

      {/* Bottom Area */}
      <div className="p-3 border-t border-white/[0.04] space-y-3">
        {/* System Status */}
        <div
          className={`bg-white/[0.03] rounded-lg p-3 border border-white/[0.04] ${
            collapsed ? "flex justify-center" : ""
          }`}
        >
          {collapsed ? (
            <div className="w-2 h-2 rounded-full bg-green animate-pulse" />
          ) : (
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Activity className="w-3.5 h-3.5 text-muted" strokeWidth={2} />
                <span className="text-xs text-muted">System</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 rounded-full bg-green animate-pulse" />
                <span className="text-xs font-medium text-green">Online</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export default function Sidebar() {
  const {
    isCollapsed,
    isHoverExpanded,
    isMobileOpen,
    toggle,
    closeMobile,
    handleMouseEnter,
    handleMouseLeave,
    isExpanded,
  } = useSidebar();
  const location = useLocation();
  const badges = useBadges();

  // Close mobile drawer on navigation
  useEffect(() => {
    closeMobile();
  }, [location.pathname]);

  // When hover-expanded, collapse on navigation
  useEffect(() => {
    if (isHoverExpanded) {
      // The mouse leave handler will handle collapsing
    }
  }, [location.pathname, isHoverExpanded]);

  // Visual collapsed state: collapsed only when NOT hover-expanded
  const visuallyCollapsed = isCollapsed && !isHoverExpanded;

  return (
    <>
      {/* ── Desktop Sidebar (lg+) ── */}
      <motion.aside
        initial={false}
        animate={{ width: visuallyCollapsed ? 64 : 256 }}
        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        className={`hidden lg:flex fixed left-0 top-0 bottom-0 bg-[#0c0c0c] border-r border-white/[0.04] flex-col z-40 ${
          isHoverExpanded ? "shadow-2xl shadow-black/50" : ""
        }`}
      >
        {/* Logo */}
        <div className="h-16 flex items-center px-4 border-b border-white/[0.04]">
          <motion.div
            animate={{ opacity: 1 }}
            className="flex items-center gap-3"
          >
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue to-purple flex items-center justify-center shrink-0">
              <Zap className="w-4 h-4 text-white" />
            </div>
            {!visuallyCollapsed && (
              <motion.span
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: "auto" }}
                exit={{ opacity: 0, width: 0 }}
                transition={{ duration: 0.15 }}
                className="font-sans font-semibold text-sm tracking-tight text-white/90 whitespace-nowrap overflow-hidden"
              >
                Mission Control
              </motion.span>
            )}
          </motion.div>
        </div>

        <SidebarNav collapsed={visuallyCollapsed} badges={badges} />

        {/* Collapse Toggle */}
        <div className="p-3 border-t border-white/[0.04]">
          <button
            onClick={toggle}
            className="w-full p-2 rounded-lg hover:bg-white/[0.04] transition-colors duration-200 flex items-center justify-center text-muted hover:text-white/70"
            title={isCollapsed ? "Pin sidebar open" : "Collapse sidebar"}
          >
            {visuallyCollapsed ? (
              <ChevronRight className="w-4 h-4" strokeWidth={2} />
            ) : (
              <div className="flex items-center gap-2 w-full">
                <ChevronLeft className="w-4 h-4 shrink-0" strokeWidth={2} />
                <span className="text-xs font-mono">{isHoverExpanded ? "Pin open" : "Collapse"}</span>
              </div>
            )}
          </button>
        </div>
      </motion.aside>

      {/* ── Mobile Drawer (< lg) ── */}
      <AnimatePresence>
        {isMobileOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="lg:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
              onClick={closeMobile}
            />

            {/* Drawer */}
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="lg:hidden fixed left-0 top-0 bottom-0 w-64 bg-[#0c0c0c] border-r border-white/[0.04] flex flex-col z-50"
            >
              {/* Logo */}
              <div className="h-16 flex items-center justify-between px-4 border-b border-white/[0.04]">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue to-purple flex items-center justify-center shrink-0">
                    <Zap className="w-4 h-4 text-white" />
                  </div>
                  <span className="font-sans font-semibold text-sm tracking-tight text-white/90">
                    Mission Control
                  </span>
                </div>
                <button
                  onClick={closeMobile}
                  className="p-2 rounded-lg text-muted hover:text-white/70 hover:bg-white/[0.04] transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" strokeWidth={2} />
                </button>
              </div>

              <SidebarNav collapsed={false} badges={badges} onNavigate={closeMobile} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
