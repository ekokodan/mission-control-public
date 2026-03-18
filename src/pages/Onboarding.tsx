import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Zap,
  Users,
  Bot,
  FolderOpen,
  BookOpen,
  Film,
  ArrowRight,
  Check,
  Globe,
} from "lucide-react";
import { useModules, ModuleKey, ModuleConfig } from "../lib/module-context";

interface ModuleOption {
  key: ModuleKey;
  icon: any;
  label: string;
  description: string;
  examples: string;
}

const moduleOptions: ModuleOption[] = [
  {
    key: "teaching",
    icon: Users,
    label: "Teaching",
    description: "Student management, session scheduling, and tutoring tools",
    examples: "Students, Sessions, Classroom",
  },
  {
    key: "aiOps",
    icon: Bot,
    label: "AI Operations",
    description: "AI agent monitoring, cron jobs, and automated workflows",
    examples: "Agents, Cron Jobs, Morning Brief",
  },
  {
    key: "ventures",
    icon: FolderOpen,
    label: "Ventures",
    description: "Project tracking, investing, and business pipeline",
    examples: "Projects, Investing, Pipeline",
  },
  {
    key: "growth",
    icon: BookOpen,
    label: "Growth",
    description: "Self-paced learning, thought capture, and knowledge mapping",
    examples: "Classroom, BrainDump, Knowledge Graph",
  },
  {
    key: "creative",
    icon: Film,
    label: "Creative",
    description: "Content creation pipeline and architecture diagrams",
    examples: "Content Factory, FlowCanvas",
  },
];

const timezones = [
  "America/Toronto",
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Los_Angeles",
  "America/Vancouver",
  "Europe/London",
  "Europe/Paris",
  "Europe/Berlin",
  "Asia/Tokyo",
  "Asia/Singapore",
  "Australia/Sydney",
  "Africa/Johannesburg",
  "Africa/Lagos",
];

export default function Onboarding() {
  const { setModules, setOnboardingComplete } = useModules();
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [timezone, setTimezone] = useState(
    Intl.DateTimeFormat().resolvedOptions().timeZone
  );
  const [selectedModules, setSelectedModules] = useState<ModuleConfig>({
    teaching: false,
    aiOps: false,
    ventures: true,
    growth: true,
    creative: false,
  });

  const toggleModule = (key: ModuleKey) =>
    setSelectedModules((prev) => ({ ...prev, [key]: !prev[key] }));

  const finish = () => {
    setModules(selectedModules);
    localStorage.setItem("mc_user_name", name);
    localStorage.setItem("mc_timezone", timezone);
    setOnboardingComplete();
  };

  const steps = [
    // Step 0: Welcome
    <motion.div
      key="welcome"
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -30 }}
      className="flex flex-col items-center text-center max-w-lg mx-auto"
    >
      <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-blue to-purple flex items-center justify-center mb-8">
        <Zap className="w-10 h-10 text-white" />
      </div>
      <h1 className="text-3xl font-bold text-white mb-3">Welcome to Mission Control</h1>
      <p className="text-muted/80 text-lg mb-8 leading-relaxed">
        Your unified command center for managing projects, ideas, learning, and workflows — all in one place.
      </p>
      <button
        onClick={() => setStep(1)}
        className="flex items-center gap-2 px-8 py-3.5 rounded-xl bg-blue hover:bg-blue/90 text-white font-semibold text-base transition-colors"
      >
        Get Started <ArrowRight className="w-5 h-5" />
      </button>
    </motion.div>,

    // Step 1: Name & Timezone
    <motion.div
      key="profile"
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -30 }}
      className="max-w-md mx-auto w-full"
    >
      <h2 className="text-2xl font-bold text-white mb-2">About You</h2>
      <p className="text-muted/70 mb-8">Just the basics to personalize your experience.</p>

      <div className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-white/80 mb-2">Your name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Daniel"
            className="w-full px-4 py-3 rounded-xl bg-white/[0.05] border border-white/[0.08] text-white placeholder:text-muted/40 focus:outline-none focus:border-blue/50 transition-colors"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-white/80 mb-2">
            <Globe className="w-4 h-4 inline mr-1.5" />
            Timezone
          </label>
          <select
            value={timezone}
            onChange={(e) => setTimezone(e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-white/[0.05] border border-white/[0.08] text-white focus:outline-none focus:border-blue/50 transition-colors appearance-none"
          >
            {timezones.map((tz) => (
              <option key={tz} value={tz} className="bg-[#111]">
                {tz.replace(/_/g, " ")}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex gap-3 mt-8">
        <button
          onClick={() => setStep(0)}
          className="px-6 py-3 rounded-xl bg-white/[0.05] text-muted hover:text-white transition-colors"
        >
          Back
        </button>
        <button
          onClick={() => setStep(2)}
          disabled={!name.trim()}
          className="flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-blue hover:bg-blue/90 text-white font-semibold transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Continue <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </motion.div>,

    // Step 2: Module selection
    <motion.div
      key="modules"
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -30 }}
      className="max-w-lg mx-auto w-full"
    >
      <h2 className="text-2xl font-bold text-white mb-2">Choose Your Modules</h2>
      <p className="text-muted/70 mb-6">
        Enable the domains relevant to you. You can always change this later in Settings.
      </p>

      <div className="space-y-3">
        {moduleOptions.map((mod) => {
          const isActive = selectedModules[mod.key];
          return (
            <button
              key={mod.key}
              onClick={() => toggleModule(mod.key)}
              className={`w-full flex items-start gap-4 p-4 rounded-xl border transition-all text-left ${
                isActive
                  ? "bg-blue/10 border-blue/30"
                  : "bg-white/[0.03] border-white/[0.06] hover:border-white/[0.12]"
              }`}
            >
              <div
                className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                  isActive ? "bg-blue/20" : "bg-white/[0.06]"
                }`}
              >
                <mod.icon
                  className={`w-5 h-5 ${isActive ? "text-blue" : "text-muted/60"}`}
                  strokeWidth={1.5}
                />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className={`font-semibold text-sm ${isActive ? "text-white" : "text-white/70"}`}>
                    {mod.label}
                  </span>
                  {isActive && <Check className="w-4 h-4 text-blue" />}
                </div>
                <p className="text-xs text-muted/60 mt-0.5">{mod.description}</p>
                <p className="text-[10px] text-muted/40 mt-1 font-mono">{mod.examples}</p>
              </div>
            </button>
          );
        })}
      </div>

      <div className="flex gap-3 mt-8">
        <button
          onClick={() => setStep(1)}
          className="px-6 py-3 rounded-xl bg-white/[0.05] text-muted hover:text-white transition-colors"
        >
          Back
        </button>
        <button
          onClick={finish}
          className="flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-blue hover:bg-blue/90 text-white font-semibold transition-colors"
        >
          Launch Mission Control <Zap className="w-4 h-4" />
        </button>
      </div>
    </motion.div>,
  ];

  return (
    <div className="min-h-screen bg-bg flex items-center justify-center px-6 py-12">
      {/* Step indicators */}
      <div className="fixed top-8 left-1/2 -translate-x-1/2 flex gap-2">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className={`h-1 rounded-full transition-all duration-300 ${
              i <= step ? "w-8 bg-blue" : "w-4 bg-white/10"
            }`}
          />
        ))}
      </div>

      <AnimatePresence mode="wait">{steps[step]}</AnimatePresence>
    </div>
  );
}
