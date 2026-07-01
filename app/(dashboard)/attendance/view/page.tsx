'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { CalendarDays, CheckCircle, XCircle, Clock, Download } from 'lucide-react';
import { mockStudents, mockCourses } from '@/lib/mock-data';
import { cn } from '@/lib/utils';

const mockViewData = mockStudents.map(s => ({
  ...s,
  present: Math.floor(Math.random() * 10) + 38,
  absent: Math.floor(Math.random() * 5) + 1,
  late: Math.floor(Math.random() * 3),
  total: 48,
}));

export default function ViewAttendancePage() {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [courseId, setCourseId] = useState('');

  const filtered = mockViewData.filter(s => !courseId || s.course_id === courseId);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">View Attendance</h1>
          <p className="text-muted-foreground text-sm mt-0.5">View and export attendance records</p>
        </div>
        <button className="flex items-center gap-2 h-9 px-4 border border-border text-muted-foreground hover:text-foreground hover:bg-muted text-sm rounded-lg transition-colors">
          <Download className="h-3.5 w-3.5" />Export
        </button>
      </div>

      <div className="premium-card p-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Date</label>
            <input type="date" value={date} onChange={e => setDate(e.target.value)} className="input-field h-9" />
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Course</label>
            <select value={courseId} onChange={e => setCourseId(e.target.value)} className="input-field h-9 text-sm">
              <option value="">All courses</option>
              {mockCourses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="premium-card overflow-hidden"
      >
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left text-xs font-semibold text-muted-foreground px-5 py-3.5 uppercase tracking-wide">Student</th>
                <th className="text-left text-xs font-semibold text-muted-foreground px-4 py-3.5 uppercase tracking-wide">Roll</th>
                <th className="text-center text-xs font-semibold text-muted-foreground px-4 py-3.5 uppercase tracking-wide text-emerald-600">Present</th>
                <th className="text-center text-xs font-semibold text-muted-foreground px-4 py-3.5 uppercase tracking-wide text-red-500">Absent</th>
                <th className="text-center text-xs font-semibold text-muted-foreground px-4 py-3.5 uppercase tracking-wide text-amber-500">Late</th>
                <th className="text-center text-xs font-semibold text-muted-foreground px-4 py-3.5 uppercase tracking-wide">Rate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((s, i) => {
                const rate = Math.round((s.present / s.total) * 100);
                return (
                  <tr key={s.id} className="table-row-hover">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center text-blue-600 dark:text-blue-300 text-xs font-bold shrink-0">
                          {s.name.charAt(0)}
                        </div>
                        <p className="text-sm font-medium text-foreground">{s.name}</p>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm font-mono text-foreground">{s.roll_number}</td>
                    <td className="px-4 py-3 text-center">
                      <span className="text-sm font-semibold text-emerald-600">{s.present}</span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className="text-sm font-semibold text-red-500">{s.absent}</span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className="text-sm font-semibold text-amber-500">{s.late}</span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <div className="w-16 h-1.5 bg-muted rounded-full overflow-hidden">
                          <div
                            className={cn('h-full rounded-full', rate >= 75 ? 'bg-emerald-500' : rate >= 50 ? 'bg-amber-500' : 'bg-red-500')}
                            style={{ width: `${rate}%` }}
                          />
                        </div>
                        <span className={cn('text-xs font-bold', rate >= 75 ? 'text-emerald-600' : rate >= 50 ? 'text-amber-600' : 'text-red-600')}>
                          {rate}%
                        </span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
}
