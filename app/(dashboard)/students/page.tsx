'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, Plus, Filter, Download, Eye, Edit3, Trash2,
  ChevronLeft, ChevronRight, GraduationCap,
  SlidersHorizontal, X, Loader2, MoreHorizontal, UserPlus
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { supabase } from '@/lib/supabase';
import { exportData, flattenForExport } from '@/lib/export';

interface Student {
  id: string;
  roll_number: string;
  name: string;
  father_name?: string;
  email?: string;
  phone?: string;
  cnic?: string;
  gender?: string;
  dob?: string;
  address?: string;
  city?: string;
  country?: string;
  campus?: string;
  course_id?: string;
  trainer_id?: string;
  batch?: string;
  status: string;
  avatar_url?: string;
  enrollment_date?: string;
  courses?: { name: string };
  trainers?: { name: string };
}

interface Course {
  id: string;
  name: string;
}

interface Trainer {
  id: string;
  name: string;
}

const statusColors: Record<string, string> = {
  enrolled: 'bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300',
  completed: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300',
  passed: 'bg-green-50 text-green-700 dark:bg-green-950 dark:text-green-300',
  failed: 'bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300',
  pending: 'bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300',
  dropped: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
};

const statusOptions = ['enrolled', 'pending', 'passed', 'failed', 'completed', 'dropped'];
const genderOptions = ['male', 'female'];

export default function StudentsPage() {
  const [loading, setLoading] = useState(true);
  const [students, setStudents] = useState<Student[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [trainers, setTrainers] = useState<Trainer[]>([]);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [courseFilter, setCourseFilter] = useState('all');
  const [showFilters, setShowFilters] = useState(false);
  const [page, setPage] = useState(1);
  const perPage = 15;

  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogMode, setDialogMode] = useState<'add' | 'edit' | 'view'>('add');
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    roll_number: '',
    name: '',
    father_name: '',
    email: '',
    phone: '',
    cnic: '',
    gender: 'male',
    dob: '',
    address: '',
    city: '',
    country: 'Pakistan',
    campus: '',
    course_id: '',
    trainer_id: '',
    batch: '',
    status: 'enrolled',
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [studentsRes, coursesRes, trainersRes] = await Promise.all([
        supabase
          .from('students')
          .select('*, courses(name), trainers(name)')
          .order('created_at', { ascending: false }),
        supabase.from('courses').select('id, name').order('name'),
        supabase.from('trainers').select('id, name').order('name'),
      ]);

      if (studentsRes.data) setStudents(studentsRes.data as Student[]);
      if (coursesRes.data) setCourses(coursesRes.data);
      if (trainersRes.data) setTrainers(trainersRes.data);
    } catch (err) {
      console.error('Fetch error:', err);
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const filtered = students.filter(s => {
    const q = search.toLowerCase();
    const matchSearch = !search ||
      s.name.toLowerCase().includes(q) ||
      s.roll_number.toLowerCase().includes(q) ||
      (s.phone || '').includes(q) ||
      (s.email || '').toLowerCase().includes(q);
    const matchStatus = statusFilter === 'all' || s.status === statusFilter;
    const matchCourse = courseFilter === 'all' || s.course_id === courseFilter;
    return matchSearch && matchStatus && matchCourse;
  });

  const total = filtered.length;
  const pages = Math.max(1, Math.ceil(total / perPage));
  const paginated = filtered.slice((page - 1) * perPage, page * perPage);

  const openAddDialog = () => {
    setForm({
      roll_number: '',
      name: '',
      father_name: '',
      email: '',
      phone: '',
      cnic: '',
      gender: 'male',
      dob: '',
      address: '',
      city: '',
      country: 'Pakistan',
      campus: '',
      course_id: '',
      trainer_id: '',
      batch: '',
      status: 'enrolled',
    });
    setDialogMode('add');
    setDialogOpen(true);
  };

  const openEditDialog = (student: Student) => {
    setForm({
      roll_number: student.roll_number,
      name: student.name,
      father_name: student.father_name || '',
      email: student.email || '',
      phone: student.phone || '',
      cnic: student.cnic || '',
      gender: student.gender || 'male',
      dob: student.dob || '',
      address: student.address || '',
      city: student.city || '',
      country: student.country || 'Pakistan',
      campus: student.campus || '',
      course_id: student.course_id || '',
      trainer_id: student.trainer_id || '',
      batch: student.batch || '',
      status: student.status,
    });
    setSelectedStudent(student);
    setDialogMode('edit');
    setDialogOpen(true);
  };

  const openViewDialog = (student: Student) => {
    setSelectedStudent(student);
    setDialogMode('view');
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!form.name || !form.roll_number) {
      toast.error('Name and roll number are required');
      return;
    }

    setSaving(true);
    try {
      if (dialogMode === 'add') {
        const { error } = await supabase.from('students').insert({
          ...form,
          enrollment_date: new Date().toISOString().split('T')[0],
        });
        if (error) throw error;
        toast.success('Student added successfully');
      } else if (selectedStudent) {
        const { error } = await supabase
          .from('students')
          .update({
            ...form,
            updated_at: new Date().toISOString(),
          })
          .eq('id', selectedStudent.id);
        if (error) throw error;
        toast.success('Student updated successfully');
      }
      setDialogOpen(false);
      fetchData();
    } catch (err) {
      console.error('Save error:', err);
      toast.error('Failed to save student');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this student?')) return;
    try {
      const { error } = await supabase.from('students').delete().eq('id', id);
      if (error) throw error;
      toast.success('Student deleted');
      fetchData();
    } catch {
      toast.error('Failed to delete student');
    }
  };

  const handleExport = (format: 'csv' | 'xlsx') => {
    const exportRows = filtered.map(s => flattenForExport({
      roll_number: s.roll_number,
      name: s.name,
      father_name: s.father_name,
      email: s.email,
      phone: s.phone,
      cnic: s.cnic,
      gender: s.gender,
      campus: s.campus,
      course: s.courses?.name,
      trainer: s.trainers?.name,
      batch: s.batch,
      status: s.status,
      enrollment_date: s.enrollment_date,
    }));
    exportData(exportRows, `students-export-${new Date().toISOString().split('T')[0]}`, format);
    toast.success(`Exported ${exportRows.length} students as ${format.toUpperCase()}`);
  };

  const generateRollNumber = () => {
    const date = new Date();
    const year = date.getFullYear().toString().slice(-2);
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    return `${year}${month}${random}`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="h-8 w-8 animate-spin text-[#67B437]" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground tracking-tight">Students</h1>
          <p className="text-muted-foreground text-sm mt-0.5">{total.toLocaleString()} students total</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <button className="flex items-center gap-2 h-9 px-3 border border-border text-muted-foreground hover:text-foreground hover:bg-muted text-sm rounded-lg transition-colors">
              <Download className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Export</span>
            </button>
            <select
              onChange={e => handleExport(e.target.value as 'csv' | 'xlsx')}
              className="absolute inset-0 opacity-0 cursor-pointer"
              defaultValue=""
            >
              <option value="" disabled>Export...</option>
              <option value="csv">Export as CSV</option>
              <option value="xlsx">Export as Excel</option>
            </select>
          </div>
          <button
            onClick={openAddDialog}
            className="flex items-center gap-2 h-9 px-4 bg-[#67B437] hover:bg-[#4f8c28] text-white text-sm font-medium rounded-lg transition-colors"
          >
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">Add Student</span>
          </button>
        </div>
      </div>

      {/* Search and filter bar */}
      <div className="premium-card p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search by name, roll number, phone, email..."
              className="input-field pl-9 h-9"
            />
          </div>
          <button
            onClick={() => setShowFilters(o => !o)}
            className={cn(
              'flex items-center gap-2 h-9 px-3 border rounded-lg text-sm transition-colors',
              showFilters
                ? 'border-[#67B437] bg-[#e8f5dc] text-[#4f8c28] dark:bg-[#67B437]/10'
                : 'border-border text-muted-foreground hover:text-foreground hover:bg-muted'
            )}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Filters
            {(statusFilter !== 'all' || courseFilter !== 'all') && (
              <span className="w-4 h-4 bg-[#67B437] text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                {[statusFilter !== 'all', courseFilter !== 'all'].filter(Boolean).length}
              </span>
            )}
          </button>
        </div>

        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <div className="pt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 border-t border-border mt-3">
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Status</label>
                  <select
                    value={statusFilter}
                    onChange={e => { setStatusFilter(e.target.value); setPage(1); }}
                    className="input-field h-9 text-sm"
                  >
                    <option value="all">All statuses</option>
                    {statusOptions.map(s => (
                      <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Course</label>
                  <select
                    value={courseFilter}
                    onChange={e => { setCourseFilter(e.target.value); setPage(1); }}
                    className="input-field h-9 text-sm"
                  >
                    <option value="all">All courses</option>
                    {courses.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              {(statusFilter !== 'all' || courseFilter !== 'all') && (
                <button
                  onClick={() => { setStatusFilter('all'); setCourseFilter('all'); }}
                  className="mt-3 flex items-center gap-1 text-xs text-red-500 hover:text-red-600 font-medium"
                >
                  <X className="h-3 w-3" />Clear filters
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Table */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="premium-card overflow-hidden"
      >
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left text-xs font-semibold text-muted-foreground px-5 py-3.5 uppercase tracking-wide">Student</th>
                <th className="text-left text-xs font-semibold text-muted-foreground px-4 py-3.5 uppercase tracking-wide">Roll No</th>
                <th className="text-left text-xs font-semibold text-muted-foreground px-4 py-3.5 uppercase tracking-wide hidden md:table-cell">Course</th>
                <th className="text-left text-xs font-semibold text-muted-foreground px-4 py-3.5 uppercase tracking-wide hidden lg:table-cell">Campus</th>
                <th className="text-left text-xs font-semibold text-muted-foreground px-4 py-3.5 uppercase tracking-wide">Status</th>
                <th className="text-right text-xs font-semibold text-muted-foreground px-5 py-3.5 uppercase tracking-wide">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {paginated.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-16 text-muted-foreground">
                    <GraduationCap className="h-10 w-10 mx-auto mb-3 opacity-30" />
                    <p className="font-medium">No students found</p>
                    <p className="text-sm mt-1">Try adjusting your search or filters</p>
                  </td>
                </tr>
              ) : (
                paginated.map((student, i) => (
                  <motion.tr
                    key={student.id}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.02 }}
                    className="table-row-hover"
                  >
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        {student.avatar_url ? (
                          <img src={student.avatar_url} alt="" className="w-8 h-8 rounded-full object-cover shrink-0" />
                        ) : (
                          <div className="w-8 h-8 rounded-full bg-[#e8f5dc] dark:bg-[#67B437]/20 flex items-center justify-center text-[#4f8c28] text-xs font-bold shrink-0">
                            {student.name.charAt(0).toUpperCase()}
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-foreground truncate">{student.name}</p>
                          <p className="text-xs text-muted-foreground truncate">{student.father_name || '—'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="text-sm font-mono font-medium text-foreground">{student.roll_number}</span>
                    </td>
                    <td className="px-4 py-3.5 hidden md:table-cell">
                      <p className="text-sm text-foreground truncate max-w-[160px]">{student.courses?.name || '—'}</p>
                    </td>
                    <td className="px-4 py-3.5 hidden lg:table-cell">
                      <p className="text-sm text-muted-foreground truncate max-w-[140px]">{student.campus || '—'}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className={cn('badge-status capitalize', statusColors[student.status] || statusColors.enrolled)}>
                        {student.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => openViewDialog(student)}
                          className="h-7 w-7 flex items-center justify-center rounded-md text-muted-foreground hover:text-[#67B437] hover:bg-[#e8f5dc] dark:hover:bg-[#67B437]/10 transition-colors"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => openEditDialog(student)}
                          className="h-7 w-7 flex items-center justify-center rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(student.id)}
                          className="h-7 w-7 flex items-center justify-center rounded-md text-muted-foreground hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between px-5 py-3.5 border-t border-border">
          <p className="text-xs text-muted-foreground">
            Showing {Math.min((page - 1) * perPage + 1, total)}–{Math.min(page * perPage, total)} of {total}
          </p>
          <div className="flex items-center gap-1">
            <button
              disabled={page === 1}
              onClick={() => setPage(p => p - 1)}
              className="h-7 w-7 flex items-center justify-center rounded-md border border-border text-muted-foreground hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            {Array.from({ length: Math.min(5, pages) }, (_, i) => {
              const pageNum = Math.max(1, Math.min(page - 2 + i, pages - 4 + i));
              if (pageNum < 1 || pageNum > pages) return null;
              return (
                <button
                  key={pageNum}
                  onClick={() => setPage(pageNum)}
                  className={cn(
                    'h-7 w-7 flex items-center justify-center rounded-md text-xs font-medium transition-colors',
                    pageNum === page
                      ? 'bg-[#67B437] text-white'
                      : 'border border-border text-muted-foreground hover:bg-muted'
                  )}
                >
                  {pageNum}
                </button>
              );
            })}
            <button
              disabled={page === pages}
              onClick={() => setPage(p => p + 1)}
              className="h-7 w-7 flex items-center justify-center rounded-md border border-border text-muted-foreground hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </motion.div>

      {/* Student Dialog */}
      <AnimatePresence>
        {dialogOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
            onClick={() => setDialogOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={e => e.stopPropagation()}
              className="bg-background border border-border rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
            >
              <div className="sticky top-0 bg-background border-b border-border px-6 py-4 flex items-center justify-between">
                <h3 className="font-semibold text-lg">
                  {dialogMode === 'add' ? 'Add New Student' : dialogMode === 'edit' ? 'Edit Student' : 'Student Details'}
                </h3>
                <button
                  onClick={() => setDialogOpen(false)}
                  className="h-8 w-8 flex items-center justify-center rounded text-muted-foreground hover:text-foreground hover:bg-muted"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {dialogMode === 'view' && selectedStudent ? (
                <div className="p-6 space-y-6">
                  <div className="flex items-center gap-4">
                    {selectedStudent.avatar_url ? (
                      <img src={selectedStudent.avatar_url} alt="" className="w-16 h-16 rounded-full object-cover" />
                    ) : (
                      <div className="w-16 h-16 rounded-full bg-[#e8f5dc] dark:bg-[#67B437]/20 flex items-center justify-center text-[#4f8c28] text-xl font-bold">
                        {selectedStudent.name.charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div>
                      <h4 className="font-semibold text-lg">{selectedStudent.name}</h4>
                      <p className="text-muted-foreground text-sm">{selectedStudent.roll_number}</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div><span className="text-xs text-muted-foreground">Father Name</span><p className="text-sm font-medium">{selectedStudent.father_name || '—'}</p></div>
                    <div><span className="text-xs text-muted-foreground">Email</span><p className="text-sm font-medium">{selectedStudent.email || '—'}</p></div>
                    <div><span className="text-xs text-muted-foreground">Phone</span><p className="text-sm font-medium">{selectedStudent.phone || '—'}</p></div>
                    <div><span className="text-xs text-muted-foreground">CNIC</span><p className="text-sm font-medium">{selectedStudent.cnic || '—'}</p></div>
                    <div><span className="text-xs text-muted-foreground">Gender</span><p className="text-sm font-medium capitalize">{selectedStudent.gender || '—'}</p></div>
                    <div><span className="text-xs text-muted-foreground">Date of Birth</span><p className="text-sm font-medium">{selectedStudent.dob || '—'}</p></div>
                    <div><span className="text-xs text-muted-foreground">Campus</span><p className="text-sm font-medium">{selectedStudent.campus || '—'}</p></div>
                    <div><span className="text-xs text-muted-foreground">City</span><p className="text-sm font-medium">{selectedStudent.city || '—'}</p></div>
                    <div><span className="text-xs text-muted-foreground">Course</span><p className="text-sm font-medium">{selectedStudent.courses?.name || '—'}</p></div>
                    <div><span className="text-xs text-muted-foreground">Trainer</span><p className="text-sm font-medium">{selectedStudent.trainers?.name || '—'}</p></div>
                    <div><span className="text-xs text-muted-foreground">Batch</span><p className="text-sm font-medium">{selectedStudent.batch || '—'}</p></div>
                    <div><span className="text-xs text-muted-foreground">Status</span><p className="text-sm font-medium capitalize">{selectedStudent.status}</p></div>
                    <div className="col-span-2"><span className="text-xs text-muted-foreground">Address</span><p className="text-sm font-medium">{selectedStudent.address || '—'}</p></div>
                  </div>
                  <div className="flex justify-end gap-3 pt-4 border-t border-border">
                    <button
                      onClick={() => setDialogOpen(false)}
                      className="h-9 px-4 border border-border text-muted-foreground hover:text-foreground hover:bg-muted text-sm font-medium rounded-lg transition-colors"
                    >
                      Close
                    </button>
                    <button
                      onClick={() => { setDialogOpen(false); openEditDialog(selectedStudent); }}
                      className="h-9 px-4 bg-[#67B437] hover:bg-[#4f8c28] text-white text-sm font-medium rounded-lg transition-colors"
                    >
                      Edit Student
                    </button>
                  </div>
                </div>
              ) : (
                <div className="p-6 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Roll Number *</label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={form.roll_number}
                          onChange={e => setForm(prev => ({ ...prev, roll_number: e.target.value }))}
                          className="input-field h-9 flex-1 font-mono"
                          placeholder="Auto-generated"
                        />
                        <button
                          type="button"
                          onClick={() => setForm(prev => ({ ...prev, roll_number: generateRollNumber() }))}
                          className="h-9 px-2 border border-border text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg text-xs"
                          title="Generate"
                        >
                          <MoreHorizontal className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                    <div>
                      <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Full Name *</label>
                      <input
                        type="text"
                        value={form.name}
                        onChange={e => setForm(prev => ({ ...prev, name: e.target.value }))}
                        className="input-field h-9"
                        placeholder="Student full name"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Father Name</label>
                      <input
                        type="text"
                        value={form.father_name}
                        onChange={e => setForm(prev => ({ ...prev, father_name: e.target.value }))}
                        className="input-field h-9"
                        placeholder="Father's name"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Email</label>
                      <input
                        type="email"
                        value={form.email}
                        onChange={e => setForm(prev => ({ ...prev, email: e.target.value }))}
                        className="input-field h-9"
                        placeholder="email@example.com"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Phone</label>
                      <input
                        type="tel"
                        value={form.phone}
                        onChange={e => setForm(prev => ({ ...prev, phone: e.target.value }))}
                        className="input-field h-9"
                        placeholder="03001234567"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-muted-foreground mb-1.5 block">CNIC</label>
                      <input
                        type="text"
                        value={form.cnic}
                        onChange={e => setForm(prev => ({ ...prev, cnic: e.target.value }))}
                        className="input-field h-9"
                        placeholder="35201-1234567-8"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Gender</label>
                      <select
                        value={form.gender}
                        onChange={e => setForm(prev => ({ ...prev, gender: e.target.value }))}
                        className="input-field h-9"
                      >
                        {genderOptions.map(g => (
                          <option key={g} value={g}>{g.charAt(0).toUpperCase() + g.slice(1)}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Date of Birth</label>
                      <input
                        type="date"
                        value={form.dob}
                        onChange={e => setForm(prev => ({ ...prev, dob: e.target.value }))}
                        className="input-field h-9"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-muted-foreground mb-1.5 block">City</label>
                      <input
                        type="text"
                        value={form.city}
                        onChange={e => setForm(prev => ({ ...prev, city: e.target.value }))}
                        className="input-field h-9"
                        placeholder="Karachi"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Campus</label>
                      <input
                        type="text"
                        value={form.campus}
                        onChange={e => setForm(prev => ({ ...prev, campus: e.target.value }))}
                        className="input-field h-9"
                        placeholder="Saylani TITAN Sukkur"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Course</label>
                      <select
                        value={form.course_id}
                        onChange={e => setForm(prev => ({ ...prev, course_id: e.target.value }))}
                        className="input-field h-9"
                      >
                        <option value="">Select course</option>
                        {courses.map(c => (
                          <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Trainer</label>
                      <select
                        value={form.trainer_id}
                        onChange={e => setForm(prev => ({ ...prev, trainer_id: e.target.value }))}
                        className="input-field h-9"
                      >
                        <option value="">Select trainer</option>
                        {trainers.map(t => (
                          <option key={t.id} value={t.id}>{t.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Batch</label>
                      <input
                        type="text"
                        value={form.batch}
                        onChange={e => setForm(prev => ({ ...prev, batch: e.target.value }))}
                        className="input-field h-9"
                        placeholder="2025-A"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Status</label>
                      <select
                        value={form.status}
                        onChange={e => setForm(prev => ({ ...prev, status: e.target.value }))}
                        className="input-field h-9"
                      >
                        {statusOptions.map(s => (
                          <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Address</label>
                    <textarea
                      value={form.address}
                      onChange={e => setForm(prev => ({ ...prev, address: e.target.value }))}
                      rows={2}
                      className="w-full px-3 py-2 bg-background border border-input rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-[#67B437]/40"
                      placeholder="Full address..."
                    />
                  </div>
                  <div className="flex justify-end gap-3 pt-4 border-t border-border">
                    <button
                      onClick={() => setDialogOpen(false)}
                      className="h-9 px-4 border border-border text-muted-foreground hover:text-foreground hover:bg-muted text-sm font-medium rounded-lg transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleSave}
                      disabled={saving}
                      className="h-9 px-5 bg-[#67B437] hover:bg-[#4f8c28] disabled:opacity-50 text-white text-sm font-medium rounded-lg transition-colors flex items-center gap-2"
                    >
                      {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                      {dialogMode === 'add' ? 'Add Student' : 'Save Changes'}
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
