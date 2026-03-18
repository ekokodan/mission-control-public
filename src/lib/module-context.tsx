import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";

export type ModuleKey = "teaching" | "aiOps" | "ventures" | "growth" | "creative";

export interface ModuleConfig {
  teaching: boolean;  // Students, Tutoring, Sessions
  aiOps: boolean;     // Agents, Cron, Brief
  ventures: boolean;  // Projects, Investing, Pipeline
  growth: boolean;    // Classroom, BrainDump, Intelligence
  creative: boolean;  // Content, Canvas
}

const DEFAULT_MODULES: ModuleConfig = {
  teaching: true,
  aiOps: true,
  ventures: true,
  growth: true,
  creative: true,
};

interface ModuleContextType {
  modules: ModuleConfig;
  isModuleEnabled: (key: ModuleKey) => boolean;
  toggleModule: (key: ModuleKey) => void;
  setModules: (m: ModuleConfig) => void;
  hasCompletedOnboarding: boolean;
  setOnboardingComplete: () => void;
}

const ModuleContext = createContext<ModuleContextType | null>(null);

const MODULES_KEY = "mc_modules";
const ONBOARDING_KEY = "mc_onboarding_complete";

export function ModuleProvider({ children }: { children: ReactNode }) {
  const [modules, setModulesState] = useState<ModuleConfig>(() => {
    try {
      const saved = localStorage.getItem(MODULES_KEY);
      return saved ? { ...DEFAULT_MODULES, ...JSON.parse(saved) } : DEFAULT_MODULES;
    } catch {
      return DEFAULT_MODULES;
    }
  });

  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState(() => {
    return localStorage.getItem(ONBOARDING_KEY) === "true";
  });

  useEffect(() => {
    localStorage.setItem(MODULES_KEY, JSON.stringify(modules));
  }, [modules]);

  const isModuleEnabled = (key: ModuleKey) => modules[key];
  const toggleModule = (key: ModuleKey) =>
    setModulesState((prev) => ({ ...prev, [key]: !prev[key] }));
  const setModules = (m: ModuleConfig) => setModulesState(m);
  const setOnboardingComplete = () => {
    localStorage.setItem(ONBOARDING_KEY, "true");
    setHasCompletedOnboarding(true);
  };

  return (
    <ModuleContext.Provider
      value={{
        modules,
        isModuleEnabled,
        toggleModule,
        setModules,
        hasCompletedOnboarding,
        setOnboardingComplete,
      }}
    >
      {children}
    </ModuleContext.Provider>
  );
}

export function useModules() {
  const ctx = useContext(ModuleContext);
  if (!ctx) throw new Error("useModules must be used within ModuleProvider");
  return ctx;
}
