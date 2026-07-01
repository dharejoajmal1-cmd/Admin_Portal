'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useTheme } from 'next-themes';
import {
  User, MapPin, Shield, Lock,
  Bell, Monitor, Camera, Save, Loader2,
  Eye, EyeOff, CheckCircle, Laptop, Trash2, Sun, Moon
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { supabase } from '@/lib/supabase';

const tabs = [
  { id: 'personal', label: 'Personal Info', icon: User },
  { id: 'security', label: 'Security', icon: Shield },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'appearance', label: 'Appearance', icon: Monitor },
];

const permissions = [
  { name: 'ATTENDANCE_VIEW', perms: ['READ', 'WRITE'] },
  { name: 'ATTENDANCE_MARK', perms: ['READ', 'UPDATE', 'WRITE'] },
  { name: 'ATTENDANCE_ADD_MULTI', perms: ['READ', 'WRITE', 'UPDATE'] },
  { name: 'STUDENT', perms: ['READ', 'WRITE', 'UPDATE'] },
  { name: 'TRAINER', perms: ['READ'] },
  { name: 'TRAINER_ATTENDANCE_MARK', perms: ['READ', 'WRITE', 'UPDATE'] },
  { name: 'TRAINER_ATTENDANCE_VIEW', perms: ['READ', 'WRITE'] },
];

const permColor: Record<string, string> = {
  READ: 'bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300',
  WRITE: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300',
  UPDATE: 'bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300',
  DELETE: 'bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300',
};

interface Profile {
  id: string;
  full_name: string;
  email: string;
  phone?: string;
  country?: string;
  city?: string;
  campus?: string;
  bio?: string;
  role?: string;
  avatar_url?: string;
  cover_url?: string;
}

async function uploadImage(file: File, profileId: string, type: 'avatar' | 'cover'): Promise<string> {
  const fileExt = file.name.split('.').pop()?.toLowerCase() || 'jpg';
  const fileName = `${profileId}/${type}-${Date.now()}.${fileExt}`;

  const { error: uploadError } = await supabase.storage
    .from('avatars')
    .upload(fileName, file, { upsert: true, contentType: file.type });

  if (uploadError) throw uploadError;

  const { data } = supabase.storage.from('avatars').getPublicUrl(fileName);
  return data.publicUrl;
}

async function deleteImage(url: string) {
  try {
    const path = url.split('/avatars/').pop();
    if (path) {
      await supabase.storage.from('avatars').remove([path]);
    }
  } catch {
    // Silently fail — the DB record will be cleared regardless
  }
}

export default function ProfilePage() {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [activeTab, setActiveTab] = useState('personal');
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState<'avatar' | 'cover' | null>(null);
  const [showNewPw, setShowNewPw] = useState(false);
  const [mounted, setMounted] = useState(false);

  const avatarInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);

  const [profile, setProfile] = useState<Profile>({
    id: '',
    full_name: '',
    email: '',
    phone: '',
    country: 'Pakistan',
    city: '',
    campus: '',
    bio: '',
    role: 'staff',
    avatar_url: '',
    cover_url: '',
  });

  const [passwords, setPasswords] = useState({ new: '', confirm: '' });

  const [notifications, setNotifications] = useState({
    newRegistration: true,
    attendanceRequest: true,
    bulkAttendance: false,
    weeklyReport: true,
    systemAlerts: true,
  });

  useEffect(() => { setMounted(true); }, []);

  const fetchProfile = useCallback(async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .maybeSingle();

      if (data) {
        setProfile({
          id: data.id,
          full_name: data.full_name || '',
          email: data.email || user.email || '',
          phone: data.phone || '',
          country: data.country || 'Pakistan',
          city: data.city || '',
          campus: data.campus || '',
          bio: data.bio || '',
          role: data.role || 'staff',
          avatar_url: data.avatar_url || '',
          cover_url: data.cover_url || '',
        });
      } else {
        setProfile(prev => ({ ...prev, id: user.id, email: user.email || '' }));
      }
    } catch (err) {
      console.error('Error fetching profile:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchProfile(); }, [fetchProfile]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: 'avatar' | 'cover') => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!profile.id) {
      toast.error('Profile not loaded yet, please wait');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be less than 5MB');
      return;
    }

    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      toast.error('Only JPEG, PNG, GIF, or WebP images allowed');
      return;
    }

    // Create local preview immediately
    const localPreviewUrl = URL.createObjectURL(file);
    const field = type === 'avatar' ? 'avatar_url' : 'cover_url';
    setProfile(prev => ({ ...prev, [field]: localPreviewUrl }));

    setUploading(type);
    try {
      const publicUrl = await uploadImage(file, profile.id, type);

      const { error: updateError } = await supabase
        .from('profiles')
        .upsert({ id: profile.id, [field]: publicUrl, updated_at: new Date().toISOString() });

      if (updateError) throw updateError;

      // Replace local blob with real URL
      URL.revokeObjectURL(localPreviewUrl);
      setProfile(prev => ({ ...prev, [field]: publicUrl }));
      toast.success(`${type === 'avatar' ? 'Avatar' : 'Banner'} updated successfully`);
    } catch (err) {
      console.error('Upload error:', err);
      URL.revokeObjectURL(localPreviewUrl);
      // Revert preview
      setProfile(prev => ({ ...prev, [field]: '' }));
      toast.error('Upload failed. Please try again.');
    } finally {
      setUploading(null);
      // Reset the input
      e.target.value = '';
    }
  };

  const handleDeleteImage = async (type: 'avatar' | 'cover') => {
    const field = type === 'avatar' ? 'avatar_url' : 'cover_url';
    const currentUrl = type === 'avatar' ? profile.avatar_url : profile.cover_url;

    if (!currentUrl) return;

    try {
      if (currentUrl.startsWith('http')) {
        await deleteImage(currentUrl);
      }

      const { error } = await supabase
        .from('profiles')
        .update({ [field]: null, updated_at: new Date().toISOString() })
        .eq('id', profile.id);

      if (error) throw error;

      setProfile(prev => ({ ...prev, [field]: '' }));
      toast.success(`${type === 'avatar' ? 'Avatar' : 'Banner'} removed`);
    } catch (err) {
      console.error('Delete error:', err);
      toast.error('Failed to remove image');
    }
  };

  const handleSave = async () => {
    if (!profile.id) return;
    setSaving(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .upsert({
          id: profile.id,
          full_name: profile.full_name,
          email: profile.email,
          phone: profile.phone,
          country: profile.country,
          city: profile.city,
          campus: profile.campus,
          bio: profile.bio,
          updated_at: new Date().toISOString(),
        });

      if (error) throw error;
      toast.success('Profile updated successfully');
    } catch (err) {
      console.error('Save error:', err);
      toast.error('Failed to save profile');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async () => {
    if (!passwords.new || passwords.new.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    if (passwords.new !== passwords.confirm) {
      toast.error('Passwords do not match');
      return;
    }

    try {
      const { error } = await supabase.auth.updateUser({ password: passwords.new });
      if (error) throw error;
      toast.success('Password updated successfully');
      setPasswords({ new: '', confirm: '' });
    } catch (err) {
      console.error('Password error:', err);
      toast.error('Failed to update password');
    }
  };

  const initials = profile.full_name
    ? profile.full_name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : 'A';

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="h-8 w-8 animate-spin text-[#67B437]" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-foreground tracking-tight">Profile</h1>
        <p className="text-muted-foreground text-sm mt-0.5">Manage your account and preferences</p>
      </div>

      {/* Cover + Avatar */}
      <div className="premium-card overflow-hidden">
        {/* Cover */}
        <div
          className="h-36 relative bg-cover bg-center group/cover"
          style={{
            backgroundColor: '#67B437',
            backgroundImage: profile.cover_url ? `url(${profile.cover_url})` : `linear-gradient(135deg, #67B437 0%, #4f8c28 100%)`,
          }}
        >
          <div className="absolute inset-0 bg-black/0 group-hover/cover:bg-black/20 transition-colors" />
          <div className="absolute bottom-2 right-2 flex items-center gap-1.5">
            {profile.cover_url && (
              <button
                onClick={() => handleDeleteImage('cover')}
                className="h-7 w-7 bg-black/40 hover:bg-red-500/80 text-white rounded-lg flex items-center justify-center transition-colors opacity-0 group-hover/cover:opacity-100"
                title="Remove banner"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            )}
            <button
              onClick={() => coverInputRef.current?.click()}
              disabled={uploading === 'cover'}
              className="h-7 px-2.5 bg-black/40 hover:bg-black/60 text-white rounded-lg flex items-center justify-center gap-1.5 transition-colors opacity-0 group-hover/cover:opacity-100 text-xs font-medium disabled:opacity-50"
              title="Change banner"
            >
              {uploading === 'cover' ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Camera className="h-3.5 w-3.5" />
              )}
              {uploading === 'cover' ? 'Uploading...' : 'Change banner'}
            </button>
          </div>
          <input
            ref={coverInputRef}
            type="file"
            accept="image/jpeg,image/png,image/gif,image/webp"
            className="hidden"
            onChange={(e) => handleImageUpload(e, 'cover')}
          />
        </div>

        {/* Avatar + save button */}
        <div className="px-6 pb-5">
          <div className="flex items-end justify-between -mt-10 mb-4">
            <div className="relative group/avatar">
              {profile.avatar_url ? (
                <img
                  src={profile.avatar_url}
                  alt="Avatar"
                  className="w-20 h-20 rounded-2xl object-cover border-4 border-background shadow-xl"
                />
              ) : (
                <div className="w-20 h-20 rounded-2xl bg-[#67B437] border-4 border-background flex items-center justify-center text-2xl font-bold text-white shadow-xl">
                  {initials}
                </div>
              )}
              <div className="absolute inset-0 rounded-2xl bg-black/0 group-hover/avatar:bg-black/30 transition-colors flex items-center justify-center gap-1">
                <button
                  onClick={() => avatarInputRef.current?.click()}
                  disabled={uploading === 'avatar'}
                  className="opacity-0 group-hover/avatar:opacity-100 transition-opacity h-7 w-7 bg-white/20 hover:bg-white/40 text-white rounded-lg flex items-center justify-center"
                  title="Change photo"
                >
                  {uploading === 'avatar' ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Camera className="h-3.5 w-3.5" />
                  )}
                </button>
                {profile.avatar_url && (
                  <button
                    onClick={() => handleDeleteImage('avatar')}
                    className="opacity-0 group-hover/avatar:opacity-100 transition-opacity h-7 w-7 bg-red-500/60 hover:bg-red-500/80 text-white rounded-lg flex items-center justify-center"
                    title="Remove photo"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
              <input
                ref={avatarInputRef}
                type="file"
                accept="image/jpeg,image/png,image/gif,image/webp"
                className="hidden"
                onChange={(e) => handleImageUpload(e, 'avatar')}
              />
            </div>
            <button
              onClick={handleSave}
              disabled={saving}
              className="flex items-center gap-2 h-9 px-4 bg-[#67B437] hover:bg-[#4f8c28] disabled:opacity-60 text-white text-xs font-medium rounded-lg transition-colors shadow-sm"
            >
              {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
              {saving ? 'Saving...' : 'Save changes'}
            </button>
          </div>
          <div>
            <p className="font-bold text-foreground text-lg">{profile.full_name || 'Admin User'}</p>
            <p className="text-muted-foreground text-sm">{profile.email}</p>
            <div className="flex items-center gap-2 mt-1.5 flex-wrap">
              <span className="badge-status bg-[#e8f5dc] text-[#4f8c28] dark:bg-[#67B437]/20 dark:text-[#67B437]">
                {(profile.role || 'STAFF').toUpperCase()}
              </span>
              {profile.campus && (
                <span className="flex items-center gap-1 text-xs text-muted-foreground">
                  <MapPin className="h-3 w-3" />{profile.campus}
                </span>
              )}
            </div>
            <p className="text-[11px] text-muted-foreground mt-1.5">
              Hover over the avatar or banner to change/remove image
            </p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 p-1 bg-muted rounded-xl w-fit overflow-x-auto">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              'flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all whitespace-nowrap',
              activeTab === tab.id ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
            )}
          >
            <tab.icon className="h-3.5 w-3.5" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <motion.div
        key={activeTab}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
      >
        {activeTab === 'personal' && (
          <div className="space-y-5">
            <div className="premium-card p-6">
              <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                <User className="h-4 w-4 text-muted-foreground" />Personal Information
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  { label: 'Full Name', key: 'full_name', type: 'text' },
                  { label: 'Email Address', key: 'email', type: 'email' },
                  { label: 'Phone Number', key: 'phone', type: 'tel' },
                  { label: 'City', key: 'city', type: 'text' },
                  { label: 'Country', key: 'country', type: 'text' },
                  { label: 'Campus', key: 'campus', type: 'text' },
                ].map(field => (
                  <div key={field.key}>
                    <label className="text-xs font-medium text-muted-foreground mb-1.5 block">{field.label}</label>
                    <input
                      type={field.type}
                      value={(profile[field.key as keyof Profile] || '') as string}
                      onChange={e => setProfile(prev => ({ ...prev, [field.key]: e.target.value }))}
                      className="input-field h-9"
                    />
                  </div>
                ))}
                <div className="sm:col-span-2">
                  <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Bio</label>
                  <textarea
                    value={profile.bio || ''}
                    onChange={e => setProfile(prev => ({ ...prev, bio: e.target.value }))}
                    rows={3}
                    className="w-full px-3 py-2 bg-background border border-input rounded-lg text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none transition-colors"
                  />
                </div>
              </div>
            </div>

            <div className="premium-card p-6">
              <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                <Shield className="h-4 w-4 text-muted-foreground" />Permissions
              </h3>
              <div className="space-y-3">
                {permissions.map(perm => (
                  <div key={perm.name} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                    <p className="text-xs font-mono font-medium text-muted-foreground">{perm.name}</p>
                    <div className="flex items-center gap-1.5">
                      {perm.perms.map(p => (
                        <span key={p} className={cn('text-[10px] font-bold px-2 py-0.5 rounded border border-current/20', permColor[p])}>
                          {p}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'security' && (
          <div className="space-y-5">
            <div className="premium-card p-6">
              <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                <Lock className="h-4 w-4 text-muted-foreground" />Change Password
              </h3>
              <div className="space-y-4 max-w-sm">
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1.5 block">New Password</label>
                  <div className="relative">
                    <input
                      type={showNewPw ? 'text' : 'password'}
                      value={passwords.new}
                      onChange={e => setPasswords(prev => ({ ...prev, new: e.target.value }))}
                      placeholder="Min 6 characters"
                      className="input-field h-9 pr-10"
                    />
                    <button
                      onClick={() => setShowNewPw(o => !o)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {showNewPw ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Confirm New Password</label>
                  <input
                    type="password"
                    value={passwords.confirm}
                    onChange={e => setPasswords(prev => ({ ...prev, confirm: e.target.value }))}
                    placeholder="••••••••"
                    className="input-field h-9"
                  />
                </div>
                <button
                  onClick={handlePasswordChange}
                  disabled={!passwords.new || !passwords.confirm}
                  className="h-9 px-5 bg-[#67B437] hover:bg-[#4f8c28] disabled:opacity-50 text-white text-sm font-medium rounded-lg transition-colors"
                >
                  Update Password
                </button>
              </div>
            </div>

            <div className="premium-card p-6">
              <h3 className="font-semibold text-foreground mb-4">Active Sessions</h3>
              <div className="flex items-center gap-4 p-3 bg-muted/50 rounded-lg">
                <div className="p-2 bg-background rounded-lg border border-border">
                  <Laptop className="h-4 w-4 text-muted-foreground" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground">Current Session</p>
                  <p className="text-xs text-muted-foreground">Active now</p>
                </div>
                <span className="flex items-center gap-1 text-xs text-emerald-600 font-medium">
                  <CheckCircle className="h-3 w-3" />Current
                </span>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'notifications' && (
          <div className="premium-card p-6">
            <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
              <Bell className="h-4 w-4 text-muted-foreground" />Notification Preferences
            </h3>
            <div className="space-y-4">
              {Object.entries({
                newRegistration: 'New student registrations',
                attendanceRequest: 'Attendance requests',
                bulkAttendance: 'Bulk attendance completions',
                weeklyReport: 'Weekly performance reports',
                systemAlerts: 'System alerts and updates',
              }).map(([key, label]) => (
                <div key={key} className="flex items-center justify-between py-3 border-b border-border last:border-0">
                  <div>
                    <p className="text-sm font-medium text-foreground">{label}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">Receive email and in-app notifications</p>
                  </div>
                  <button
                    onClick={() => setNotifications(prev => ({ ...prev, [key]: !prev[key as keyof typeof notifications] }))}
                    className={cn(
                      'relative inline-flex h-5 w-9 items-center rounded-full transition-colors',
                      notifications[key as keyof typeof notifications] ? 'bg-[#67B437]' : 'bg-muted-foreground/30'
                    )}
                  >
                    <span className={cn(
                      'inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform',
                      notifications[key as keyof typeof notifications] ? 'translate-x-[18px]' : 'translate-x-0.5'
                    )} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'appearance' && mounted && (
          <div className="premium-card p-6">
            <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
              <Monitor className="h-4 w-4 text-muted-foreground" />Appearance
            </h3>
            <div>
              <p className="text-sm font-medium text-foreground mb-3">Theme</p>
              <div className="flex items-center gap-3">
                {/* Light Mode */}
                <button
                  onClick={() => setTheme('light')}
                  className={cn(
                    'flex items-center gap-3 px-5 py-3.5 rounded-xl border-2 transition-all min-w-[140px]',
                    theme === 'light'
                      ? 'border-[#67B437] bg-[#e8f5dc] dark:bg-[#67B437]/10'
                      : 'border-border hover:border-[#67B437]/40 hover:bg-muted'
                  )}
                >
                  <div className="w-9 h-9 rounded-lg bg-white shadow-sm border border-slate-200 flex items-center justify-center shrink-0">
                    <Sun className="h-4.5 w-4.5 text-amber-500" />
                  </div>
                  <div className="text-left">
                    <p className={cn('text-sm font-semibold', theme === 'light' ? 'text-[#4f8c28]' : 'text-foreground')}>
                      Light
                    </p>
                    <p className="text-xs text-muted-foreground">Bright interface</p>
                  </div>
                  {theme === 'light' && (
                    <CheckCircle className="h-4 w-4 text-[#67B437] ml-auto shrink-0" />
                  )}
                </button>

                {/* Dark Mode */}
                <button
                  onClick={() => setTheme('dark')}
                  className={cn(
                    'flex items-center gap-3 px-5 py-3.5 rounded-xl border-2 transition-all min-w-[140px]',
                    theme === 'dark'
                      ? 'border-[#67B437] bg-[#67B437]/10'
                      : 'border-border hover:border-[#67B437]/40 hover:bg-muted'
                  )}
                >
                  <div className="w-9 h-9 rounded-lg bg-slate-900 shadow-sm border border-slate-700 flex items-center justify-center shrink-0">
                    <Moon className="h-4 w-4 text-blue-400" />
                  </div>
                  <div className="text-left">
                    <p className={cn('text-sm font-semibold', theme === 'dark' ? 'text-[#67B437]' : 'text-foreground')}>
                      Dark
                    </p>
                    <p className="text-xs text-muted-foreground">Dark interface</p>
                  </div>
                  {theme === 'dark' && (
                    <CheckCircle className="h-4 w-4 text-[#67B437] ml-auto shrink-0" />
                  )}
                </button>
              </div>
              <p className="text-xs text-muted-foreground mt-3">
                Active: <span className="font-medium capitalize">{resolvedTheme}</span> mode
              </p>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
