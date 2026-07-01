'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, LayoutDashboard, Users, CalendarCheck, BookOpen,
  UserCheck, BarChart3, User, Settings, Building2,
  Layers, ClipboardList, ArrowRight, Command
} from 'lucide-react';

const commands = [
  { id: 'dashboard', label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, group: 'Pages' },
  { id: 'students', label: 'Students', href: '/students', icon: Users, group: 'Pages' },
  { id: 'attendance', label: 'Mark Attendance', href: '/attendance', icon: CalendarCheck, group: 'Pages' },
  { id: 'bulk-attendance', label: 'Bulk Attendance', href: '/attendance/bulk', icon: Layers, group: 'Pages' },
  { id: 'attendance-requests', label: 'Attendance Requests', href: '/attendance/requests', icon: ClipboardList, group: 'Pages' },
  { id: 'registrations', label: 'Registrations', href: '/registrations', icon: BookOpen, group: 'Pages' },
  { id: 'trainers', label: 'Trainers', href: '/trainers', icon: UserCheck, group: 'Pages' },
  { id: 'administration', label: 'Administration', href: '/administration', icon: Building2, group: 'Pages' },
  { id: 'analytics', label: 'Analytics', href: '/analytics', icon: BarChart3, group: 'Pages' },
  { id: 'profile', label: 'Profile', href: '/profile', icon: User, group: 'Pages' },
  { id: 'settings', label: 'Settings', href: '/settings', icon: Settings, group: 'Pages' },
];

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
}

export function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(0);

  const filtered = query
    ? commands.filter(c => c.label.toLowerCase().includes(query.toLowerCase()))
    : commands;

  useEffect(() => {
    setSelected(0);
  }, [query]);

  useEffect(() => {
    if (!open) {
      setQuery('');
      setSelected(0);
    }
  }, [open]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
      }
      if (!open) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelected(s => Math.min(s + 1, filtered.length - 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelected(s => Math.max(s - 1, 0));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (filtered[selected]) {
          router.push(filtered[selected].href);
          onClose();
        }
      } else if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, filtered, selected, router, onClose]);

  const groups = Array.from(new Set(filtered.map(c => c.group)));

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
            onClick={onClose}
          />
          <div className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh] px-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: -20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -20 }}
              transition={{ duration: 0.15, ease: 'easeOut' }}
              className="w-full max-w-lg bg-popover border border-border rounded-2xl shadow-2xl overflow-hidden"
            >
              {/* Search input */}
              <div className="flex items-center gap-3 px-4 py-3.5 border-b border-border">
                <Search className="h-4 w-4 text-muted-foreground shrink-0" />
                <input
                  autoFocus
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  placeholder="Search pages, actions..."
                  className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground text-foreground"
                />
                <kbd className="text-[10px] text-muted-foreground bg-muted border border-border px-1.5 py-0.5 rounded">ESC</kbd>
              </div>

              {/* Results */}
              <div className="max-h-80 overflow-y-auto py-2">
                {filtered.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground text-sm">
                    No results for &ldquo;{query}&rdquo;
                  </div>
                ) : (
                  groups.map(group => (
                    <div key={group}>
                      <p className="px-4 py-1.5 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/60">
                        {group}
                      </p>
                      {filtered.filter(c => c.group === group).map((cmd, idx) => {
                        const globalIdx = filtered.indexOf(cmd);
                        const Icon = cmd.icon;
                        return (
                          <button
                            key={cmd.id}
                            onMouseEnter={() => setSelected(globalIdx)}
                            onClick={() => { router.push(cmd.href); onClose(); }}
                            className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-colors ${
                              selected === globalIdx
                                ? 'bg-primary text-primary-foreground'
                                : 'text-foreground hover:bg-muted'
                            }`}
                          >
                            <Icon className="h-4 w-4 shrink-0" />
                            <span className="flex-1 text-left">{cmd.label}</span>
                            {selected === globalIdx && <ArrowRight className="h-3.5 w-3.5 opacity-60" />}
                          </button>
                        );
                      })}
                    </div>
                  ))
                )}
              </div>

              {/* Footer */}
              <div className="border-t border-border px-4 py-2 flex items-center gap-4 text-[11px] text-muted-foreground">
                <span className="flex items-center gap-1"><kbd className="bg-muted border border-border px-1 rounded text-[10px]">↑↓</kbd> navigate</span>
                <span className="flex items-center gap-1"><kbd className="bg-muted border border-border px-1 rounded text-[10px]">↵</kbd> open</span>
                <span className="flex items-center gap-1"><Command className="h-2.5 w-2.5" /><kbd className="bg-muted border border-border px-1 rounded text-[10px]">K</kbd> toggle</span>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
