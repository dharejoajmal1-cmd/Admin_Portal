'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  RefreshCw, CheckCircle, XCircle, AlertCircle, Clock,
  Info, Save, Loader2, History, X
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

type UpdateType = 'results' | 'attendance' | 'registration';
type StatusOption = 'pending' | 'approved' | 'rejected' | 'passed' | 'failed' | 'enrolled' | 'completed';

const STATUS_OPTIONS: { value: StatusOption; label: string; color: string }[] = [
  { value: 'pending', label: 'Pending', color: 'text-amber-600' },
  { value: 'approved', label: 'Approved', color: 'text-blue-600' },
  { value: 'rejected', label: 'Rejected', color: 'text-red-600' },
  { value: 'passed', label: 'Passed', color: 'text-emerald-600' },
  { value: 'failed', label: 'Failed', color: 'text-red-500' },
  { value: 'enrolled', label: 'Enrolled', color: 'text-blue-500' },
  { value: 'completed', label: 'Completed', color: 'text-slate-600' },
];

interface HistoryEntry {
  id: string;
  type: string;
  rollNumbers: string[];
  status: string;
  message: string;
  timestamp: string;
  successCount: number;
  failCount: number;
}

export default function UpdationPage() {
  const [updateType, setUpdateType] = useState<UpdateType>('results');
  const [rollInput, setRollInput] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<StatusOption | ''>('');
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [preview, setPreview] = useState<{ roll: string; found: boolean; name?: string }[]>([]);
  const [showPreview, setShowPreview] = useState(false);

  const parseRollNumbers = (input: string) =>
    input.split(/[\n,;]+/).map(r => r.trim()).filter(Boolean);

  const handlePreview = async () => {
    const rolls = parseRollNumbers(rollInput);
    if (!rolls.length) { toast.error('Enter at least one roll number'); return; }

    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('students')
        .select('roll_number, name')
        .in('roll_number', rolls);

      const foundRolls = new Set((data || []).map(s => s.roll_number));
      const result = rolls.map(roll => ({
        roll,
        found: foundRolls.has(roll),
        name: (data || []).find(s => s.roll_number === roll)?.name,
      }));
      setPreview(result);
      setShowPreview(true);
    } catch {
      toast.error('Failed to validate roll numbers');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async () => {
    const rolls = parseRollNumbers(rollInput);
    if (!rolls.length) { toast.error('Enter roll numbers'); return; }
    if (!status) { toast.error('Select a status'); return; }

    setLoading(true);
    let successCount = 0;
    let failCount = 0;

    try {
      if (updateType === 'results') {
        const { data: students } = await supabase
          .from('students')
          .select('id, roll_number')
          .in('roll_number', rolls);

        const foundRolls = new Set((students || []).map(s => s.roll_number));
        failCount = rolls.filter(r => !foundRolls.has(r)).length;
        successCount = (students || []).length;

        if (successCount > 0) {
          const { error } = await supabase
            .from('students')
            .update({ status })
            .in('roll_number', rolls);
          if (error) throw error;
        }
      } else if (updateType === 'registration') {
        const { data: regs } = await supabase
          .from('registrations')
          .select('id')
          .in('id', rolls);
        successCount = (regs || []).length;
        failCount = rolls.length - successCount;

        if (successCount > 0) {
          const { error } = await supabase
            .from('registrations')
            .update({ status })
            .in('id', rolls);
          if (error) throw error;
        }
      }

      const entry: HistoryEntry = {
        id: Date.now().toString(),
        type: updateType,
        rollNumbers: rolls,
        status,
        message,
        timestamp: new Date().toLocaleString(),
        successCount,
        failCount,
      };
      setHistory(prev => [entry, ...prev].slice(0, 20));

      toast.success(`Update complete: ${successCount} updated, ${failCount} not found`);
      if (successCount > 0) {
        setRollInput('');
        setMessage('');
        setStatus('');
        setPreview([]);
        setShowPreview(false);
      }
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Update failed');
    } finally {
      setLoading(false);
    }
  };

  const validCount = preview.filter(p => p.found).length;
  const invalidCount = preview.filter(p => !p.found).length;

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground tracking-tight">Updation</h1>
        <p className="text-muted-foreground text-sm mt-0.5">Bulk update student results and registration statuses</p>
      </div>

      {/* Update type selector */}
      <div className="premium-card p-5 space-y-5">
        <div>
          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2 block">Update Type</label>
          <div className="flex items-center gap-2">
            {([['results', 'Student Results'], ['registration', 'Registration Status'], ['attendance', 'Attendance Status']] as const).map(([v, l]) => (
              <button
                key={v}
                onClick={() => setUpdateType(v)}
                className={cn(
                  'px-3 py-1.5 rounded-lg text-sm font-medium border transition-all',
                  updateType === v
                    ? 'bg-[#67B437] text-white border-[#67B437]'
                    : 'border-border text-muted-foreground hover:text-foreground hover:bg-muted'
                )}
              >
                {l}
              </button>
            ))}
          </div>
        </div>

        {/* Info note */}
        <div className="flex items-start gap-2.5 p-3 bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900 rounded-lg">
          <Info className="h-4 w-4 text-blue-500 shrink-0 mt-0.5" />
          <div className="text-xs text-blue-700 dark:text-blue-300 space-y-1">
            <p>
              Enter roll numbers separated by commas, semicolons, or new lines.
              Example: <code className="font-mono bg-blue-100 dark:bg-blue-900 px-1 rounded">1122,1123,1124,1125</code>
            </p>
            <p>For comma-separated conversion, use an online converter.</p>
          </div>
        </div>

        {/* Roll numbers */}
        <div>
          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2 block">
            Roll Numbers
          </label>
          <textarea
            value={rollInput}
            onChange={e => { setRollInput(e.target.value); setShowPreview(false); }}
            placeholder="Roll numbers example: 1122,1123,1124,1125"
            rows={5}
            className="w-full px-3 py-2.5 bg-background border border-input rounded-lg text-sm font-mono text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-[#67B437]/40 resize-none transition-colors"
          />
          <p className="text-xs text-muted-foreground mt-1.5">
            {parseRollNumbers(rollInput).length > 0
              ? `${parseRollNumbers(rollInput).length} roll numbers entered`
              : 'Enter roll numbers above'}
          </p>
        </div>

        {/* Message */}
        <div>
          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2 block">
            Message (optional)
          </label>
          <textarea
            value={message}
            onChange={e => setMessage(e.target.value)}
            placeholder="Add a note about this update..."
            rows={2}
            className="w-full px-3 py-2.5 bg-background border border-input rounded-lg text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-[#67B437]/40 resize-none transition-colors"
          />
        </div>

        {/* Status */}
        <div>
          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2 block">
            Select Status
          </label>
          <select
            value={status}
            onChange={e => setStatus(e.target.value as StatusOption)}
            className="input-field h-10"
          >
            <option value="">— Select status —</option>
            {STATUS_OPTIONS.map(opt => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>

        {/* Buttons */}
        <div className="flex items-center gap-3 pt-2">
          <button
            onClick={handlePreview}
            disabled={loading || !rollInput.trim()}
            className="flex items-center gap-2 h-10 px-5 border border-[#67B437] text-[#67B437] hover:bg-[#e8f5dc] disabled:opacity-50 text-sm font-medium rounded-lg transition-all"
          >
            <CheckCircle className="h-4 w-4" />
            Validate
          </button>
          <button
            onClick={handleUpdate}
            disabled={loading || !rollInput.trim() || !status}
            className="flex items-center gap-2 h-10 px-6 bg-[#67B437] hover:bg-[#4f8c28] disabled:opacity-50 text-white text-sm font-medium rounded-lg transition-all shadow-sm"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            UPDATE
          </button>
          {rollInput && (
            <button
              onClick={() => { setRollInput(''); setMessage(''); setStatus(''); setPreview([]); setShowPreview(false); }}
              className="flex items-center gap-1.5 h-10 px-3 text-muted-foreground hover:text-foreground hover:bg-muted border border-border rounded-lg text-sm transition-colors"
            >
              <X className="h-3.5 w-3.5" />Clear
            </button>
          )}
        </div>
      </div>

      {/* Preview / validation results */}
      <AnimatePresence>
        {showPreview && preview.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="premium-card overflow-hidden"
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-border">
              <h3 className="font-semibold text-sm text-foreground">Validation Results</h3>
              <div className="flex items-center gap-3 text-xs">
                <span className="flex items-center gap-1 text-emerald-600 font-semibold">
                  <CheckCircle className="h-3.5 w-3.5" />{validCount} valid
                </span>
                <span className="flex items-center gap-1 text-red-500 font-semibold">
                  <XCircle className="h-3.5 w-3.5" />{invalidCount} not found
                </span>
              </div>
            </div>
            <div className="divide-y divide-border max-h-60 overflow-y-auto">
              {preview.map(p => (
                <div key={p.roll} className="flex items-center gap-3 px-5 py-2.5">
                  {p.found
                    ? <CheckCircle className="h-4 w-4 text-emerald-500 shrink-0" />
                    : <XCircle className="h-4 w-4 text-red-500 shrink-0" />
                  }
                  <span className="font-mono text-sm font-medium text-foreground">{p.roll}</span>
                  {p.name && <span className="text-sm text-muted-foreground">— {p.name}</span>}
                  {!p.found && <span className="text-xs text-red-500">Not found</span>}
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* History */}
      {history.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="premium-card overflow-hidden"
        >
          <div className="flex items-center gap-2 px-5 py-3.5 border-b border-border">
            <History className="h-4 w-4 text-muted-foreground" />
            <h3 className="font-semibold text-sm text-foreground">Update History</h3>
          </div>
          <div className="divide-y divide-border">
            {history.map(entry => (
              <div key={entry.id} className="px-5 py-3.5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-foreground capitalize">{entry.type}</span>
                      <span className={cn(
                        'badge-status capitalize',
                        entry.status === 'passed' ? 'bg-emerald-50 text-emerald-700' :
                        entry.status === 'failed' ? 'bg-red-50 text-red-700' :
                        entry.status === 'pending' ? 'bg-amber-50 text-amber-700' :
                        'bg-blue-50 text-blue-700'
                      )}>
                        {entry.status}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {entry.rollNumbers.length} roll numbers &middot; {entry.timestamp}
                    </p>
                    {entry.message && <p className="text-xs text-muted-foreground mt-0.5 italic">&ldquo;{entry.message}&rdquo;</p>}
                  </div>
                  <div className="flex items-center gap-3 text-xs shrink-0">
                    <span className="text-emerald-600 font-semibold">{entry.successCount} updated</span>
                    {entry.failCount > 0 && <span className="text-red-500 font-semibold">{entry.failCount} failed</span>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}
