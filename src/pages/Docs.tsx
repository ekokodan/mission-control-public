import { useState } from "react";
import { motion } from "framer-motion";
import Layout from "../components/Layout";
import {
  BookOpen,
  Home,
  CheckSquare,
  Lightbulb,
  FolderOpen,
  Users,
  Bot,
  Clock,
  Film,
  PenTool,
  Brain,
  Sun,
  Zap,
  ArrowRight,
  ChevronDown,
  ChevronRight,
} from "lucide-react";

interface DocSection {
  id: string;
  icon: any;
  title: string;
  content: string[];
}

const sections: DocSection[] = [
  {
    id: "overview",
    icon: Zap,
    title: "What is Mission Control?",
    content: [
      "Mission Control is your unified command center — a single surface for managing projects, capturing ideas, tracking learning, and orchestrating AI workflows.",
      "It's organized into five vertical domains: Command (operations), Teaching (student management), Ventures (projects & business), Growth (learning & ideas), and Creative (content & diagrams).",
      "Everything is real-time via Convex — changes appear instantly across all views with no refresh needed.",
    ],
  },
  {
    id: "home",
    icon: Home,
    title: "Home & Morning Brief",
    content: [
      "Home (/home) gives you a smart briefing with today's alerts, quick actions, and an activity feed.",
      "Morning Brief (/brief) aggregates all overnight cron deliveries, your schedule, and action items into a single daily digest.",
      "The Gateway (/) is the visual landing page showing your projects as an orbital constellation.",
    ],
  },
  {
    id: "tasks",
    icon: CheckSquare,
    title: "Tasks",
    content: [
      "A Kanban board with five columns: Inbox, Assigned, Running, Review, and Done.",
      "Drag and drop tasks between columns. Each task can be tagged with a domain, priority level, and linked to a project or student.",
      "Tasks can be created manually or promoted from BrainDump thoughts.",
    ],
  },
  {
    id: "braindump",
    icon: Lightbulb,
    title: "BrainDump",
    content: [
      "A frictionless thought capture system inspired by GTD (Getting Things Done).",
      "Capture raw thoughts, then triage them: Act Now, Scheduled, Someday, Incubate, or Kill.",
      "Thoughts can be promoted to Tasks, Projects, or Content Ideas — linking the original thought to its outcome.",
      "SHA-256 deduplication prevents duplicate entries automatically.",
      "Quarterly Goals → Monthly Milestones → Weekly Stretches provide structured planning.",
    ],
  },
  {
    id: "projects",
    icon: FolderOpen,
    title: "Projects",
    content: [
      "Track all your ventures with status (active, paused, blocked, completed), milestones, and linked tasks.",
      "Each project can have agents assigned, revenue tracked, and a custom color for visual identification.",
    ],
  },
  {
    id: "students",
    icon: Users,
    title: "Students & Tutoring",
    content: [
      "The Teaching domain manages student profiles with subjects, grades, regions, and parent contact info.",
      "Sessions are synced from Google Calendar and track prep status (transcript found, prompts generated, artifacts ready).",
      "The Classroom module offers interactive lessons with block-based content: text, quizzes, code examples, reflections, polls, and checkpoints.",
    ],
  },
  {
    id: "agents",
    icon: Bot,
    title: "AI Agents",
    content: [
      "Monitor AI agent sessions in real-time — see token usage, cost, context window utilization, and auto-refresh status.",
      "Requires an AI agent framework (like Moltbot/OpenClaw) connected via the sync endpoint.",
      "If no agent framework is connected, this module can be disabled in Settings.",
    ],
  },
  {
    id: "cron",
    icon: Clock,
    title: "Cron Jobs",
    content: [
      "Full CRUD management for scheduled tasks: create, edit, delete, duplicate, enable/disable.",
      "View run history with success/failure status and health summary.",
      "Synced from your agent framework or managed manually.",
    ],
  },
  {
    id: "content",
    icon: Film,
    title: "Content Factory",
    content: [
      "A full content creation pipeline: Research → Ideas → Scripted → Filmed → Edited → Published.",
      "Content research items get relevance scores and can be promoted to content ideas.",
      "Manage multiple content streams with priority levels and due dates.",
    ],
  },
  {
    id: "canvas",
    icon: PenTool,
    title: "FlowCanvas",
    content: [
      "An architecture diagramming tool built on ReactFlow.",
      "Create system architecture diagrams, mind maps, and flowcharts.",
      "Diagrams can be saved to the database and organized by project.",
    ],
  },
  {
    id: "knowledge",
    icon: Brain,
    title: "Knowledge Graph",
    content: [
      "Maps topics, learning edges, and teaching methods across students.",
      "Tracks mastery levels, confidence, encounters, and trends (improving, stable, declining).",
      "Session records link students to topics covered, methods used, and breakthroughs.",
    ],
  },
  {
    id: "dataflow",
    icon: ArrowRight,
    title: "How Data Flows",
    content: [
      "INPUT: BrainDump thoughts, calendar events, agent activity, manual entries → all flow into Convex.",
      "PROCESSING: Thoughts get triaged → promoted to Tasks/Projects/Content. Research gets scored → promoted to Ideas.",
      "OUTPUT: Morning Brief (daily digest), Kanban (task status), Project dashboards, Content pipeline, Knowledge graph.",
      "SYNC: External systems push data via the /sync endpoint with bearer token auth. A webhook endpoint (/webhook/moltbot) handles real-time events.",
    ],
  },
];

export default function Docs() {
  const [expandedSection, setExpandedSection] = useState<string | null>("overview");

  return (
    <Layout>
      <div className="max-w-3xl mx-auto py-8 px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center gap-3 mb-2">
            <BookOpen className="w-6 h-6 text-blue" />
            <h1 className="text-2xl font-bold text-white">Documentation</h1>
          </div>
          <p className="text-muted/70">
            Everything you need to know about Mission Control.
          </p>
        </motion.div>

        <div className="space-y-2">
          {sections.map((section, idx) => {
            const isExpanded = expandedSection === section.id;
            return (
              <motion.div
                key={section.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.03 }}
              >
                <button
                  onClick={() =>
                    setExpandedSection(isExpanded ? null : section.id)
                  }
                  className="w-full flex items-center gap-3 p-4 rounded-xl bg-white/[0.03] border border-white/[0.06] hover:border-white/[0.1] transition-colors text-left"
                >
                  <section.icon className="w-5 h-5 text-blue shrink-0" strokeWidth={1.5} />
                  <span className="flex-1 font-medium text-sm text-white/90">
                    {section.title}
                  </span>
                  {isExpanded ? (
                    <ChevronDown className="w-4 h-4 text-muted" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-muted" />
                  )}
                </button>

                {isExpanded && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="px-4 pb-4 pt-2 ml-8 border-l border-white/[0.06]"
                  >
                    <div className="space-y-3">
                      {section.content.map((paragraph, i) => (
                        <p key={i} className="text-sm text-muted/70 leading-relaxed">
                          {paragraph}
                        </p>
                      ))}
                    </div>
                  </motion.div>
                )}
              </motion.div>
            );
          })}
        </div>

        {/* Quick tips */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-12 p-6 rounded-2xl bg-blue/5 border border-blue/10"
        >
          <h3 className="text-sm font-semibold text-blue mb-3">Quick Tips</h3>
          <ul className="space-y-2 text-sm text-muted/70">
            <li>• Use <strong className="text-white/80">BrainDump</strong> as your inbox — capture everything, triage later</li>
            <li>• The sidebar collapses on hover — pin it open with the chevron button</li>
            <li>• Toggle modules on/off in <strong className="text-white/80">Settings</strong> to declutter your navigation</li>
            <li>• Morning Brief aggregates all overnight activity — check it first thing</li>
            <li>• Tasks can be linked to Projects, Students, and Agents for cross-domain tracking</li>
          </ul>
        </motion.div>
      </div>
    </Layout>
  );
}
