import { useAuth } from "../lib/auth";
import { Search, Bell, LogOut, Menu } from "lucide-react";
import { useSidebar } from "../lib/sidebar-context";

export default function Header() {
  const { logout } = useAuth();
  const { isExpanded, toggleMobile } = useSidebar();

  return (
    <header
      className={`fixed top-0 right-0 left-0 h-14 bg-bg/60 backdrop-blur-2xl border-b border-white/[0.04] z-30 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        isExpanded ? "lg:pl-64" : "lg:pl-16"
      }`}
    >
      <div className="h-full px-4 sm:px-6 flex items-center justify-between">
        {/* Left: Hamburger (mobile) + Logo */}
        <div className="flex items-center gap-3">
          {/* Mobile hamburger */}
          <button
            onClick={toggleMobile}
            className="lg:hidden p-2 rounded-lg hover:bg-white/[0.04] transition-colors text-muted hover:text-white/70"
            title="Open menu"
          >
            <Menu className="w-5 h-5" strokeWidth={2} />
          </button>

          {/* Logo */}
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-blue to-purple flex items-center justify-center">
              <div className="w-2 h-2 rounded-full bg-white" />
            </div>
            <h1 className="font-sans font-semibold text-sm tracking-tight text-white/90 hidden sm:block">
              Mission Control
            </h1>
          </div>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-1 sm:gap-2">
          {/* Command Palette Trigger */}
          <button
            className="p-2 rounded-lg hover:bg-white/[0.04] transition-colors text-muted hover:text-white/70 group hidden sm:flex items-center gap-1.5"
            title="Command Palette (⌘K)"
          >
            <Search className="w-4 h-4" strokeWidth={2} />
            <span className="text-xs font-mono text-muted/60 group-hover:text-muted/80 transition-colors">
              ⌘K
            </span>
          </button>

          {/* Search icon only on mobile */}
          <button
            className="sm:hidden p-2 rounded-lg hover:bg-white/[0.04] transition-colors text-muted hover:text-white/70"
            title="Search"
          >
            <Search className="w-4 h-4" strokeWidth={2} />
          </button>

          {/* Notifications */}
          <button
            className="relative p-2 rounded-lg hover:bg-white/[0.04] transition-colors text-muted hover:text-white/70"
            title="Notifications"
          >
            <Bell className="w-4 h-4" strokeWidth={2} />
          </button>

          {/* Logout */}
          <button
            onClick={logout}
            className="p-2 rounded-lg hover:bg-white/[0.04] transition-colors text-muted hover:text-red"
            title="Logout"
          >
            <LogOut className="w-4 h-4" strokeWidth={2} />
          </button>
        </div>
      </div>
    </header>
  );
}
