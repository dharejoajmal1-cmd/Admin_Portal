'use client';

import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Upload, CheckCircle, XCircle, AlertCircle, Plus, X,
  Save, Layers, Info, Download
} from 'lucide-react';
import { mockStudents, mockCourses } from '@/lib/mock-data';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

interface RollEntry {
  roll: string;
  status: 'valid' | 'invalid' | 'duplicate';
  student?: typeof mockStudents[0];
}

export default function BulkAttendancePage() {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [courseId, setCourseId] = useState('');
  const [input, setInput] = useState('');
  const [entries, setEntries] = useState<RollEntry[]>([]);
  const [processed, setProcessed] = useState(false);
  const [saving, setSaving] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const processInput = () => {
    const rolls = input
      .split(/[\n,;]+/)
      .map(r => r.trim())
      .filter(Boolean);

    const seen = new Set<string>();
    const result: RollEntry[] = rolls.map(roll => {
      if (seen.has(roll)) {
        return { roll, status: 'duplicate' };
      }
      seen.add(roll);
      const student = mockStudents.find(s => s.roll_number === roll);
      return { roll, status: student ? 'valid' : 'invalid', student };
    });
    setEntries(result);
    setProcessed(true);
  };

  const removeEntry = (roll: string) => {
    setEntries(prev => prev.filter(e => e.roll !== roll));
  };

  const handleCSV = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      const text = ev.target?.result as string;
      const rolls = text.split(/[\n,]+/).map(r => r.trim()).filter(Boolean);
      setInput(prev => prev ? prev + '\n' + rolls.join('\n') : rolls.join('\n'));
      toast.success(`Imported ${rolls.length} roll numbers from CSV`);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleSave = async () => {
    const valid = entries.filter(e => e.status === 'valid');
    if (valid.length === 0) { toast.error('No valid entries to save'); return; }
    setSaving(true);
    await new Promise(r => setTimeout(r, 1000));
    setSaving(false);
    toast.success(`Attendance saved!`, { description: `${valid.length} students marked present for ${date}` });
    setEntries([]);
    setInput('');
    setProcessed(false);
  };

  const valid = entries.filter(e => e.status === 'valid').length;
  const invalid = entries.filter(e => e.status === 'invalid').length;
  const duplicates = entries.filter(e => e.status === 'duplicate').length;

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground tracking-tight">Bulk Attendance</h1>
          <p className="text-muted-foreground text-sm mt-0.5">Mark attendance for multiple students at once</p>
        </div>
        <button
          onClick={handleSave}
          disabled={saving || valid === 0}
          className="flex items-center gap-2 h-9 px-4 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-sm font-medium rounded-lg transition-colors"
        >
          <Save className="h-4 w-4" />
          {saving ? 'Saving...' : `Save ${valid > 0 ? `(${valid})` : ''}`}
        </button>
      </div>

      {/* Configuration */}
      <div className="premium-card p-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Attendance Date</label>
            <input type="date" value={date} onChange={e => setDate(e.target.value)} className="input-field h-9" />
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

      {/* Input area */}
      <div className="premium-card p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-foreground flex items-center gap-2">
            <Layers className="h-4 w-4 text-muted-foreground" />Enter Roll Numbers
          </h3>
          <div className="flex items-center gap-2">
            <button
              onClick={() => fileRef.current?.click()}
              className="flex items-center gap-1.5 h-8 px-3 border border-border text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg transition-colors"
            >
              <Upload className="h-3.5 w-3.5" />Import CSV
            </button>
            <input ref={fileRef} type="file" accept=".csv,.txt" className="hidden" onChange={handleCSV} />
          </div>
        </div>

        <div className="p-3 bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900 rounded-lg flex items-start gap-2">
          <Info className="h-4 w-4 text-blue-500 shrink-0 mt-0.5" />
          <p className="text-xs text-blue-700 dark:text-blue-300">
            Enter roll numbers separated by commas, new lines, or semicolons. Example: <code className="font-mono bg-blue-100 dark:bg-blue-900 px-1 rounded">1122,1123,1124</code>
          </p>
        </div>

        <textarea
          value={input}
          onChange={e => { setInput(e.target.value); setProcessed(false); }}
          placeholder="1122, 1123, 1124, 1125&#10;or one per line:&#10;1122&#10;1123&#10;1124"
          rows={6}
          className="w-full px-3 py-2.5 bg-background border border-input rounded-lg text-sm font-mono text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none transition-colors"
        />

        <div className="flex gap-2">
          <button
            onClick={processInput}
            disabled={!input.trim()}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 h-9 px-5 bg-foreground text-background hover:bg-foreground/90 disabled:opacity-50 text-sm font-medium rounded-lg transition-colors"
          >
            <CheckCircle className="h-4 w-4" />Validate Roll Numbers
          </button>
          {input && (
            <button
              onClick={() => { setInput(''); setEntries([]); setProcessed(false); }}
              className="h-9 px-3 border border-border text-muted-foreground hover:text-foreground hover:bg-muted text-sm rounded-lg transition-colors"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Results */}
      <AnimatePresence>
        {processed && entries.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            className="space-y-4"
          >
            {/* Summary */}
            <div className="grid grid-cols-3 gap-3">
              <div className="premium-card p-3 text-center bg-emerald-50 dark:bg-emerald-950 border-emerald-200 dark:border-emerald-800">
                <p className="text-2xl font-bold text-emerald-700 dark:text-emerald-300">{valid}</p>
                <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400 mt-0.5 flex items-center justify-center gap-1">
                  <CheckCircle className="h-3 w-3" />Valid
                </p>
              </div>
              <div className="premium-card p-3 text-center bg-red-50 dark:bg-red-950 border-red-200 dark:border-red-800">
                <p className="text-2xl font-bold text-red-700 dark:text-red-300">{invalid}</p>
                <p className="text-xs font-medium text-red-600 dark:text-red-400 mt-0.5 flex items-center justify-center gap-1">
                  <XCircle className="h-3 w-3" />Invalid
                </p>
              </div>
              <div className="premium-card p-3 text-center bg-amber-50 dark:bg-amber-950 border-amber-200 dark:border-amber-800">
                <p className="text-2xl font-bold text-amber-700 dark:text-amber-300">{duplicates}</p>
                <p className="text-xs font-medium text-amber-600 dark:text-amber-400 mt-0.5 flex items-center justify-center gap-1">
                  <AlertCircle className="h-3 w-3" />Duplicate
                </p>
              </div>
            </div>

            {/* Entry list */}
            <div className="premium-card overflow-hidden">
              <div className="px-5 py-3.5 border-b border-border">
                <h3 className="font-semibold text-foreground text-sm">Validation Results</h3>
              </div>
              <div className="divide-y divide-border max-h-80 overflow-y-auto">
                {entries.map(entry => (
                  <motion.div
                    key={entry.roll + entry.status}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex items-center gap-3 px-5 py-3"
                  >
                    {entry.status === 'valid' ? (
                      <CheckCircle className="h-4 w-4 text-emerald-500 shrink-0" />
                    ) : entry.status === 'duplicate' ? (
                      <AlertCircle className="h-4 w-4 text-amber-500 shrink-0" />
                    ) : (
                      <XCircle className="h-4 w-4 text-red-500 shrink-0" />
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-mono font-medium text-foreground">{entry.roll}</span>
                        {entry.student && <span className="text-sm text-muted-foreground">&mdash; {entry.student.name}</span>}
                      </div>
                      {entry.status === 'invalid' && <p className="text-xs text-red-500">Roll number not found</p>}
                      {entry.status === 'duplicate' && <p className="text-xs text-amber-500">Duplicate entry</p>}
                    </div>
                    <span className={cn(
                      'badge-status capitalize text-[10px]',
                      entry.status === 'valid' ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300' :
                      entry.status === 'invalid' ? 'bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300' :
                      'bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
                    )}>
                      {entry.status}
                    </span>
                    <button
                      onClick={() => removeEntry(entry.roll)}
                      className="h-6 w-6 flex items-center justify-center rounded text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
