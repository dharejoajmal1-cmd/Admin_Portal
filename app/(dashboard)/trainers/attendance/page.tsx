'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle, XCircle, Clock, Save } from 'lucide-react';
import { mockTrainers, mockCourses } from '@/lib/mock-data';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

type Status = 'present' | 'absent' | 'leave';

export default function TrainerAttendancePage() {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [attendance, setAttendance] = useState<Record<string, Status>>({});

  const handleSave = async () => {
    toast.success('Trainer attendance saved!');
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Trainer Attendance</h1>
          <p className="text-muted-foreground text-sm mt-0.5">Mark attendance for trainers</p>
        </div>
        <button
          onClick={handleSave}
          className="flex items-center gap-2 h-9 px-4 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium rounded-lg transition-colors"
        >
          <Save className="h-4 w-4" />Save
        </button>
      </div>

      <div className="premium-card p-5">
        <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Date</label>
        <input type="date" value={date} onChange={e => setDate(e.target.value)} className="input-field h-9 max-w-xs" />
      </div>

      <div className="space-y-3">
        {mockTrainers.map((trainer, i) => {
          const current = attendance[trainer.id];
          return (
            <motion.div
              key={trainer.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="premium-card p-4 flex items-center gap-4"
            >
              <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white font-bold shrink-0">
                {trainer.name.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-foreground">{trainer.name}</p>
                <p className="text-xs text-muted-foreground">{trainer.specialization} &middot; {trainer.campus}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {(['present', 'absent', 'leave'] as Status[]).map(s => (
                  <button
                    key={s}
                    onClick={() => setAttendance(prev => ({ ...prev, [trainer.id]: s }))}
                    className={cn(
                      'h-8 px-3 flex items-center gap-1.5 text-xs font-medium rounded-lg border transition-all capitalize',
                      current === s ? (
                        s === 'present' ? 'bg-emerald-50 border-emerald-500 text-emerald-700' :
                        s === 'absent' ? 'bg-red-50 border-red-500 text-red-700' :
                        'bg-amber-50 border-amber-500 text-amber-700'
                      ) : 'border-border text-muted-foreground hover:bg-muted'
                    )}
                  >
                    {s === 'present' ? <CheckCircle className="h-3 w-3" /> : s === 'absent' ? <XCircle className="h-3 w-3" /> : <Clock className="h-3 w-3" />}
                    {s}
                  </button>
                ))}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
