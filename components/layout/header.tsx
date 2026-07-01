'use client';

import { useState } from 'react';
import { useTheme } from 'next-themes';
import Link from 'next/link';
import {
  Search, Bell, Moon, Sun, Menu, Command,
  ChevronDown, LogOut, User, Settings,
  CheckCircle, AlertCircle, Info, X
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { AnimatePresence, motion } from 'framer-motion';

interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'success' | 'warning' | 'info' | 'error';
  time: string;
  read: boolean;
}

const demoNotifications: Notification[] = [
  { id: '1', title: 'New Registration', message: 'Sohna Khan applied for Domestic Electrician course', type: 'info', time: '2 min ago', read: false },
  { id: '2', title: 'Attendance Request', message: 'Ahmed Ali requested attendance for June 25', type: 'warning', time: '15 min ago', read: false },
  { id: '3', title: 'Bulk Attendance Marked', message: '145 students marked present successfully', type: 'success', time: '1 hour ago', read: true },
  { id: '4', title: 'Course Completed', message: 'Batch 2025-B completed Web Dev course', type: 'success', time: '3 hours ago', read: true },
];

const notifIcon = { success: CheckCircle, warning: AlertCircle, info: Info, error: AlertCircle };
const notifColor = { success: 'text-emerald-500', warning: 'text-amber-500', info: 'text-blue-500', error: 'text-red-500' };

interface HeaderProps {
  sidebarCollapsed: boolean;
  onSidebarToggle: () => void;
  onMobileSidebarOpen: () => void;
  onSearchOpen: () => void;
}

export function Header({ sidebarCollapsed, onSidebarToggle, onMobileSidebarOpen, onSearchOpen }: HeaderProps) {
  const { resolvedTheme, setTheme } = useTheme();
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifications, setNotifications] = useState(demoNotifications);

  const unread = notifications.filter(n => !n.read).length;
  const markAllRead = () => setNotifications(prev => prev.map(n => ({ ...n, read: true })));

  return (
    <header className="sticky top-0 z-20 h-[60px] border-b border-border bg-white/95 dark:bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-white/80 dark:supports-[backdrop-filter]:bg-background/80 flex items-center px-4 gap-3">
      {/* Sidebar toggle — desktop */}
      <button
        onClick={onSidebarToggle}
        className="hidden lg:flex items-center justify-center h-8 w-8 rounded-lg border border-border text-slate-500 hover:text-[#67B437] hover:border-[#67B437]/40 hover:bg-[#e8f5dc] dark:text-muted-foreground dark:hover:text-foreground dark:hover:bg-muted transition-colors"
      >
        <Menu className="h-4 w-4" />
      </button>

      {/* Mobile hamburger */}
      <button
        onClick={onMobileSidebarOpen}
        className="lg:hidden flex items-center justify-center h-8 w-8 rounded-lg border border-border text-slate-500 hover:text-[#67B437] hover:bg-[#e8f5dc] transition-colors"
      >
        <Menu className="h-4 w-4" />
      </button>

      {/* Search bar */}
      <button
        onClick={onSearchOpen}
        className="flex-1 max-w-md flex items-center gap-2 h-9 px-3 rounded-lg border border-border bg-slate-50 dark:bg-muted/50 text-slate-400 dark:text-muted-foreground text-sm hover:border-[#67B437]/50 hover:bg-[#e8f5dc]/50 dark:hover:bg-muted transition-colors"
      >
        <Search className="h-3.5 w-3.5" />
        <span className="flex-1 text-left">Search students, courses...</span>
        <kbd className="hidden sm:flex items-center gap-1 text-[10px] bg-white dark:bg-background border border-border px-1.5 py-0.5 rounded text-slate-400">
          <Command className="h-2.5 w-2.5" />K
        </kbd>
      </button>

      <div className="flex items-center gap-1 ml-auto">
        {/* Theme toggle */}
        <button
          onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
          className="h-8 w-8 flex items-center justify-center rounded-lg border border-border text-slate-500 hover:text-[#67B437] hover:bg-[#e8f5dc] dark:text-muted-foreground dark:hover:text-foreground dark:hover:bg-muted transition-colors"
          title="Toggle theme"
        >
          {resolvedTheme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => { setNotifOpen(o => !o); setProfileOpen(false); }}
            className="relative h-8 w-8 flex items-center justify-center rounded-lg border border-border text-slate-500 hover:text-[#67B437] hover:bg-[#e8f5dc] dark:text-muted-foreground dark:hover:text-foreground dark:hover:bg-muted transition-colors"
          >
            <Bell className="h-4 w-4" />
            {unread > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-[#67B437] text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                {unread}
              </span>
            )}
          </button>

          <AnimatePresence>
            {notifOpen && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.95 }}
                transition={{ duration: 0.15 }}
                className="absolute right-0 top-10 w-80 bg-popover border border-border rounded-xl shadow-xl z-50 overflow-hidden"
              >
                <div className="flex items-center justify-between px-4 py-3 border-b border-border">
                  <h4 className="font-semibold text-sm">Notifications</h4>
                  <div className="flex items-center gap-2">
                    {unread > 0 && (
                      <button onClick={markAllRead} className="text-xs text-[#67B437] hover:underline">Mark all read</button>
                    )}
                    <button onClick={() => setNotifOpen(false)} className="text-muted-foreground hover:text-foreground">
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                <div className="max-h-72 overflow-y-auto divide-y divide-border">
                  {notifications.map(n => {
                    const Icon = notifIcon[n.type];
                    return (
                      <div key={n.id} className={cn('flex gap-3 px-4 py-3 text-sm hover:bg-muted/50 transition-colors', !n.read && 'bg-[#e8f5dc]/30')}>
                        <Icon className={cn('h-4 w-4 mt-0.5 shrink-0', notifColor[n.type])} />
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-foreground leading-snug">{n.title}</p>
                          <p className="text-muted-foreground text-xs mt-0.5 leading-snug">{n.message}</p>
                          <p className="text-muted-foreground/60 text-[10px] mt-1">{n.time}</p>
                        </div>
                        {!n.read && <div className="w-2 h-2 bg-[#67B437] rounded-full mt-1 shrink-0" />}
                      </div>
                    );
                  })}
                </div>
                <div className="px-4 py-2 border-t border-border">
                  <button className="text-xs text-[#67B437] hover:underline w-full text-center">View all notifications</button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Profile */}
        <div className="relative">
          <button
            onClick={() => { setProfileOpen(o => !o); setNotifOpen(false); }}
            className="flex items-center gap-2 h-8 pl-1 pr-2 rounded-lg border border-border hover:bg-[#e8f5dc] dark:hover:bg-muted transition-colors"
          >
            <div className="w-6 h-6 rounded-full bg-[#67B437] flex items-center justify-center text-[10px] font-bold text-white">A</div>
            <ChevronDown className="h-3 w-3 text-muted-foreground" />
          </button>

          <AnimatePresence>
            {profileOpen && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.95 }}
                transition={{ duration: 0.15 }}
                className="absolute right-0 top-10 w-52 bg-popover border border-border rounded-xl shadow-xl z-50 overflow-hidden py-1"
              >
                <div className="px-4 py-3 border-b border-border">
                  <p className="font-semibold text-sm">Admin User</p>
                  <p className="text-xs text-muted-foreground">admin@saylani.org</p>
                </div>
                <Link href="/profile" onClick={() => setProfileOpen(false)}>
                  <div className="flex items-center gap-2.5 px-4 py-2 text-sm hover:bg-muted transition-colors cursor-pointer">
                    <User className="h-4 w-4 text-muted-foreground" />Profile
                  </div>
                </Link>
                <Link href="/settings" onClick={() => setProfileOpen(false)}>
                  <div className="flex items-center gap-2.5 px-4 py-2 text-sm hover:bg-muted transition-colors cursor-pointer">
                    <Settings className="h-4 w-4 text-muted-foreground" />Settings
                  </div>
                </Link>
                <div className="border-t border-border mt-1 pt-1">
                  <Link href="/login">
                    <div className="flex items-center gap-2.5 px-4 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors cursor-pointer">
                      <LogOut className="h-4 w-4" />Sign out
                    </div>
                  </Link>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}
