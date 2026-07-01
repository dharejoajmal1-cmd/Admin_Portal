'use client';

import { useState, useEffect, Suspense, lazy } from 'react';
import { Sidebar } from '@/components/layout/sidebar';
import { Header } from '@/components/layout/header';
import { motion } from 'framer-motion';

// Lazy load command palette — it's heavy and only used on demand
const CommandPalette = lazy(() =>
  import('@/components/layout/command-palette').then(m => ({ default: m.CommandPalette }))
);

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setCommandOpen(o => !o);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed(o => !o)}
        mobileOpen={mobileSidebarOpen}
        onMobileClose={() => setMobileSidebarOpen(false)}
      />

      <motion.div
        animate={{ marginLeft: sidebarCollapsed ? 64 : 260 }}
        transition={{ duration: 0.22, ease: [0.4, 0, 0.2, 1] }}
        className="hidden lg:block"
      >
        <Header
          sidebarCollapsed={sidebarCollapsed}
          onSidebarToggle={() => setSidebarCollapsed(o => !o)}
          onMobileSidebarOpen={() => setMobileSidebarOpen(true)}
          onSearchOpen={() => setCommandOpen(true)}
        />
        <main className="min-h-[calc(100vh-60px)] p-6 lg:p-8">
          {children}
        </main>
      </motion.div>

      {/* Mobile layout */}
      <div className="lg:hidden">
        <Header
          sidebarCollapsed={false}
          onSidebarToggle={() => setSidebarCollapsed(o => !o)}
          onMobileSidebarOpen={() => setMobileSidebarOpen(true)}
          onSearchOpen={() => setCommandOpen(true)}
        />
        <main className="min-h-[calc(100vh-60px)] p-4">
          {children}
        </main>
      </div>

      {commandOpen && (
        <Suspense fallback={null}>
          <CommandPalette open={commandOpen} onClose={() => setCommandOpen(false)} />
        </Suspense>
      )}
    </div>
  );
}
