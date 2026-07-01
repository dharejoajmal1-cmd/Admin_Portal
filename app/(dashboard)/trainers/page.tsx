'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, Plus, Eye, Edit3, Trash2, Mail, Phone,
  MapPin, UserCheck, X, Loader2, Save, Download,
  ChevronLeft, ChevronRight, FileText, FileSpreadsheet
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { exportData, flattenForExport } from '@/lib/export';
import type { Trainer } from '@/lib/types';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

const EMPTY_FORM = {
  name: '', email: '', phone: '', cnic: '',
  specialization: '', city: '', campus: '', status: 'active',
};

export default function TrainersPage() {
  const [trainers, setTrainers] = useState<Trainer[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const perPage = 12;

  const [dialog, setDialog] = useState<'add' | 'edit' | 'view' | 'delete' | null>(null);
  const [selected, setSelected] = useState<Trainer | null>(null);
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [saving, setSaving] = useState(false);
  const [exportMenu, setExportMenu] = useState(false);

  const fetchTrainers = useCallback(async () => {
    setLoading(true);
    let query = supabase
      .from('trainers')
      .select('*', { count: 'exact' })
      .order('created_at', { ascending: false });

    if (search) query = query.ilike('name', `%${search}%`);
    if (statusFilter !== 'all') query = query.eq('status', statusFilter);
    query = query.range((page - 1) * perPage, page * perPage - 1);

    const { data, count, error } = await query;
    if (error) { toast.error('Failed to load trainers'); }
    else { setTrainers((data as Trainer[]) || []); setTotal(count || 0); }
    setLoading(false);
  }, [search, statusFilter, page]);

  useEffect(() => { fetchTrainers(); }, [fetchTrainers]);

  const openAdd = () => { setForm({ ...EMPTY_FORM }); setDialog('add'); };
  const openEdit = (t: Trainer) => {
    setSelected(t);
    setForm({ name: t.name, email: t.email || '', phone: t.phone || '', cnic: t.cnic || '', specialization: t.specialization || '', city: t.city || '', campus: t.campus || '', status: t.status });
    setDialog('edit');
  };
  const openView = (t: Trainer) => { setSelected(t); setDialog('view'); };
  const openDelete = (t: Trainer) => { setSelected(t); setDialog('delete'); };
  const closeDialog = () => { setDialog(null); setSelected(null); };

  const handleSave = async () => {
    if (!form.name) { toast.error('Name is required'); return; }
    setSaving(true);
    try {
      const payload = {
        name: form.name, email: form.email || null, phone: form.phone || null,
        cnic: form.cnic || null, specialization: form.specialization || null,
        city: form.city || null, campus: form.campus || null, status: form.status,
      };
      if (dialog === 'add') {
        const { error } = await supabase.from('trainers').insert(payload);
        if (error) throw error;
        toast.success('Trainer added');
      } else if (dialog === 'edit' && selected) {
        const { error } = await supabase.from('trainers').update(payload).eq('id', selected.id);
        if (error) throw error;
        toast.success('Trainer updated');
      }
      closeDialog();
      fetchTrainers();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Save failed');
    } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    if (!selected) return;
    setSaving(true);
    try {
      const { error } = await supabase.from('trainers').delete().eq('id', selected.id);
      if (error) throw error;
      toast.success('Trainer deleted');
      closeDialog();
      fetchTrainers();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Delete failed');
    } finally { setSaving(false); }
  };

  const handleExport = async (format: 'csv' | 'xlsx') => {
    setExportMenu(false);
    const { data } = await supabase.from('trainers').select('*').order('name');
    const rows = (data || []).map(t => flattenForExport({ name: t.name, email: t.email, phone: t.phone, specialization: t.specialization, city: t.city, campus: t.campus, status: t.status, joined_at: t.joined_at }));
    exportData(rows, 'trainers', format, 'Trainers');
    toast.success(`Exported ${rows.length} trainers`);
  };

  const pages = Math.max(1, Math.ceil(total / perPage));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground tracking-tight">Trainers</h1>
          <p className="text-muted-foreground text-sm mt-0.5">{total} trainers registered</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <button onClick={() => setExportMenu(o => !o)} className="btn-outline">
              <Download className="h-3.5 w-3.5" />Export
            </button>
            <AnimatePresence>
              {exportMenu && (
                <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 4 }} className="absolute right-0 top-10 w-40 bg-popover border border-border rounded-xl shadow-xl z-50 overflow-hidden py-1">
                  <button onClick={() => handleExport('csv')} className="flex items-center gap-2.5 w-full px-3 py-2 text-sm hover:bg-muted"><FileText className="h-3.5 w-3.5 text-muted-foreground" />Export CSV</button>
                  <button onClick={() => handleExport('xlsx')} className="flex items-center gap-2.5 w-full px-3 py-2 text-sm hover:bg-muted"><FileSpreadsheet className="h-3.5 w-3.5 text-muted-foreground" />Export Excel</button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <button onClick={openAdd} className="btn-primary">
            <Plus className="h-4 w-4" />Add Trainer
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="flex gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} placeholder="Search by name, specialization..." className="input-field pl-9 h-9" />
        </div>
        <select value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }} className="input-field h-9 text-sm w-36">
          <option value="all">All</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="h-6 w-6 animate-spin text-[#67B437]" />
        </div>
      ) : trainers.length === 0 ? (
        <div className="premium-card p-16 text-center text-muted-foreground">
          <UserCheck className="h-10 w-10 mx-auto mb-3 opacity-30" />
          <p className="font-medium">No trainers found</p>
          <button onClick={openAdd} className="mt-3 text-sm text-[#67B437] hover:underline">Add your first trainer</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {trainers.map((trainer, i) => (
            <motion.div key={trainer.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="premium-card p-5 group hover:shadow-md transition-all">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 rounded-xl bg-[#67B437] flex items-center justify-center text-white font-bold text-lg shadow-sm">
                  {trainer.name.charAt(0)}
                </div>
                <span className={cn('badge-status text-[10px]', trainer.status === 'active' ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-slate-100 text-slate-500 dark:bg-slate-800')}>
                  {trainer.status}
                </span>
              </div>
              <h3 className="font-semibold text-foreground">{trainer.name}</h3>
              {trainer.specialization && <p className="text-xs text-[#67B437] font-medium mt-0.5">{trainer.specialization}</p>}
              <div className="mt-3 space-y-1.5">
                {trainer.email && <div className="flex items-center gap-1.5 text-xs text-muted-foreground"><Mail className="h-3 w-3 shrink-0" /><span className="truncate">{trainer.email}</span></div>}
                {trainer.phone && <div className="flex items-center gap-1.5 text-xs text-muted-foreground"><Phone className="h-3 w-3 shrink-0" /><span>{trainer.phone}</span></div>}
                {trainer.campus && <div className="flex items-center gap-1.5 text-xs text-muted-foreground"><MapPin className="h-3 w-3 shrink-0" /><span className="truncate">{trainer.campus}</span></div>}
              </div>
              <div className="mt-4 pt-4 border-t border-border flex items-center gap-2">
                <button onClick={() => openView(trainer)} className="flex-1 h-7 text-xs font-medium border border-border rounded-lg hover:bg-[#e8f5dc] hover:text-[#4f8c28] hover:border-[#67B437]/40 transition-colors flex items-center justify-center gap-1 text-muted-foreground">
                  <Eye className="h-3 w-3" />View
                </button>
                <button onClick={() => openEdit(trainer)} className="flex-1 h-7 text-xs font-medium border border-border rounded-lg hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 transition-colors flex items-center justify-center gap-1 text-muted-foreground">
                  <Edit3 className="h-3 w-3" />Edit
                </button>
                <button onClick={() => openDelete(trainer)} className="h-7 w-7 flex items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-colors">
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {pages > 1 && (
        <div className="flex items-center justify-center gap-1">
          <button disabled={page === 1} onClick={() => setPage(p => p - 1)} className="h-7 w-7 flex items-center justify-center rounded-md border border-border text-muted-foreground hover:bg-muted disabled:opacity-40"><ChevronLeft className="h-3.5 w-3.5" /></button>
          {Array.from({ length: Math.min(pages, 7) }, (_, i) => i + 1).map(p => (
            <button key={p} onClick={() => setPage(p)} className={cn('h-7 w-7 flex items-center justify-center rounded-md text-xs font-medium', p === page ? 'bg-[#67B437] text-white' : 'border border-border text-muted-foreground hover:bg-muted')}>
              {p}
            </button>
          ))}
          <button disabled={page >= pages} onClick={() => setPage(p => p + 1)} className="h-7 w-7 flex items-center justify-center rounded-md border border-border text-muted-foreground hover:bg-muted disabled:opacity-40"><ChevronRight className="h-3.5 w-3.5" /></button>
        </div>
      )}

      {/* Add/Edit Dialog */}
      <AnimatePresence>
        {(dialog === 'add' || dialog === 'edit') && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={closeDialog} />
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="relative w-full max-w-lg bg-background border border-border rounded-2xl shadow-2xl overflow-hidden">
              <div className="flex items-center justify-between px-6 py-4 border-b border-border">
                <h2 className="font-bold text-lg">{dialog === 'add' ? 'Add Trainer' : 'Edit Trainer'}</h2>
                <button onClick={closeDialog} className="h-7 w-7 flex items-center justify-center rounded-lg text-muted-foreground hover:bg-muted"><X className="h-4 w-4" /></button>
              </div>
              <div className="px-6 py-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    { label: 'Full Name *', key: 'name', type: 'text' },
                    { label: 'Email', key: 'email', type: 'email' },
                    { label: 'Phone', key: 'phone', type: 'tel' },
                    { label: 'CNIC', key: 'cnic', type: 'text' },
                    { label: 'Specialization', key: 'specialization', type: 'text' },
                    { label: 'City', key: 'city', type: 'text' },
                    { label: 'Campus', key: 'campus', type: 'text' },
                  ].map(f => (
                    <div key={f.key} className={f.key === 'campus' || f.key === 'specialization' ? 'sm:col-span-2' : ''}>
                      <label className="text-xs font-medium text-muted-foreground mb-1.5 block">{f.label}</label>
                      <input type={f.type} value={form[f.key as keyof typeof form]} onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))} className="input-field h-9" />
                    </div>
                  ))}
                  <div>
                    <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Status</label>
                    <select value={form.status} onChange={e => setForm(p => ({ ...p, status: e.target.value }))} className="input-field h-9 text-sm">
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                    </select>
                  </div>
                </div>
              </div>
              <div className="flex gap-3 px-6 py-4 border-t border-border">
                <button onClick={closeDialog} className="btn-outline flex-1 justify-center">Cancel</button>
                <button onClick={handleSave} disabled={saving} className="btn-primary flex-1 justify-center">
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                  {saving ? 'Saving...' : 'Save'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* View Dialog */}
      <AnimatePresence>
        {dialog === 'view' && selected && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={closeDialog} />
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="relative w-full max-w-md bg-background border border-border rounded-2xl shadow-2xl overflow-hidden">
              <div className="px-6 py-5 border-b border-border flex items-center justify-between">
                <h2 className="font-bold text-lg">Trainer Profile</h2>
                <button onClick={closeDialog} className="h-7 w-7 flex items-center justify-center rounded-lg text-muted-foreground hover:bg-muted"><X className="h-4 w-4" /></button>
              </div>
              <div className="px-6 py-5">
                <div className="flex items-center gap-4 mb-5">
                  <div className="w-16 h-16 rounded-xl bg-[#67B437] flex items-center justify-center text-white font-bold text-2xl">
                    {selected.name.charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-bold text-foreground text-lg">{selected.name}</h3>
                    {selected.specialization && <p className="text-sm text-[#67B437] font-medium">{selected.specialization}</p>}
                    <span className={cn('badge-status text-[10px] mt-1', selected.status === 'active' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500')}>{selected.status}</span>
                  </div>
                </div>
                <div className="space-y-3">
                  {[
                    { l: 'Email', v: selected.email || '—', icon: Mail },
                    { l: 'Phone', v: selected.phone || '—', icon: Phone },
                    { l: 'CNIC', v: selected.cnic || '—', icon: UserCheck },
                    { l: 'Campus', v: selected.campus || '—', icon: MapPin },
                    { l: 'City', v: selected.city || '—', icon: MapPin },
                    { l: 'Joined', v: selected.joined_at || '—', icon: UserCheck },
                  ].map(f => (
                    <div key={f.l} className="flex items-center gap-3 py-2 border-b border-border last:border-0">
                      <f.icon className="h-4 w-4 text-muted-foreground shrink-0" />
                      <span className="text-xs font-medium text-muted-foreground w-16 shrink-0">{f.l}</span>
                      <span className="text-sm text-foreground">{f.v}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex gap-2 px-6 py-4 border-t border-border">
                <button onClick={() => { closeDialog(); openEdit(selected); }} className="btn-primary flex-1 justify-center"><Edit3 className="h-4 w-4" />Edit</button>
                <button onClick={() => { closeDialog(); openDelete(selected); }} className="flex-1 h-9 px-4 bg-red-600 hover:bg-red-500 text-white text-sm font-medium rounded-lg flex items-center justify-center gap-2"><Trash2 className="h-4 w-4" />Delete</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Delete Confirm */}
      <AnimatePresence>
        {dialog === 'delete' && selected && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={closeDialog} />
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="relative w-full max-w-sm bg-background border border-border rounded-2xl shadow-2xl p-6 text-center">
              <div className="w-12 h-12 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-3"><Trash2 className="h-6 w-6 text-red-500" /></div>
              <h2 className="font-bold text-lg mb-2">Delete Trainer</h2>
              <p className="text-muted-foreground text-sm mb-5">Remove <strong>{selected.name}</strong> permanently?</p>
              <div className="flex gap-3">
                <button onClick={closeDialog} className="btn-outline flex-1 justify-center">Cancel</button>
                <button onClick={handleDelete} disabled={saving} className="flex-1 h-9 bg-red-600 hover:bg-red-500 text-white text-sm font-medium rounded-lg flex items-center justify-center gap-2">
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}Delete
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
