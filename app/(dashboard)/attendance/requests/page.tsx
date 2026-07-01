'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  CheckCircle, XCircle, Clock, Eye, Filter,
  ChevronDown, Search, MessageSquare
} from 'lucide-react';
import { mockAttendanceRequests } from '@/lib/mock-data';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

const statusConfig = {
  pending: { label: 'Pending', class: 'bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300', icon: Clock },
  approved: { label: 'Approved', class: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300', icon: CheckCircle },
  rejected: { label: 'Rejected', class: 'bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300', icon: XCircle },
};

export default function AttendanceRequestsPage() {
  const [requests, setRequests] = useState(mockAttendanceRequests);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');

  const filtered = requests.filter(r => {
    const matchStatus = filter === 'all' || r.status === filter;
    const q = search.toLowerCase();
    const matchSearch = !search || (r.student_name || '').toLowerCase().includes(q) || (r.roll_number || '').includes(q);
    return matchStatus && matchSearch;
  });

  const approve = (id: string) => {
    setRequests(prev => prev.map(r => r.id === id ? { ...r, status: 'approved' as const } : r));
    toast.success('Request approved');
  };

  const reject = (id: string) => {
    setRequests(prev => prev.map(r => r.id === id ? { ...r, status: 'rejected' as const } : r));
    toast.error('Request rejected');
  };

  const counts = {
    all: requests.length,
    pending: requests.filter(r => r.status === 'pending').length,
    approved: requests.filter(r => r.status === 'approved').length,
    rejected: requests.filter(r => r.status === 'rejected').length,
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground tracking-tight">Attendance Requests</h1>
        <p className="text-muted-foreground text-sm mt-0.5">Review and manage student absence/leave requests</p>
      </div>

      {/* Filter tabs */}
      <div className="flex items-center gap-1 p-1 bg-muted rounded-xl w-fit">
        {Object.entries(counts).map(([key, count]) => (
          <button
            key={key}
            onClick={() => setFilter(key)}
            className={cn(
              'px-3 py-1.5 rounded-lg text-sm font-medium transition-all capitalize flex items-center gap-1.5',
              filter === key ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
            )}
          >
            {key}
            <span className={cn(
              'text-[10px] font-bold px-1.5 py-0.5 rounded-full',
              filter === key ? 'bg-blue-600 text-white' : 'bg-muted-foreground/20 text-muted-foreground'
            )}>
              {count}
            </span>
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search by student name or roll..."
          className="input-field pl-9 h-9"
        />
      </div>

      {/* Request cards */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="premium-card p-12 text-center text-muted-foreground">
            <Clock className="h-10 w-10 mx-auto mb-3 opacity-30" />
            <p className="font-medium">No requests found</p>
          </div>
        ) : (
          filtered.map((req, i) => {
            const config = statusConfig[req.status as keyof typeof statusConfig];
            const Icon = config.icon;
            return (
              <motion.div
                key={req.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                className="premium-card p-5"
              >
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center text-blue-600 dark:text-blue-300 font-bold text-sm shrink-0">
                    {(req.student_name || 'U').charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold text-foreground">{req.student_name}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          Roll: {req.roll_number} &middot; {req.courses?.name} &middot; {req.date}
                        </p>
                      </div>
                      <span className={cn('badge-status capitalize shrink-0', config.class)}>
                        <Icon className="h-3 w-3" />
                        {config.label}
                      </span>
                    </div>
                    {req.reason && (
                      <div className="mt-3 p-3 bg-muted/50 rounded-lg flex items-start gap-2">
                        <MessageSquare className="h-3.5 w-3.5 text-muted-foreground shrink-0 mt-0.5" />
                        <p className="text-sm text-muted-foreground leading-relaxed">{req.reason}</p>
                      </div>
                    )}
                    {req.status === 'pending' && (
                      <div className="flex items-center gap-2 mt-4">
                        <button
                          onClick={() => approve(req.id)}
                          className="flex items-center gap-1.5 h-8 px-3 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium rounded-lg transition-colors"
                        >
                          <CheckCircle className="h-3.5 w-3.5" />Approve
                        </button>
                        <button
                          onClick={() => reject(req.id)}
                          className="flex items-center gap-1.5 h-8 px-3 bg-red-600 hover:bg-red-500 text-white text-xs font-medium rounded-lg transition-colors"
                        >
                          <XCircle className="h-3.5 w-3.5" />Reject
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })
        )}
      </div>
    </div>
  );
}
