import { ReactNode } from "react";
import Header from "./Header";
import Sidebar from "./Sidebar";
import { SidebarProvider, useSidebar } from "../lib/sidebar-context";
import { useKeyboardShortcuts } from "../hooks/useKeyboardShortcuts";

interface LayoutProps {
  children: ReactNode;
}

function LayoutInner({ children }: LayoutProps) {
  const { isExpanded } = useSidebar();
  useKeyboardShortcuts();

  return (
    <div className="min-h-screen bg-bg">
      <Sidebar />
      <Header />
      
      <main
        className={`min-h-[calc(100vh-3.5rem)] mt-14 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          isExpanded ? "lg:ml-64" : "lg:ml-16"
        }`}
      >
        <div>
          {children}
        </div>
      </main>
    </div>
  );
}

export default function Layout({ children }: LayoutProps) {
  return (
    <SidebarProvider>
      <LayoutInner>{children}</LayoutInner>
    </SidebarProvider>
  );
}
