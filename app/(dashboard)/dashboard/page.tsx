'use client';

import { motion } from 'framer-motion';
import {
  Users, CalendarCheck, BookOpen, TrendingUp,
  ArrowUpRight, ArrowDownRight, Clock, CheckCircle,
  AlertCircle, Plus, ChevronRight, UserCheck,
  Activity, Zap
} from 'lucide-react';
import Link from 'next/link';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { weeklyAttendanceData, courseDistributionData, monthlyEnrollmentData, mockStudents, mockRegistrations, mockAttendanceRequests } from '@/lib/mock-data';
import { cn } from '@/lib/utils';

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.05, duration: 0.4 } }),
};

const stats = [
  { label: 'Total Students', value: '2,847', change: '+12%', up: true, icon: Users, color: 'blue', sub: 'vs last month' },
  { label: 'Active Courses', value: '24', change: '+2', up: true, icon: BookOpen, color: 'emerald', sub: 'new this month' },
  { label: "Today's Attendance", value: '94.2%', change: '+1.8%', up: true, icon: CalendarCheck, color: 'violet', sub: '1,680 present' },
  { label: 'Pending Requests', value: '18', change: '-3', up: false, icon: AlertCircle, color: 'amber', sub: 'need review' },
];

const colorMap: Record<string, string> = {
  blue: 'bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-400',
  emerald: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400',
  violet: 'bg-violet-50 text-violet-600 dark:bg-violet-950 dark:text-violet-400',
  amber: 'bg-amber-50 text-amber-600 dark:bg-amber-950 dark:text-amber-400',
};

const todayClasses = [
  { time: '09:00', course: 'Web Development', trainer: 'Usman Ghani', room: 'Lab A', enrolled: 32, present: 29, status: 'ongoing' },
  { time: '11:00', course: 'Graphic Design', trainer: 'Sara Ahmed', room: 'Lab B', enrolled: 25, present: 23, status: 'upcoming' },
  { time: '14:00', course: 'AI & ML', trainer: 'Kamran Malik', room: 'Lab C', enrolled: 20, present: 0, status: 'upcoming' },
  { time: '16:00', course: 'AutoCAD', trainer: 'Nadia Hussain', room: 'Lab D', enrolled: 18, present: 0, status: 'upcoming' },
];

const activityFeed = [
  { id: 1, type: 'attendance', text: 'Bulk attendance marked for Web Dev batch', time: '5 min ago', icon: CheckCircle, color: 'text-emerald-500' },
  { id: 2, type: 'registration', text: 'New registration from Sohna Khan', time: '12 min ago', icon: UserCheck, color: 'text-blue-500' },
  { id: 3, type: 'request', text: 'Ahmed Ali submitted attendance request', time: '28 min ago', icon: AlertCircle, color: 'text-amber-500' },
  { id: 4, type: 'enrollment', text: 'Bilal Hassan enrolled in AutoCAD', time: '1 hour ago', icon: BookOpen, color: 'text-violet-500' },
  { id: 5, type: 'attendance', text: 'Fatima Zahra marked absent for today', time: '2 hours ago', icon: CalendarCheck, color: 'text-red-500' },
];

export default function DashboardPage() {
  return (
    <div className="space-y-8">
      {/* Page header */}
      <div className="flex items-start justify-between">
        <div>
          <motion.h1
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-2xl font-bold text-foreground tracking-tight"
          >
            Good morning, Admin
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="text-muted-foreground text-sm mt-1"
          >
            Here&apos;s what&apos;s happening at Saylani today.
          </motion.p>
        </div>
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex items-center gap-2"
        >
          <Link href="/attendance/bulk">
            <button className="flex items-center gap-2 h-9 px-4 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium rounded-lg transition-colors shadow-sm">
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">Quick Attendance</span>
            </button>
          </Link>
        </motion.div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            custom={i}
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            className="premium-card p-5 hover:shadow-lg transition-all duration-200 group"
          >
            <div className="flex items-start justify-between mb-4">
              <div className={cn('p-2 rounded-lg', colorMap[stat.color])}>
                <stat.icon className="h-5 w-5" />
              </div>
              <div className={cn('flex items-center gap-1 text-xs font-semibold', stat.up ? 'text-emerald-600' : 'text-red-500')}>
                {stat.up ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />}
                {stat.change}
              </div>
            </div>
            <p className="text-2xl font-bold text-foreground">{stat.value}</p>
            <p className="text-sm font-medium text-foreground mt-0.5">{stat.label}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{stat.sub}</p>
          </motion.div>
        ))}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Weekly attendance area chart */}
        <motion.div
          custom={4}
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          className="xl:col-span-2 premium-card p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-semibold text-foreground">Weekly Attendance</h3>
              <p className="text-xs text-muted-foreground mt-0.5">Students present / absent this week</p>
            </div>
            <div className="flex items-center gap-1 text-xs text-muted-foreground bg-muted px-2.5 py-1 rounded-full">
              <Activity className="h-3 w-3" />
              Live
            </div>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={weeklyAttendanceData} margin={{ top: 0, right: 0, bottom: 0, left: -20 }}>
              <defs>
                <linearGradient id="presentGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2563eb" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="absentGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ef4444" stopOpacity={0.1} />
                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
              <XAxis dataKey="day" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ background: 'hsl(var(--popover))', border: '1px solid hsl(var(--border))', borderRadius: 10, fontSize: 12 }}
                labelStyle={{ color: 'hsl(var(--foreground))', fontWeight: 600 }}
              />
              <Area type="monotone" dataKey="present" stroke="#2563eb" strokeWidth={2} fill="url(#presentGrad)" name="Present" />
              <Area type="monotone" dataKey="absent" stroke="#ef4444" strokeWidth={2} fill="url(#absentGrad)" name="Absent" />
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12, paddingTop: 16 }} />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Course distribution */}
        <motion.div
          custom={5}
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          className="premium-card p-6"
        >
          <h3 className="font-semibold text-foreground mb-1">Course Distribution</h3>
          <p className="text-xs text-muted-foreground mb-6">Students per course</p>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie data={courseDistributionData} cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={3} dataKey="value">
                {courseDistributionData.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{ background: 'hsl(var(--popover))', border: '1px solid hsl(var(--border))', borderRadius: 10, fontSize: 12 }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-2 mt-4">
            {courseDistributionData.map(entry => (
              <div key={entry.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: entry.color }} />
                  <span className="text-muted-foreground">{entry.name}</span>
                </div>
                <span className="font-semibold text-foreground">{entry.value}%</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Bottom grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Today's classes */}
        <motion.div
          custom={6}
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          className="xl:col-span-2 premium-card overflow-hidden"
        >
          <div className="flex items-center justify-between px-6 py-4 border-b border-border">
            <div>
              <h3 className="font-semibold text-foreground">Today&apos;s Classes</h3>
              <p className="text-xs text-muted-foreground">Monday, June 30, 2026</p>
            </div>
            <Link href="/attendance">
              <button className="text-xs text-blue-600 hover:text-blue-500 flex items-center gap-1 font-medium">
                View all <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </Link>
          </div>
          <div className="divide-y divide-border">
            {todayClasses.map(cls => (
              <div key={cls.time} className="flex items-center gap-4 px-6 py-3.5 hover:bg-muted/30 transition-colors">
                <div className="w-12 text-center shrink-0">
                  <p className="text-xs font-bold text-foreground">{cls.time}</p>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{cls.course}</p>
                  <p className="text-xs text-muted-foreground truncate">{cls.trainer} &middot; {cls.room}</p>
                </div>
                <div className="text-right shrink-0">
                  {cls.status === 'ongoing' ? (
                    <>
                      <p className="text-xs font-semibold text-foreground">{cls.present}/{cls.enrolled}</p>
                      <span className="inline-flex items-center gap-1 text-[10px] font-medium text-emerald-600 bg-emerald-50 dark:bg-emerald-950 px-2 py-0.5 rounded-full">
                        <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                        Ongoing
                      </span>
                    </>
                  ) : (
                    <>
                      <p className="text-xs text-muted-foreground">{cls.enrolled} students</p>
                      <span className="inline-flex text-[10px] font-medium text-blue-600 bg-blue-50 dark:bg-blue-950 px-2 py-0.5 rounded-full">Upcoming</span>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Activity feed */}
        <motion.div
          custom={7}
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          className="premium-card overflow-hidden"
        >
          <div className="px-5 py-4 border-b border-border flex items-center justify-between">
            <h3 className="font-semibold text-foreground">Activity Feed</h3>
            <Zap className="h-4 w-4 text-amber-500" />
          </div>
          <div className="divide-y divide-border">
            {activityFeed.map(item => (
              <div key={item.id} className="flex gap-3 px-5 py-3 hover:bg-muted/30 transition-colors">
                <item.icon className={cn('h-4 w-4 mt-0.5 shrink-0', item.color)} />
                <div className="min-w-0">
                  <p className="text-xs text-foreground leading-snug">{item.text}</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5 flex items-center gap-1">
                    <Clock className="h-2.5 w-2.5" />{item.time}
                  </p>
                </div>
              </div>
            ))}
          </div>
          <div className="px-5 py-3 border-t border-border">
            <button className="text-xs text-blue-600 hover:text-blue-500 font-medium flex items-center gap-1">
              View all activity <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </motion.div>
      </div>

      {/* Monthly enrollment + recent registrations */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <motion.div
          custom={8}
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          className="xl:col-span-2 premium-card p-6"
        >
          <h3 className="font-semibold text-foreground mb-1">Monthly Enrollments</h3>
          <p className="text-xs text-muted-foreground mb-6">Enrollments vs completions this year</p>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={monthlyEnrollmentData} margin={{ top: 0, right: 0, bottom: 0, left: -20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ background: 'hsl(var(--popover))', border: '1px solid hsl(var(--border))', borderRadius: 10, fontSize: 12 }}
              />
              <Bar dataKey="enrollments" fill="#2563eb" radius={[4, 4, 0, 0]} name="Enrollments" />
              <Bar dataKey="completions" fill="#16a34a" radius={[4, 4, 0, 0]} name="Completions" />
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12, paddingTop: 16 }} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Quick actions + pending */}
        <motion.div
          custom={9}
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          className="space-y-4"
        >
          <div className="premium-card p-5">
            <h3 className="font-semibold text-foreground mb-4">Quick Actions</h3>
            <div className="space-y-2">
              {[
                { label: 'Mark Attendance', href: '/attendance', icon: CalendarCheck, color: 'bg-blue-50 text-blue-600 dark:bg-blue-950' },
                { label: 'Add Student', href: '/students', icon: Users, color: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950' },
                { label: 'View Requests', href: '/attendance/requests', icon: AlertCircle, color: 'bg-amber-50 text-amber-600 dark:bg-amber-950' },
                { label: 'Registrations', href: '/registrations', icon: BookOpen, color: 'bg-violet-50 text-violet-600 dark:bg-violet-950' },
              ].map(action => (
                <Link key={action.href} href={action.href}>
                  <div className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-muted transition-colors cursor-pointer group">
                    <div className={cn('p-1.5 rounded-lg', action.color)}>
                      <action.icon className="h-3.5 w-3.5" />
                    </div>
                    <span className="text-sm font-medium text-foreground">{action.label}</span>
                    <ChevronRight className="h-3.5 w-3.5 text-muted-foreground ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                </Link>
              ))}
            </div>
          </div>

          <div className="premium-card p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-foreground">Pending Requests</h3>
              <span className="text-xs bg-amber-50 text-amber-600 dark:bg-amber-950 px-2 py-0.5 rounded-full font-semibold">
                {mockAttendanceRequests.filter(r => r.status === 'pending').length}
              </span>
            </div>
            <div className="space-y-2">
              {mockAttendanceRequests.filter(r => r.status === 'pending').slice(0, 2).map(req => (
                <div key={req.id} className="p-2.5 rounded-lg bg-muted/50 text-xs">
                  <p className="font-medium text-foreground">{req.student_name}</p>
                  <p className="text-muted-foreground mt-0.5">{req.reason}</p>
                  <p className="text-muted-foreground/60 mt-1">{req.date}</p>
                </div>
              ))}
            </div>
            <Link href="/attendance/requests">
              <button className="mt-3 w-full text-xs text-blue-600 hover:text-blue-500 font-medium flex items-center justify-center gap-1">
                View all requests <ChevronRight className="h-3 w-3" />
              </button>
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
