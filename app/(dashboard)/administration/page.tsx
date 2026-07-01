'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Building2, Users, BookOpen, Settings, Shield,
  Plus, Edit3, Trash2, MapPin, Loader2, X,
  GraduationCap, Phone, Mail, Search, UserPlus,
  CheckCircle
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { supabase } from '@/lib/supabase';

interface Campus {
  id: string;
  name: string;
  city: string;
  address?: string;
  phone?: string;
  email?: string;
  status: string;
  student_count?: number;
  trainer_count?: number;
  course_count?: number;
}

interface Course {
  id: string;
  name: string;
  description?: string;
  category?: string;
  duration_months: number;
  max_students: number;
  status: string;
}

interface UserProfile {
  id: string;
  full_name?: string;
  email?: string;
  role?: string;
  campus?: string;
  avatar_url?: string;
}

type TabType = 'campuses' | 'courses' | 'users';

const fadeUp = {
  hidden: { opacity: 0, y: 12 },
  visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.05 } }),
};

export default function AdministrationPage() {
  const [activeTab, setActiveTab] = useState<TabType>('campuses');
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Campuses
  const [campuses, setCampuses] = useState<Campus[]>([]);
  const [campusDialog, setCampusDialog] = useState<{ open: boolean; mode: 'add' | 'edit'; data: Campus | null }>({
    open: false, mode: 'add', data: null,
  });

  // Courses
  const [courses, setCourses] = useState<Course[]>([]);
  const [courseDialog, setCourseDialog] = useState<{ open: boolean; mode: 'add' | 'edit'; data: Course | null }>({
    open: false, mode: 'add', data: null,
  });

  // Users
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [userDialog, setUserDialog] = useState<{ open: boolean; mode: 'invite' | 'edit'; data: UserProfile | null }>({
    open: false, mode: 'invite', data: null,
  });

  // Form states
  const [campusForm, setCampusForm] = useState({ name: '', city: '', address: '', phone: '', email: '' });
  const [courseForm, setCourseForm] = useState({ name: '', description: '', category: '', duration_months: 3, max_students: 30, status: 'active' });
  const [userForm, setUserForm] = useState({ full_name: '', email: '', role: 'staff', campus: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [campusesRes, coursesRes, usersRes] = await Promise.all([
        supabase.from('campuses').select('*').order('name'),
        supabase.from('courses').select('*').order('name'),
        supabase.from('profiles').select('*').order('full_name'),
      ]);

      if (campusesRes.data) setCampuses(campusesRes.data);
      if (coursesRes.data) setCourses(coursesRes.data);
      if (usersRes.data) setUsers(usersRes.data);
    } catch (err) {
      console.error('Fetch error:', err);
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  // Campus CRUD
  const openAddCampus = () => {
    setCampusForm({ name: '', city: '', address: '', phone: '', email: '' });
    setCampusDialog({ open: true, mode: 'add', data: null });
  };

  const openEditCampus = (campus: Campus) => {
    setCampusForm({
      name: campus.name,
      city: campus.city,
      address: campus.address || '',
      phone: campus.phone || '',
      email: campus.email || '',
    });
    setCampusDialog({ open: true, mode: 'edit', data: campus });
  };

  const handleSaveCampus = async () => {
    if (!campusForm.name || !campusForm.city) {
      toast.error('Name and city are required');
      return;
    }

    setSaving(true);
    try {
      if (campusDialog.mode === 'add') {
        const { error } = await supabase.from('campuses').insert({
          ...campusForm,
          status: 'active',
        });
        if (error) throw error;
        toast.success('Campus added successfully');
      } else if (campusDialog.data) {
        const { error } = await supabase
          .from('campuses')
          .update({ ...campusForm, updated_at: new Date().toISOString() })
          .eq('id', campusDialog.data.id);
        if (error) throw error;
        toast.success('Campus updated successfully');
      }
      setCampusDialog({ open: false, mode: 'add', data: null });
      fetchData();
    } catch (err) {
      console.error('Save campus error:', err);
      toast.error('Failed to save campus');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteCampus = async (id: string) => {
    if (!confirm('Are you sure you want to delete this campus?')) return;
    try {
      const { error } = await supabase.from('campuses').delete().eq('id', id);
      if (error) throw error;
      toast.success('Campus deleted');
      fetchData();
    } catch {
      toast.error('Failed to delete campus');
    }
  };

  // Course CRUD
  const openAddCourse = () => {
    setCourseForm({ name: '', description: '', category: '', duration_months: 3, max_students: 30, status: 'active' });
    setCourseDialog({ open: true, mode: 'add', data: null });
  };

  const openEditCourse = (course: Course) => {
    setCourseForm({
      name: course.name,
      description: course.description || '',
      category: course.category || '',
      duration_months: course.duration_months,
      max_students: course.max_students,
      status: course.status,
    });
    setCourseDialog({ open: true, mode: 'edit', data: course });
  };

  const handleSaveCourse = async () => {
    if (!courseForm.name) {
      toast.error('Course name is required');
      return;
    }

    setSaving(true);
    try {
      if (courseDialog.mode === 'add') {
        const { error } = await supabase.from('courses').insert(courseForm);
        if (error) throw error;
        toast.success('Course added successfully');
      } else if (courseDialog.data) {
        const { error } = await supabase
          .from('courses')
          .update(courseForm)
          .eq('id', courseDialog.data.id);
        if (error) throw error;
        toast.success('Course updated successfully');
      }
      setCourseDialog({ open: false, mode: 'add', data: null });
      fetchData();
    } catch (err) {
      console.error('Save course error:', err);
      toast.error('Failed to save course');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteCourse = async (id: string) => {
    if (!confirm('Are you sure you want to delete this course?')) return;
    try {
      const { error } = await supabase.from('courses').delete().eq('id', id);
      if (error) throw error;
      toast.success('Course deleted');
      fetchData();
    } catch {
      toast.error('Cannot delete course - it may have enrolled students');
    }
  };

  // User CRUD
  const openInviteUser = () => {
    setUserForm({ full_name: '', email: '', role: 'staff', campus: '' });
    setUserDialog({ open: true, mode: 'invite', data: null });
  };

  const openEditUser = (user: UserProfile) => {
    setUserForm({
      full_name: user.full_name || '',
      email: user.email || '',
      role: user.role || 'staff',
      campus: user.campus || '',
    });
    setUserDialog({ open: true, mode: 'edit', data: user });
  };

  const handleSaveUser = async () => {
    if (!userForm.email) {
      toast.error('Email is required');
      return;
    }

    setSaving(true);
    try {
      if (userDialog.mode === 'invite') {
        // Create a new profile entry (in production, this would send an invite email)
        const { error } = await supabase.from('profiles').insert({
          full_name: userForm.full_name,
          email: userForm.email,
          role: userForm.role,
          campus: userForm.campus,
        });
        if (error) throw error;
        toast.success('User invited successfully');
      } else if (userDialog.data) {
        const { error } = await supabase
          .from('profiles')
          .update({
            full_name: userForm.full_name,
            email: userForm.email,
            role: userForm.role,
            campus: userForm.campus,
            updated_at: new Date().toISOString(),
          })
          .eq('id', userDialog.data.id);
        if (error) throw error;
        toast.success('User updated successfully');
      }
      setUserDialog({ open: false, mode: 'invite', data: null });
      fetchData();
    } catch (err) {
      console.error('Save user error:', err);
      toast.error('Failed to save user');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteUser = async (id: string) => {
    if (!confirm('Are you sure you want to delete this user?')) return;
    try {
      const { error } = await supabase.from('profiles').delete().eq('id', id);
      if (error) throw error;
      toast.success('User deleted');
      fetchData();
    } catch {
      toast.error('Failed to delete user');
    }
  };

  const filteredCampuses = campuses.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.city.toLowerCase().includes(search.toLowerCase())
  );

  const filteredCourses = courses.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    (c.category || '').toLowerCase().includes(search.toLowerCase())
  );

  const filteredUsers = users.filter(u =>
    (u.full_name || '').toLowerCase().includes(search.toLowerCase()) ||
    (u.email || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground tracking-tight">Administration</h1>
          <p className="text-muted-foreground text-sm mt-0.5">Manage campuses, courses, and system users</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="h-9 pl-9 pr-3 w-48 bg-background border border-input rounded-lg text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-[#67B437]/40"
            />
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 p-1 bg-muted rounded-xl w-fit">
        {([
          { id: 'campuses', label: 'Campuses', icon: Building2, count: campuses.length },
          { id: 'courses', label: 'Courses', icon: GraduationCap, count: courses.length },
          { id: 'users', label: 'Users', icon: Shield, count: users.length },
        ] as const).map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all',
              activeTab === tab.id
                ? 'bg-background text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            <tab.icon className="h-4 w-4" />
            {tab.label}
            <span className={cn(
              'text-xs px-1.5 py-0.5 rounded',
              activeTab === tab.id ? 'bg-[#67B437]/10 text-[#67B437]' : 'bg-muted text-muted-foreground'
            )}>{tab.count}</span>
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-[#67B437]" />
        </div>
      ) : (
        <AnimatePresence mode="wait">
          {/* Campuses Tab */}
          {activeTab === 'campuses' && (
            <motion.section
              key="campuses"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
            >
              <div className="flex items-center justify-end mb-4">
                <button
                  onClick={openAddCampus}
                  className="flex items-center gap-1.5 h-9 px-4 bg-[#67B437] hover:bg-[#4f8c28] text-white text-sm font-medium rounded-lg transition-colors"
                >
                  <Plus className="h-4 w-4" />Add Campus
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {filteredCampuses.map((campus, i) => (
                  <motion.div
                    key={campus.id}
                    custom={i}
                    variants={fadeUp}
                    initial="hidden"
                    animate="visible"
                    className="premium-card p-5 hover:shadow-md transition-all group"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="p-2 bg-[#e8f5dc] dark:bg-[#67B437]/20 rounded-lg">
                        <Building2 className="h-4 w-4 text-[#67B437]" />
                      </div>
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => openEditCampus(campus)}
                          className="h-7 w-7 flex items-center justify-center rounded text-muted-foreground hover:text-[#67B437] hover:bg-[#e8f5dc] dark:hover:bg-[#67B437]/10"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteCampus(campus.id)}
                          className="h-7 w-7 flex items-center justify-center rounded text-muted-foreground hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                    <h3 className="font-semibold text-foreground text-sm leading-tight">{campus.name}</h3>
                    <div className="flex items-center gap-1 mt-1">
                      <MapPin className="h-3 w-3 text-muted-foreground" />
                      <p className="text-xs text-muted-foreground">{campus.city}</p>
                    </div>
                    {campus.phone && (
                      <div className="flex items-center gap-1 mt-1">
                        <Phone className="h-3 w-3 text-muted-foreground" />
                        <p className="text-xs text-muted-foreground">{campus.phone}</p>
                      </div>
                    )}
                    <div className="mt-4 flex items-center justify-between pt-3 border-t border-border">
                      <span className={cn(
                        'text-xs px-2 py-0.5 rounded-full font-medium',
                        campus.status === 'active'
                          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                          : 'bg-slate-100 text-slate-600 dark:bg-slate-800'
                      )}>
                        {campus.status}
                      </span>
                    </div>
                  </motion.div>
                ))}
              </div>
              {filteredCampuses.length === 0 && (
                <div className="text-center py-12 text-muted-foreground">
                  No campuses found
                </div>
              )}
            </motion.section>
          )}

          {/* Courses Tab */}
          {activeTab === 'courses' && (
            <motion.section
              key="courses"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
            >
              <div className="flex items-center justify-end mb-4">
                <button
                  onClick={openAddCourse}
                  className="flex items-center gap-1.5 h-9 px-4 bg-[#67B437] hover:bg-[#4f8c28] text-white text-sm font-medium rounded-lg transition-colors"
                >
                  <Plus className="h-4 w-4" />Add Course
                </button>
              </div>
              <div className="premium-card overflow-hidden">
                <div className="divide-y divide-border">
                  {filteredCourses.map((course, i) => (
                    <motion.div
                      key={course.id}
                      custom={i}
                      variants={fadeUp}
                      initial="hidden"
                      animate="visible"
                      className="flex items-center gap-4 px-5 py-4 hover:bg-muted/30 transition-colors group"
                    >
                      <div className="w-10 h-10 rounded-lg bg-[#e8f5dc] dark:bg-[#67B437]/20 flex items-center justify-center shrink-0">
                        <BookOpen className="h-5 w-5 text-[#67B437]" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-foreground">{course.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {course.category && <>{course.category} &middot; </>}
                          {course.duration_months} months &middot; Max {course.max_students} students
                        </p>
                        {course.description && (
                          <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{course.description}</p>
                        )}
                      </div>
                      <span className={cn(
                        'text-xs px-2.5 py-1 rounded-full font-medium shrink-0',
                        course.status === 'active'
                          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                          : 'bg-slate-100 text-slate-600 dark:bg-slate-800'
                      )}>
                        {course.status}
                      </span>
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => openEditCourse(course)}
                          className="h-8 w-8 flex items-center justify-center rounded text-muted-foreground hover:text-[#67B437] hover:bg-[#e8f5dc] dark:hover:bg-[#67B437]/10"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteCourse(course.id)}
                          className="h-8 w-8 flex items-center justify-center rounded text-muted-foreground hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
              {filteredCourses.length === 0 && (
                <div className="text-center py-12 text-muted-foreground">
                  No courses found
                </div>
              )}
            </motion.section>
          )}

          {/* Users Tab */}
          {activeTab === 'users' && (
            <motion.section
              key="users"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
            >
              <div className="flex items-center justify-end mb-4">
                <button
                  onClick={openInviteUser}
                  className="flex items-center gap-1.5 h-9 px-4 bg-[#67B437] hover:bg-[#4f8c28] text-white text-sm font-medium rounded-lg transition-colors"
                >
                  <UserPlus className="h-4 w-4" />Invite User
                </button>
              </div>
              <div className="premium-card overflow-hidden">
                <div className="divide-y divide-border">
                  {filteredUsers.map((user, i) => (
                    <motion.div
                      key={user.id}
                      custom={i}
                      variants={fadeUp}
                      initial="hidden"
                      animate="visible"
                      className="flex items-center gap-4 px-5 py-4 hover:bg-muted/30 transition-colors group"
                    >
                      {user.avatar_url ? (
                        <img src={user.avatar_url} alt="" className="w-10 h-10 rounded-full object-cover" />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-[#67B437] flex items-center justify-center text-white font-bold text-sm shrink-0">
                          {(user.full_name || 'U').charAt(0).toUpperCase()}
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-foreground">{user.full_name || 'Unnamed User'}</p>
                        <p className="text-sm text-muted-foreground">{user.email}</p>
                        {user.campus && (
                          <p className="text-xs text-muted-foreground mt-0.5">{user.campus}</p>
                        )}
                      </div>
                      <span className={cn(
                        'text-xs px-2.5 py-1 rounded-full font-medium shrink-0',
                        user.role === 'admin' ? 'bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300' :
                        user.role === 'receptionist' ? 'bg-violet-50 text-violet-700 dark:bg-violet-950' :
                        'bg-slate-100 text-slate-600 dark:bg-slate-800'
                      )}>
                        {(user.role || 'staff').toUpperCase()}
                      </span>
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => openEditUser(user)}
                          className="h-8 w-8 flex items-center justify-center rounded text-muted-foreground hover:text-[#67B437] hover:bg-[#e8f5dc] dark:hover:bg-[#67B437]/10"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteUser(user.id)}
                          className="h-8 w-8 flex items-center justify-center rounded text-muted-foreground hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
              {filteredUsers.length === 0 && (
                <div className="text-center py-12 text-muted-foreground">
                  No users found
                </div>
              )}
            </motion.section>
          )}
        </AnimatePresence>
      )}

      {/* Campus Dialog */}
      <AnimatePresence>
        {campusDialog.open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
            onClick={() => setCampusDialog({ open: false, mode: 'add', data: null })}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={e => e.stopPropagation()}
              className="bg-background border border-border rounded-xl shadow-xl w-full max-w-md p-6"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-lg">{campusDialog.mode === 'add' ? 'Add Campus' : 'Edit Campus'}</h3>
                <button
                  onClick={() => setCampusDialog({ open: false, mode: 'add', data: null })}
                  className="h-8 w-8 flex items-center justify-center rounded text-muted-foreground hover:text-foreground hover:bg-muted"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Campus Name *</label>
                  <input
                    type="text"
                    value={campusForm.name}
                    onChange={e => setCampusForm(prev => ({ ...prev, name: e.target.value }))}
                    className="input-field h-9"
                    placeholder="e.g., Saylani Karachi Campus"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1.5 block">City *</label>
                  <input
                    type="text"
                    value={campusForm.city}
                    onChange={e => setCampusForm(prev => ({ ...prev, city: e.target.value }))}
                    className="input-field h-9"
                    placeholder="e.g., Karachi"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Address</label>
                  <input
                    type="text"
                    value={campusForm.address}
                    onChange={e => setCampusForm(prev => ({ ...prev, address: e.target.value }))}
                    className="input-field h-9"
                    placeholder="Full address"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Phone</label>
                    <input
                      type="tel"
                      value={campusForm.phone}
                      onChange={e => setCampusForm(prev => ({ ...prev, phone: e.target.value }))}
                      className="input-field h-9"
                      placeholder="021-1234567"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Email</label>
                    <input
                      type="email"
                      value={campusForm.email}
                      onChange={e => setCampusForm(prev => ({ ...prev, email: e.target.value }))}
                      className="input-field h-9"
                      placeholder="campus@saylani.org"
                    />
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-end gap-3 mt-6">
                <button
                  onClick={() => setCampusDialog({ open: false, mode: 'add', data: null })}
                  className="h-9 px-4 border border-border text-muted-foreground hover:text-foreground hover:bg-muted text-sm font-medium rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveCampus}
                  disabled={saving}
                  className="h-9 px-5 bg-[#67B437] hover:bg-[#4f8c28] disabled:opacity-50 text-white text-sm font-medium rounded-lg transition-colors flex items-center gap-2"
                >
                  {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                  {campusDialog.mode === 'add' ? 'Add Campus' : 'Save Changes'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Course Dialog */}
      <AnimatePresence>
        {courseDialog.open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
            onClick={() => setCourseDialog({ open: false, mode: 'add', data: null })}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={e => e.stopPropagation()}
              className="bg-background border border-border rounded-xl shadow-xl w-full max-w-md p-6"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-lg">{courseDialog.mode === 'add' ? 'Add Course' : 'Edit Course'}</h3>
                <button
                  onClick={() => setCourseDialog({ open: false, mode: 'add', data: null })}
                  className="h-8 w-8 flex items-center justify-center rounded text-muted-foreground hover:text-foreground hover:bg-muted"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Course Name *</label>
                  <input
                    type="text"
                    value={courseForm.name}
                    onChange={e => setCourseForm(prev => ({ ...prev, name: e.target.value }))}
                    className="input-field h-9"
                    placeholder="e.g., Web Development"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Description</label>
                  <textarea
                    value={courseForm.description}
                    onChange={e => setCourseForm(prev => ({ ...prev, description: e.target.value }))}
                    rows={2}
                    className="w-full px-3 py-2 bg-background border border-input rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-[#67B437]/40"
                    placeholder="Course description..."
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Category</label>
                  <input
                    type="text"
                    value={courseForm.category}
                    onChange={e => setCourseForm(prev => ({ ...prev, category: e.target.value }))}
                    className="input-field h-9"
                    placeholder="e.g., IT, Vocational"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Duration (months)</label>
                    <input
                      type="number"
                      value={courseForm.duration_months}
                      onChange={e => setCourseForm(prev => ({ ...prev, duration_months: parseInt(e.target.value) || 3 }))}
                      className="input-field h-9"
                      min={1}
                      max={24}
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Max Students</label>
                    <input
                      type="number"
                      value={courseForm.max_students}
                      onChange={e => setCourseForm(prev => ({ ...prev, max_students: parseInt(e.target.value) || 30 }))}
                      className="input-field h-9"
                      min={1}
                      max={100}
                    />
                  </div>
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Status</label>
                  <select
                    value={courseForm.status}
                    onChange={e => setCourseForm(prev => ({ ...prev, status: e.target.value }))}
                    className="input-field h-9"
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
              </div>
              <div className="flex items-center justify-end gap-3 mt-6">
                <button
                  onClick={() => setCourseDialog({ open: false, mode: 'add', data: null })}
                  className="h-9 px-4 border border-border text-muted-foreground hover:text-foreground hover:bg-muted text-sm font-medium rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveCourse}
                  disabled={saving}
                  className="h-9 px-5 bg-[#67B437] hover:bg-[#4f8c28] disabled:opacity-50 text-white text-sm font-medium rounded-lg transition-colors flex items-center gap-2"
                >
                  {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                  {courseDialog.mode === 'add' ? 'Add Course' : 'Save Changes'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* User Dialog */}
      <AnimatePresence>
        {userDialog.open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
            onClick={() => setUserDialog({ open: false, mode: 'invite', data: null })}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={e => e.stopPropagation()}
              className="bg-background border border-border rounded-xl shadow-xl w-full max-w-md p-6"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-lg">{userDialog.mode === 'invite' ? 'Invite User' : 'Edit User'}</h3>
                <button
                  onClick={() => setUserDialog({ open: false, mode: 'invite', data: null })}
                  className="h-8 w-8 flex items-center justify-center rounded text-muted-foreground hover:text-foreground hover:bg-muted"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Full Name</label>
                  <input
                    type="text"
                    value={userForm.full_name}
                    onChange={e => setUserForm(prev => ({ ...prev, full_name: e.target.value }))}
                    className="input-field h-9"
                    placeholder="e.g., John Doe"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Email *</label>
                  <input
                    type="email"
                    value={userForm.email}
                    onChange={e => setUserForm(prev => ({ ...prev, email: e.target.value }))}
                    className="input-field h-9"
                    placeholder="email@saylani.org"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Role</label>
                  <select
                    value={userForm.role}
                    onChange={e => setUserForm(prev => ({ ...prev, role: e.target.value }))}
                    className="input-field h-9"
                  >
                    <option value="staff">Staff</option>
                    <option value="receptionist">Receptionist</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Campus</label>
                  <select
                    value={userForm.campus}
                    onChange={e => setUserForm(prev => ({ ...prev, campus: e.target.value }))}
                    className="input-field h-9"
                  >
                    <option value="">All Campuses</option>
                    {campuses.map(c => (
                      <option key={c.id} value={c.name}>{c.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="flex items-center justify-end gap-3 mt-6">
                <button
                  onClick={() => setUserDialog({ open: false, mode: 'invite', data: null })}
                  className="h-9 px-4 border border-border text-muted-foreground hover:text-foreground hover:bg-muted text-sm font-medium rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveUser}
                  disabled={saving}
                  className="h-9 px-5 bg-[#67B437] hover:bg-[#4f8c28] disabled:opacity-50 text-white text-sm font-medium rounded-lg transition-colors flex items-center gap-2"
                >
                  {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                  {userDialog.mode === 'invite' ? 'Send Invite' : 'Save Changes'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
