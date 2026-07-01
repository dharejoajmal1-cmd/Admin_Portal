'use client';

import { motion } from 'framer-motion';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft, Mail, Phone, MapPin, Calendar,
  GraduationCap, CheckCircle, Clock, XCircle,
  Edit3, User, BookOpen, Award
} from 'lucide-react';
import { mockStudents } from '@/lib/mock-data';
import { cn } from '@/lib/utils';

const statusColors: Record<string, string> = {
  enrolled: 'bg-blue-50 text-blue-700',
  completed: 'bg-emerald-50 text-emerald-700',
  passed: 'bg-green-50 text-green-700',
  failed: 'bg-red-50 text-red-700',
  pending: 'bg-amber-50 text-amber-700',
};

const attendanceHistory = [
  { date: '2026-06-30', status: 'present' },
  { date: '2026-06-29', status: 'present' },
  { date: '2026-06-28', status: 'absent' },
  { date: '2026-06-27', status: 'present' },
  { date: '2026-06-26', status: 'late' },
  { date: '2026-06-25', status: 'present' },
  { date: '2026-06-24', status: 'present' },
];

export default function StudentDetailPage() {
  const { id } = useParams();
  const student = mockStudents.find(s => s.id === id) ?? mockStudents[0];

  const attendanceRate = 87;
  const totalClasses = 48;
  const presentDays = 42;
  const absentDays = 6;

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Back + header */}
      <div className="flex items-center gap-4">
        <Link href="/students">
          <button className="h-8 w-8 flex items-center justify-center rounded-lg border border-border text-muted-foreground hover:text-foreground hover:bg-muted transition-colors">
            <ArrowLeft className="h-4 w-4" />
          </button>
        </Link>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-foreground tracking-tight">{student.name}</h1>
          <p className="text-muted-foreground text-sm">Roll No: {student.roll_number}</p>
        </div>
        <button className="flex items-center gap-2 h-9 px-4 border border-border text-muted-foreground hover:text-foreground hover:bg-muted text-sm rounded-lg transition-colors">
          <Edit3 className="h-3.5 w-3.5" />Edit
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile card */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="premium-card overflow-hidden"
        >
          {/* Cover */}
          <div className="h-24 bg-gradient-to-br from-blue-600 to-blue-400" />
          <div className="px-5 pb-5">
            <div className="-mt-10 mb-4">
              <div className="w-20 h-20 rounded-2xl bg-blue-100 dark:bg-blue-900 border-4 border-background flex items-center justify-center text-2xl font-bold text-blue-600 dark:text-blue-300 shadow-md">
                {student.name.charAt(0)}
              </div>
            </div>
            <h2 className="font-bold text-foreground text-lg leading-tight">{student.name}</h2>
            <p className="text-muted-foreground text-sm">{student.father_name && `S/O ${student.father_name}`}</p>
            <span className={cn('badge-status capitalize mt-3 inline-flex', statusColors[student.status])}>
              {student.status}
            </span>

            <div className="mt-5 space-y-3">
              {student.email && (
                <div className="flex items-center gap-2.5 text-sm text-muted-foreground">
                  <Mail className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{student.email}</span>
                </div>
              )}
              {student.phone && (
                <div className="flex items-center gap-2.5 text-sm text-muted-foreground">
                  <Phone className="h-3.5 w-3.5 shrink-0" />
                  <span>{student.phone}</span>
                </div>
              )}
              {student.city && (
                <div className="flex items-center gap-2.5 text-sm text-muted-foreground">
                  <MapPin className="h-3.5 w-3.5 shrink-0" />
                  <span>{student.city}, {student.country}</span>
                </div>
              )}
              {student.enrollment_date && (
                <div className="flex items-center gap-2.5 text-sm text-muted-foreground">
                  <Calendar className="h-3.5 w-3.5 shrink-0" />
                  <span>Enrolled {student.enrollment_date}</span>
                </div>
              )}
            </div>
          </div>
        </motion.div>

        {/* Main info */}
        <div className="lg:col-span-2 space-y-6">
          {/* Stats */}
          <div className="grid grid-cols-3 gap-4">
            {[
              { label: 'Attendance Rate', value: `${attendanceRate}%`, icon: Award, color: attendanceRate >= 75 ? 'text-emerald-600 bg-emerald-50' : 'text-red-600 bg-red-50' },
              { label: 'Present Days', value: presentDays, icon: CheckCircle, color: 'text-blue-600 bg-blue-50' },
              { label: 'Absent Days', value: absentDays, icon: XCircle, color: 'text-red-600 bg-red-50' },
            ].map(stat => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="premium-card p-4 text-center"
              >
                <div className={cn('inline-flex p-2 rounded-lg mb-2', stat.color)}>
                  <stat.icon className="h-4 w-4" />
                </div>
                <p className="text-xl font-bold text-foreground">{stat.value}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{stat.label}</p>
              </motion.div>
            ))}
          </div>

          {/* Details */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="premium-card p-5"
          >
            <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
              <User className="h-4 w-4 text-muted-foreground" />Personal Information
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { label: 'CNIC', value: student.cnic },
                { label: 'Gender', value: student.gender ? student.gender.charAt(0).toUpperCase() + student.gender.slice(1) : null },
                { label: 'Date of Birth', value: student.dob },
                { label: 'Batch', value: student.batch },
                { label: 'Campus', value: student.campus },
                { label: 'Address', value: student.address },
              ].map(field => (
                <div key={field.label}>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">{field.label}</p>
                  <p className="text-sm font-medium text-foreground mt-0.5">{field.value || '—'}</p>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Course info */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="premium-card p-5"
          >
            <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-muted-foreground" />Course Enrollment
            </h3>
            {student.courses ? (
              <div className="flex items-center gap-4 p-3 bg-muted/50 rounded-lg">
                <div className="p-2 bg-blue-50 dark:bg-blue-950 rounded-lg">
                  <GraduationCap className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <p className="font-medium text-foreground">{student.courses.name}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {student.courses.category} &middot; {student.courses.duration_months} months
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-muted-foreground text-sm">No course assigned</p>
            )}
          </motion.div>

          {/* Recent attendance */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="premium-card p-5"
          >
            <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
              <Clock className="h-4 w-4 text-muted-foreground" />Recent Attendance
            </h3>
            <div className="space-y-2">
              {attendanceHistory.map(record => (
                <div key={record.date} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                  <p className="text-sm text-foreground">{record.date}</p>
                  <span className={cn(
                    'badge-status capitalize',
                    record.status === 'present' ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300' :
                    record.status === 'absent' ? 'bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300' :
                    'bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
                  )}>
                    {record.status === 'present' ? <CheckCircle className="h-3 w-3" /> : record.status === 'absent' ? <XCircle className="h-3 w-3" /> : <Clock className="h-3 w-3" />}
                    {record.status}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
