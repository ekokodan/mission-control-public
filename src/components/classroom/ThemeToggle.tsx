import { motion } from "framer-motion";
import { Sun, Moon } from "lucide-react";
import { useClassroomTheme } from "../../lib/classroom-theme";

export function ThemeToggle() {
  const { isDark, toggle } = useClassroomTheme();

  return (
    <button
      onClick={toggle}
      className="fixed top-6 right-6 z-30 w-10 h-10 rounded-full backdrop-blur-sm border flex items-center justify-center transition-colors duration-500"
      style={{
        background: isDark ? "rgba(255,255,255,0.06)" : "rgba(255,255,255,0.8)",
        borderColor: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)",
      }}
      aria-label="Toggle theme"
    >
      <motion.div
        initial={false}
        animate={{ rotate: isDark ? 180 : 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      >
        {isDark ? (
          <Sun className="w-4 h-4" style={{ color: "rgba(250,248,245,0.6)" }} />
        ) : (
          <Moon className="w-4 h-4" style={{ color: "var(--cl-text-muted)" }} />
        )}
      </motion.div>
    </button>
  );
}
