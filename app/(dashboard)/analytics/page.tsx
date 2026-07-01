'use client';

import { motion } from 'framer-motion';
import {
  TrendingUp, Users, CalendarCheck, GraduationCap,
  ArrowUpRight, BarChart3
} from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { weeklyAttendanceData, monthlyEnrollmentData, courseDistributionData } from '@/lib/mock-data';

const retentionData = [
  { month: 'Jan', rate: 92 },
  { month: 'Feb', rate: 89 },
  { month: 'Mar', rate: 91 },
  { month: 'Apr', rate: 94 },
  { month: 'May', rate: 93 },
  { month: 'Jun', rate: 95 },
];

const campusData = [
  { campus: 'SITE', students: 450, attendance: 94 },
  { campus: 'Johar', students: 380, attendance: 91 },
  { campus: 'Blue Area', students: 290, attendance: 88 },
  { campus: 'Sukkur', students: 180, attendance: 86 },
];

const fadeUp = {
  hidden: { opacity: 0, y: 12 },
  visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.08 } }),
};

export default function AnalyticsPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-foreground tracking-tight">Analytics</h1>
        <p className="text-muted-foreground text-sm mt-0.5">Comprehensive insights into portal performance</p>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          { label: 'Total Students', value: '2,847', change: '+12.5%', icon: Users, color: 'text-blue-600 bg-blue-50 dark:bg-blue-950' },
          { label: 'Avg Attendance', value: '91.4%', change: '+2.1%', icon: CalendarCheck, color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950' },
          { label: 'Completion Rate', value: '78.3%', change: '+5.6%', icon: GraduationCap, color: 'text-violet-600 bg-violet-50 dark:bg-violet-950' },
          { label: 'Active Courses', value: '24', change: '+2', icon: BarChart3, color: 'text-amber-600 bg-amber-50 dark:bg-amber-950' },
        ].map((kpi, i) => (
          <motion.div
            key={kpi.label}
            custom={i}
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            className="premium-card p-5"
          >
            <div className="flex items-center justify-between mb-3">
              <div className={`p-2 rounded-lg ${kpi.color}`}>
                <kpi.icon className="h-4 w-4" />
              </div>
              <span className="flex items-center gap-1 text-xs font-semibold text-emerald-600">
                <ArrowUpRight className="h-3 w-3" />{kpi.change}
              </span>
            </div>
            <p className="text-2xl font-bold text-foreground">{kpi.value}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{kpi.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Charts grid */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Monthly enrollment trend */}
        <motion.div custom={4} variants={fadeUp} initial="hidden" animate="visible" className="premium-card p-6">
          <h3 className="font-semibold text-foreground mb-1">Enrollment Trend</h3>
          <p className="text-xs text-muted-foreground mb-6">Monthly enrollments and completions</p>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={monthlyEnrollmentData}>
              <defs>
                <linearGradient id="enrGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2563eb" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="compGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#16a34a" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#16a34a" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: 'hsl(var(--popover))', border: '1px solid hsl(var(--border))', borderRadius: 10, fontSize: 12 }} />
              <Area type="monotone" dataKey="enrollments" stroke="#2563eb" strokeWidth={2} fill="url(#enrGrad)" name="Enrollments" />
              <Area type="monotone" dataKey="completions" stroke="#16a34a" strokeWidth={2} fill="url(#compGrad)" name="Completions" />
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12, paddingTop: 12 }} />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Retention rate */}
        <motion.div custom={5} variants={fadeUp} initial="hidden" animate="visible" className="premium-card p-6">
          <h3 className="font-semibold text-foreground mb-1">Student Retention</h3>
          <p className="text-xs text-muted-foreground mb-6">Monthly retention rate (%)</p>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={retentionData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} />
              <YAxis domain={[80, 100]} tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: 'hsl(var(--popover))', border: '1px solid hsl(var(--border))', borderRadius: 10, fontSize: 12 }} />
              <Line type="monotone" dataKey="rate" stroke="#7c3aed" strokeWidth={2.5} dot={{ fill: '#7c3aed', r: 4 }} name="Retention %" />
            </LineChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Campus comparison */}
        <motion.div custom={6} variants={fadeUp} initial="hidden" animate="visible" className="premium-card p-6">
          <h3 className="font-semibold text-foreground mb-1">Campus Performance</h3>
          <p className="text-xs text-muted-foreground mb-6">Students and attendance by campus</p>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={campusData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} />
              <YAxis dataKey="campus" type="category" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} width={60} />
              <Tooltip contentStyle={{ background: 'hsl(var(--popover))', border: '1px solid hsl(var(--border))', borderRadius: 10, fontSize: 12 }} />
              <Bar dataKey="students" fill="#2563eb" radius={[0, 4, 4, 0]} name="Students" />
              <Bar dataKey="attendance" fill="#16a34a" radius={[0, 4, 4, 0]} name="Attendance %" />
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12, paddingTop: 12 }} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Course dist + weekly attendance */}
        <motion.div custom={7} variants={fadeUp} initial="hidden" animate="visible" className="premium-card p-6">
          <h3 className="font-semibold text-foreground mb-1">Weekly Attendance Pattern</h3>
          <p className="text-xs text-muted-foreground mb-6">Day-by-day breakdown</p>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={weeklyAttendanceData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
              <XAxis dataKey="day" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: 'hsl(var(--popover))', border: '1px solid hsl(var(--border))', borderRadius: 10, fontSize: 12 }} />
              <Bar dataKey="present" fill="#2563eb" radius={[4, 4, 0, 0]} stackId="a" name="Present" />
              <Bar dataKey="absent" fill="#ef4444" radius={[4, 4, 0, 0]} stackId="a" name="Absent" />
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12, paddingTop: 12 }} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      </div>
    </div>
  );
}
