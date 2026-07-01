'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  CalendarCheck, Search, CheckCircle, XCircle, Clock,
  Save, ChevronLeft, ChevronRight, Users, Filter
} from 'lucide-react';
import { mockStudents, mockCourses } from '@/lib/mock-data';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

type AttendanceStatus = 'present' | 'absent' | 'late' | 'leave';

const statusConfig: Record<AttendanceStatus, { label: string; icon: typeof CheckCircle; class: string; activeClass: string }> = {
  present: { label: 'Present', icon: CheckCircle, class: 'border-border text-muted-foreground hover:border-emerald-400 hover:text-emerald-600', activeClass: 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300' },
  absent: { label: 'Absent', icon: XCircle, class: 'border-border text-muted-foreground hover:border-red-400 hover:text-red-600', activeClass: 'border-red-500 bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300' },
  late: { label: 'Late', icon: Clock, class: 'border-border text-muted-foreground hover:border-amber-400 hover:text-amber-600', activeClass: 'border-amber-500 bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300' },
  leave: { label: 'Leave', icon: CalendarCheck, class: 'border-border text-muted-foreground hover:border-blue-400 hover:text-blue-600', activeClass: 'border-blue-500 bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300' },
};

export default function AttendancePage() {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [courseId, setCourseId] = useState('');
  const [search, setSearch] = useState('');
  const [attendance, setAttendance] = useState<Record<string, AttendanceStatus>>({});
  const [saving, setSaving] = useState(false);

  const filteredStudents = mockStudents.filter(s => {
    const q = search.toLowerCase();
    const matchSearch = !search || s.name.toLowerCase().includes(q) || s.roll_number.includes(q);
    const matchCourse = !courseId || s.course_id === courseId;
    return matchSearch && matchCourse;
  });

  const present = Object.values(attendance).filter(v => v === 'present').length;
  const absent = Object.values(attendance).filter(v => v === 'absent').length;
  const late = Object.values(attendance).filter(v => v === 'late').length;
  const unmarked = filteredStudents.filter(s => !attendance[s.id]).length;

  const markAll = (status: AttendanceStatus) => {
    const updates: Record<string, AttendanceStatus> = {};
    filteredStudents.forEach(s => { updates[s.id] = status; });
    setAttendance(prev => ({ ...prev, ...updates }));
  };

  const handleSave = async () => {
    setSaving(true);
    await new Promise(r => setTimeout(r, 800));
    setSaving(false);
    toast.success(`Attendance saved for ${date}`, { description: `${present} present, ${absent} absent, ${late} late` });
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground tracking-tight">Mark Attendance</h1>
          <p className="text-muted-foreground text-sm mt-0.5">Track student attendance for each session</p>
        </div>
        <button
          onClick={handleSave}
          disabled={saving || Object.keys(attendance).length === 0}
          className="flex items-center gap-2 h-9 px-4 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-sm font-medium rounded-lg transition-colors"
        >
          <Save className="h-4 w-4" />
          {saving ? 'Saving...' : 'Save Attendance'}
        </button>
      </div>

      {/* Controls */}
      <div className="premium-card p-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Date</label>
            <input
              type="date"
              value={date}
              onChange={e => setDate(e.target.value)}
              className="input-field h-9"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Course / Batch</label>
            <select value={courseId} onChange={e => setCourseId(e.target.value)} className="input-field h-9 text-sm">
              <option value="">All courses</option>
              {mockCourses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
        </div>
      </div>

      {/* Stats bar */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: 'Total', value: filteredStudents.length, color: 'text-foreground bg-muted' },
          { label: 'Present', value: present, color: 'text-emerald-700 bg-emerald-50 dark:bg-emerald-950 dark:text-emerald-300' },
          { label: 'Absent', value: absent, color: 'text-red-700 bg-red-50 dark:bg-red-950 dark:text-red-300' },
          { label: 'Unmarked', value: unmarked, color: 'text-amber-700 bg-amber-50 dark:bg-amber-950 dark:text-amber-300' },
        ].map(s => (
          <div key={s.label} className={cn('premium-card p-3 text-center', s.color)}>
            <p className="text-xl font-bold">{s.value}</p>
            <p className="text-xs font-medium mt-0.5 opacity-80">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Search + mark all */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search students..."
            className="input-field pl-9 h-9"
          />
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">Mark all:</span>
          {(Object.keys(statusConfig) as AttendanceStatus[]).map(s => (
            <button
              key={s}
              onClick={() => markAll(s)}
              className={cn('h-8 px-2.5 text-xs font-medium rounded-lg border transition-colors', statusConfig[s].class)}
            >
              {statusConfig[s].label}
            </button>
          ))}
        </div>
      </div>

      {/* Student list */}
      <div className="space-y-2">
        {filteredStudents.map((student, i) => {
          const current = attendance[student.id];
          return (
            <motion.div
              key={student.id}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.02 }}
              className="premium-card p-4 flex items-center gap-4"
            >
              <div className="w-9 h-9 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center text-blue-600 dark:text-blue-300 text-sm font-bold shrink-0">
                {student.name.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-foreground text-sm">{student.name}</p>
                <p className="text-xs text-muted-foreground">{student.roll_number} &middot; {student.courses?.name || 'No course'}</p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                {(Object.keys(statusConfig) as AttendanceStatus[]).map(s => {
                  const config = statusConfig[s];
                  const Icon = config.icon;
                  const isActive = current === s;
                  return (
                    <button
                      key={s}
                      onClick={() => setAttendance(prev => ({ ...prev, [student.id]: s }))}
                      className={cn(
                        'h-8 px-2.5 flex items-center gap-1.5 text-xs font-medium rounded-lg border transition-all',
                        isActive ? config.activeClass : config.class
                      )}
                    >
                      <Icon className="h-3 w-3" />
                      <span className="hidden sm:inline">{config.label}</span>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
