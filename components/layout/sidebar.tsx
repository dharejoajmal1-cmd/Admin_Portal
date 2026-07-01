'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, CalendarCheck, ClipboardList,
  UserCheck, Settings, ChevronDown, GraduationCap,
  BarChart3, User, Layers, X,
  CalendarDays, Building2, RefreshCw
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { SaylaniLogo } from '@/components/logo/saylani-logo';

interface NavItem {
  label: string;
  href?: string;
  icon: React.ElementType;
  children?: NavItem[];
  badge?: number;
}

const navItems: NavItem[] = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { label: 'Students', href: '/students', icon: GraduationCap },
  {
    label: 'Attendance', icon: CalendarCheck,
    children: [
      { label: 'Mark Attendance', href: '/attendance', icon: CalendarCheck },
      { label: 'Bulk Attendance', href: '/attendance/bulk', icon: Layers },
      { label: 'View Attendance', href: '/attendance/view', icon: CalendarDays },
      { label: 'Requests', href: '/attendance/requests', icon: ClipboardList, badge: 3 },
    ],
  },
  {
    label: 'Trainers', icon: UserCheck,
    children: [
      { label: 'Trainers', href: '/trainers', icon: UserCheck },
      { label: 'Attendance', href: '/trainers/attendance', icon: CalendarCheck },
    ],
  },
  { label: 'Updation', href: '/updation', icon: RefreshCw },
  { label: 'Administration', href: '/administration', icon: Building2 },
  { label: 'Analytics', href: '/analytics', icon: BarChart3 },
  { label: 'Profile', href: '/profile', icon: User },
  { label: 'Settings', href: '/settings', icon: Settings },
];

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
  mobileOpen: boolean;
  onMobileClose: () => void;
}

function NavItemComponent({ item, collapsed }: { item: NavItem; collapsed: boolean }) {
  const pathname = usePathname();
  const isActive = item.href
    ? pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href + '/'))
    : false;
  const isChildActive = item.children?.some(c => c.href && (pathname === c.href || pathname.startsWith(c.href + '/')));
  const [open, setOpen] = useState(() => isChildActive ?? false);

  const hasChildren = !!item.children?.length;

  if (hasChildren) {
    return (
      <div>
        <button
          onClick={() => setOpen(o => !o)}
          className={cn(
            'sidebar-item w-full',
            (isChildActive || open)
              ? 'text-[#67B437] bg-[#e8f5dc] dark:bg-[#67B437]/10'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-[#67B437]'
          )}
        >
          <item.icon className="shrink-0 h-4 w-4" />
          <AnimatePresence>
            {!collapsed && (
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex-1 text-left truncate"
              >
                {item.label}
              </motion.span>
            )}
          </AnimatePresence>
          {!collapsed && (
            <motion.div animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.2 }}>
              <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
            </motion.div>
          )}
        </button>

        <AnimatePresence initial={false}>
          {open && !collapsed && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden pl-4 mt-0.5"
            >
              <div className="border-l-2 border-slate-100 dark:border-slate-700 pl-3 space-y-0.5 py-1">
                {item.children?.map(child => (
                  <NavItemComponent key={child.href} item={child} collapsed={false} />
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  return (
    <Link href={item.href!}>
      <div
        className={cn(
          'sidebar-item group relative',
          isActive
            ? 'bg-[#67B437] text-white shadow-sm shadow-[#67B437]/30'
            : 'text-slate-600 dark:text-slate-400 hover:bg-[#e8f5dc] dark:hover:bg-[#67B437]/10 hover:text-[#4f8c28] dark:hover:text-[#67B437]'
        )}
      >
        <item.icon className="shrink-0 h-4 w-4" />
        <AnimatePresence>
          {!collapsed && (
            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex-1 truncate"
            >
              {item.label}
            </motion.span>
          )}
        </AnimatePresence>
        {!collapsed && item.badge && (
          <span className="ml-auto bg-[#67B437] text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full leading-none">
            {item.badge}
          </span>
        )}
        {collapsed && (
          <div className="absolute left-full ml-2 px-2.5 py-1.5 bg-slate-900 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap z-50 shadow-xl border border-slate-700 transition-opacity">
            {item.label}
          </div>
        )}
      </div>
    </Link>
  );
}

export function Sidebar({ collapsed, onToggle, mobileOpen, onMobileClose }: SidebarProps) {
  const sidebarContent = (
    <div className="flex flex-col h-full bg-white dark:bg-[hsl(var(--sidebar-bg))] border-r border-[hsl(var(--sidebar-border))]">
      {/* Logo */}
      <div className="flex items-center justify-center px-3 border-b border-[hsl(var(--sidebar-border))] h-[60px] shrink-0 overflow-hidden">
        <AnimatePresence mode="wait">
          {!collapsed ? (
            <motion.div key="full" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="w-full">
              <SaylaniLogo variant="full" width={170} />
            </motion.div>
          ) : (
            <motion.div key="icon" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <SaylaniLogo variant="icon" iconClassName="w-8 h-8" />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-0.5">
        {!collapsed && (
          <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-slate-400 dark:text-slate-500 px-3 mb-2">
            NAVIGATION
          </p>
        )}
        {navItems.map(item => (
          <NavItemComponent key={item.label} item={item} collapsed={collapsed} />
        ))}
      </nav>

      {/* Bottom user section */}
      <div className="border-t border-[hsl(var(--sidebar-border))] p-3 shrink-0">
        <Link href="/profile">
          <div className="flex items-center gap-2.5 px-2 py-2 rounded-lg hover:bg-[#e8f5dc] dark:hover:bg-[#67B437]/10 transition-colors cursor-pointer group">
            <div className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 text-xs font-bold text-white bg-[#67B437] shadow-sm">
              A
            </div>
            <AnimatePresence>
              {!collapsed && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex-1 min-w-0"
                >
                  <p className="text-xs font-semibold text-slate-700 dark:text-slate-200 truncate">Admin User</p>
                  <p className="text-[10px] text-slate-400 truncate">admin@saylani.org</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </Link>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <motion.aside
        animate={{ width: collapsed ? 64 : 260 }}
        transition={{ duration: 0.25, ease: 'easeInOut' }}
        className="hidden lg:flex flex-col fixed left-0 top-0 bottom-0 z-30 overflow-hidden shadow-sm"
      >
        {sidebarContent}
      </motion.aside>

      {/* Mobile overlay + sidebar */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-black/40 lg:hidden backdrop-blur-sm"
              onClick={onMobileClose}
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'spring', damping: 28, stiffness: 200 }}
              className="fixed left-0 top-0 bottom-0 z-50 w-[260px] lg:hidden shadow-xl"
            >
              {sidebarContent}
              <button
                onClick={onMobileClose}
                className="absolute top-3 right-3 p-1 rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
