import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./lib/auth";
import { ThemeProvider } from "./lib/theme-context";
import { ModuleProvider, useModules } from "./lib/module-context";
import Login from "./pages/Login";
import Home from "./pages/Home";
import Gateway from "./pages/Gateway";
import Dashboard from "./pages/Dashboard";
import Agents from "./pages/Agents";
import Tasks from "./pages/Tasks";
import Tutoring from "./pages/Tutoring";
import Sessions from "./pages/Sessions";
import Projects from "./pages/Projects";
import Classroom from "./pages/Classroom";
import Orchestrator from "./pages/Orchestrator";
import Intelligence from "./pages/Intelligence";
import BrainDump from "./pages/BrainDump";
import Investing from "./pages/Investing";
import Portfolio from "./pages/Portfolio";
import FlowCanvasPage from "./pages/FlowCanvasPage";
import CronJobs from "./pages/CronJobs";
import Comms from "./pages/Comms";
import Students from "./pages/Students";
import Content from "./pages/Content";
import Workspace from "./pages/Workspace";
import Settings from "./pages/Settings";
import MorningBrief from "./pages/MorningBrief";
import Onboarding from "./pages/Onboarding";
import Docs from "./pages/Docs";
import MobileNav from "./components/MobileNav";
import { QuarterlyGoals, MonthlyGoals, WeeklyGoals } from "./pages/brain-dump";

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  const { hasCompletedOnboarding } = useModules();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-blue border-t-transparent rounded-full animate-spin" />
          <p className="text-muted">Initializing...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Show onboarding for first-time users
  if (!hasCompletedOnboarding) {
    return <Onboarding />;
  }

  return <>{children}</>;
}

function AppRoutes() {
  const { isAuthenticated } = useAuth();
  const { hasCompletedOnboarding } = useModules();

  return (
    <>
      <Routes>
        <Route path="/login" element={<Login />} />
        {/* GATEWAY — full-screen landing, no Layout wrapper */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Gateway />
            </ProtectedRoute>
          }
        />
        {/* HOME — dashboard overview, accessible via /home */}
        <Route
          path="/home"
          element={
            <ProtectedRoute>
              <Home />
            </ProtectedRoute>
          }
        />
        {/* MORNING BRIEF — daily command debrief */}
        <Route
          path="/brief"
          element={
            <ProtectedRoute>
              <MorningBrief />
            </ProtectedRoute>
          }
        />
        <Route
          path="/agents"
          element={
            <ProtectedRoute>
              <Agents />
            </ProtectedRoute>
          }
        />
        <Route
          path="/cron"
          element={
            <ProtectedRoute>
              <CronJobs />
            </ProtectedRoute>
          }
        />
        <Route
          path="/comms"
          element={
            <ProtectedRoute>
              <Comms />
            </ProtectedRoute>
          }
        />
        <Route
          path="/workspace"
          element={
            <ProtectedRoute>
              <Workspace />
            </ProtectedRoute>
          }
        />
        <Route
          path="/settings"
          element={
            <ProtectedRoute>
              <Settings />
            </ProtectedRoute>
          }
        />
        <Route
          path="/docs"
          element={
            <ProtectedRoute>
              <Docs />
            </ProtectedRoute>
          }
        />
        {/* TEACHING */}
        <Route
          path="/students"
          element={
            <ProtectedRoute>
              <Students />
            </ProtectedRoute>
          }
        />
        <Route
          path="/sessions"
          element={
            <ProtectedRoute>
              <Sessions />
            </ProtectedRoute>
          }
        />
        {/* Keep old /tutoring route for backwards compatibility */}
        <Route
          path="/tutoring"
          element={
            <ProtectedRoute>
              <Tutoring />
            </ProtectedRoute>
          }
        />
        <Route
          path="/classroom"
          element={
            <ProtectedRoute>
              <Classroom />
            </ProtectedRoute>
          }
        />
        {/* VENTURES */}
        <Route
          path="/projects"
          element={
            <ProtectedRoute>
              <Projects />
            </ProtectedRoute>
          }
        />
        <Route
          path="/investing"
          element={
            <ProtectedRoute>
              <Investing />
            </ProtectedRoute>
          }
        />
        <Route
          path="/portfolio"
          element={
            <ProtectedRoute>
              <Portfolio />
            </ProtectedRoute>
          }
        />
        <Route
          path="/pipeline"
          element={
            <ProtectedRoute>
              <Orchestrator />
            </ProtectedRoute>
          }
        />
        {/* Keep old /orchestrator route for backwards compatibility */}
        <Route
          path="/orchestrator"
          element={
            <ProtectedRoute>
              <Orchestrator />
            </ProtectedRoute>
          }
        />
        {/* GROWTH */}
        <Route
          path="/brain-dump"
          element={
            <ProtectedRoute>
              <BrainDump />
            </ProtectedRoute>
          }
        />
        <Route
          path="/intelligence"
          element={
            <ProtectedRoute>
              <Intelligence />
            </ProtectedRoute>
          }
        />
        {/* CREATIVE */}
        <Route
          path="/content"
          element={
            <ProtectedRoute>
              <Content />
            </ProtectedRoute>
          }
        />
        <Route
          path="/canvas"
          element={
            <ProtectedRoute>
              <FlowCanvasPage />
            </ProtectedRoute>
          }
        />
        {/* Legacy routes */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/tasks"
          element={
            <ProtectedRoute>
              <Tasks />
            </ProtectedRoute>
          }
        />
        {/* Brain Dump sub-pages */}
        <Route
          path="/brain-dump/quarterly"
          element={
            <ProtectedRoute>
              <QuarterlyGoals />
            </ProtectedRoute>
          }
        />
        <Route
          path="/brain-dump/monthly"
          element={
            <ProtectedRoute>
              <MonthlyGoals />
            </ProtectedRoute>
          }
        />
        <Route
          path="/brain-dump/weekly"
          element={
            <ProtectedRoute>
              <WeeklyGoals />
            </ProtectedRoute>
          }
        />
      </Routes>

      {/* Mobile bottom nav — only show when authenticated and onboarded */}
      {isAuthenticated && hasCompletedOnboarding && <MobileNav />}
    </>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <ModuleProvider>
        <AuthProvider>
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </AuthProvider>
      </ModuleProvider>
    </ThemeProvider>
  );
}
