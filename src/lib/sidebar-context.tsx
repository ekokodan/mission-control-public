import { createContext, useContext, useState, useEffect, useCallback, useRef, ReactNode } from "react";

interface SidebarContextValue {
  isCollapsed: boolean;
  isHoverExpanded: boolean;
  isMobileOpen: boolean;
  toggle: () => void;
  collapse: () => void;
  expand: () => void;
  toggleMobile: () => void;
  closeMobile: () => void;
  handleMouseEnter: () => void;
  handleMouseLeave: () => void;
  /** True when sidebar is visually expanded (either pinned open or hover-expanded) */
  isExpanded: boolean;
}

const SidebarContext = createContext<SidebarContextValue | undefined>(undefined);

const STORAGE_KEY = "mission-control-sidebar-collapsed";

export function SidebarProvider({ children }: { children: ReactNode }) {
  const [isCollapsed, setIsCollapsed] = useState(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    // Default to collapsed
    return stored !== "false";
  });
  const [isHoverExpanded, setIsHoverExpanded] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const hoverTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const leaveTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, String(isCollapsed));
  }, [isCollapsed]);

  // Close mobile sidebar on resize to desktop
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setIsMobileOpen(false);
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const toggle = () => {
    setIsCollapsed((prev) => !prev);
    setIsHoverExpanded(false);
  };
  const collapse = () => {
    setIsCollapsed(true);
    setIsHoverExpanded(false);
  };
  const expand = () => {
    setIsCollapsed(false);
    setIsHoverExpanded(false);
  };
  const toggleMobile = () => setIsMobileOpen((prev) => !prev);
  const closeMobile = () => setIsMobileOpen(false);

  const handleMouseEnter = useCallback(() => {
    // Only hover-expand when the sidebar is collapsed
    if (!isCollapsed) return;
    // Clear any pending collapse
    if (leaveTimeout.current) {
      clearTimeout(leaveTimeout.current);
      leaveTimeout.current = null;
    }
    // Small delay to avoid accidental triggers when mousing across
    hoverTimeout.current = setTimeout(() => {
      setIsHoverExpanded(true);
    }, 200);
  }, [isCollapsed]);

  const handleMouseLeave = useCallback(() => {
    // Clear any pending expand
    if (hoverTimeout.current) {
      clearTimeout(hoverTimeout.current);
      hoverTimeout.current = null;
    }
    // Delay collapse so user can move mouse briefly outside
    leaveTimeout.current = setTimeout(() => {
      setIsHoverExpanded(false);
    }, 300);
  }, []);

  // Cleanup timeouts
  useEffect(() => {
    return () => {
      if (hoverTimeout.current) clearTimeout(hoverTimeout.current);
      if (leaveTimeout.current) clearTimeout(leaveTimeout.current);
    };
  }, []);

  // Visual state: expanded if pinned open OR hover-expanded
  const isExpanded = !isCollapsed || isHoverExpanded;

  return (
    <SidebarContext.Provider value={{
      isCollapsed,
      isHoverExpanded,
      isMobileOpen,
      toggle,
      collapse,
      expand,
      toggleMobile,
      closeMobile,
      handleMouseEnter,
      handleMouseLeave,
      isExpanded,
    }}>
      {children}
    </SidebarContext.Provider>
  );
}

export function useSidebar() {
  const context = useContext(SidebarContext);
  if (!context) {
    throw new Error("useSidebar must be used within SidebarProvider");
  }
  return context;
}
