'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Settings, Bell, Mail, Save, AlertCircle, Loader2,
  Globe, Shield, Database
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { supabase } from '@/lib/supabase';

interface Setting {
  key: string;
  value: string;
  category: string;
}

const sections = [
  {
    id: 'general',
    title: 'General Settings',
    icon: Globe,
    fields: [
      { key: 'org_name', label: 'Organization Name', type: 'text' },
      { key: 'timezone', label: 'Timezone', type: 'select', options: ['Asia/Karachi', 'UTC', 'America/New_York', 'Europe/London'] },
      { key: 'language', label: 'Language', type: 'select', options: ['English', 'Urdu'] },
      { key: 'date_format', label: 'Date Format', type: 'select', options: ['YYYY-MM-DD', 'DD/MM/YYYY', 'MM/DD/YYYY'] },
    ],
  },
  {
    id: 'attendance',
    title: 'Attendance Settings',
    icon: Bell,
    fields: [
      { key: 'min_attendance', label: 'Minimum Attendance %', type: 'number' },
      { key: 'late_threshold', label: 'Late Threshold (minutes)', type: 'number' },
      { key: 'allow_self_request', label: 'Allow Self-Service Requests', type: 'select', options: ['true', 'false'] },
    ],
  },
  {
    id: 'email',
    title: 'Email & Notifications',
    icon: Mail,
    fields: [
      { key: 'smtp_host', label: 'SMTP Host', type: 'text' },
      { key: 'smtp_port', label: 'SMTP Port', type: 'number' },
      { key: 'from_email', label: 'From Email', type: 'email' },
    ],
  },
];

export default function SettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [values, setValues] = useState<Record<string, string>>({});
  const [hasChanges, setHasChanges] = useState(false);
  const [initialValues, setInitialValues] = useState<Record<string, string>>({});

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const { data, error } = await supabase
        .from('system_settings')
        .select('*');

      if (error) throw error;

      const settingsMap: Record<string, string> = {};
      (data || []).forEach((s: Setting) => {
        settingsMap[s.key] = s.value || '';
      });

      // Set defaults for missing settings
      sections.forEach(section => {
        section.fields.forEach(field => {
          if (!(field.key in settingsMap)) {
            settingsMap[field.key] = field.type === 'number' ? '0' : '';
          }
        });
      });

      setValues(settingsMap);
      setInitialValues({ ...settingsMap });
    } catch (err) {
      console.error('Fetch settings error:', err);
      toast.error('Failed to load settings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const changed = Object.keys(values).some(key => values[key] !== initialValues[key]);
    setHasChanges(changed);
  }, [values, initialValues]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const updates = Object.entries(values).map(([key, value]) => ({
        key,
        value,
        category: sections.find(s => s.fields.some(f => f.key === key))?.id || 'general',
      }));

      for (const update of updates) {
        const { error } = await supabase
          .from('system_settings')
          .upsert(
            { key: update.key, value: update.value, category: update.category, updated_at: new Date().toISOString() },
            { onConflict: 'key' }
          );
        if (error) throw error;
      }

      setInitialValues({ ...values });
      setHasChanges(false);
      toast.success('Settings saved successfully');
    } catch (err) {
      console.error('Save error:', err);
      toast.error('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="h-8 w-8 animate-spin text-[#67B437]" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground tracking-tight">Settings</h1>
          <p className="text-muted-foreground text-sm mt-0.5">Configure system-wide preferences</p>
        </div>
        <button
          onClick={handleSave}
          disabled={saving || !hasChanges}
          className={cn(
            'flex items-center gap-2 h-9 px-4 text-white text-sm font-medium rounded-lg transition-colors',
            hasChanges ? 'bg-[#67B437] hover:bg-[#4f8c28]' : 'bg-muted-foreground/30 cursor-not-allowed'
          )}
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </div>

      {/* Warning banner */}
      <div className="flex items-start gap-3 p-4 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-xl">
        <AlertCircle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
        <p className="text-sm text-amber-700 dark:text-amber-300">
          Changes to these settings affect the entire system. Review carefully before saving.
        </p>
      </div>

      {hasChanges && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-2 p-3 bg-[#e8f5dc] border border-[#67B437]/30 rounded-lg"
        >
          <AlertCircle className="h-4 w-4 text-[#67B437]" />
          <p className="text-sm text-[#4f8c28]">You have unsaved changes</p>
        </motion.div>
      )}

      <div className="space-y-5">
        {sections.map((section, si) => (
          <motion.div
            key={section.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: si * 0.08 }}
            className="premium-card p-6"
          >
            <h3 className="font-semibold text-foreground mb-5 flex items-center gap-2">
              <section.icon className="h-4 w-4 text-muted-foreground" />
              {section.title}
            </h3>
            <div className="space-y-4">
              {section.fields.map(field => (
                <div key={field.key} className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-6 items-center">
                  <label className="text-sm font-medium text-foreground">{field.label}</label>
                  {field.type === 'select' ? (
                    <select
                      value={values[field.key] || ''}
                      onChange={e => setValues(prev => ({ ...prev, [field.key]: e.target.value }))}
                      className="input-field h-9"
                    >
                      {field.options?.map(opt => (
                        <option key={opt} value={opt}>
                          {field.key === 'allow_self_request' ? (opt === 'true' ? 'Yes' : 'No') : opt}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type={field.type}
                      value={values[field.key] || ''}
                      onChange={e => setValues(prev => ({ ...prev, [field.key]: e.target.value }))}
                      className="input-field h-9"
                      placeholder={`Enter ${field.label.toLowerCase()}`}
                    />
                  )}
                </div>
              ))}
            </div>
          </motion.div>
        ))}

        {/* Danger zone */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="premium-card p-6 border-red-200 dark:border-red-900"
        >
          <h3 className="font-semibold text-red-600 mb-4 flex items-center gap-2">
            <Shield className="h-4 w-4" />Danger Zone
          </h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-red-50 dark:bg-red-950/20 rounded-lg border border-red-100 dark:border-red-900">
              <div>
                <p className="text-sm font-medium text-foreground">Export All Data</p>
                <p className="text-xs text-muted-foreground mt-0.5">Download all system data as a backup</p>
              </div>
              <button
                onClick={() => toast.info('Data export feature coming soon')}
                className="h-8 px-3 bg-[#67B437] hover:bg-[#4f8c28] text-white text-xs font-medium rounded-lg transition-colors"
              >
                Export
              </button>
            </div>
            <div className="flex items-center justify-between p-3 bg-red-50 dark:bg-red-950/20 rounded-lg border border-red-100 dark:border-red-900">
              <div>
                <p className="text-sm font-medium text-foreground">Reset Attendance Records</p>
                <p className="text-xs text-muted-foreground mt-0.5">This action cannot be undone</p>
              </div>
              <button
                onClick={() => toast.error('This action requires super admin privileges')}
                className="h-8 px-3 border border-red-300 dark:border-red-700 text-red-600 hover:bg-red-100 dark:hover:bg-red-950 text-xs font-medium rounded-lg transition-colors"
              >
                Reset
              </button>
            </div>
            <div className="flex items-center justify-between p-3 bg-red-50 dark:bg-red-950/20 rounded-lg border border-red-100 dark:border-red-900">
              <div>
                <p className="text-sm font-medium text-foreground">Delete All Student Data</p>
                <p className="text-xs text-muted-foreground mt-0.5">Permanently removes all student records</p>
              </div>
              <button
                onClick={() => toast.error('This action requires super admin privileges')}
                className="h-8 px-3 border border-red-300 dark:border-red-700 text-red-600 hover:bg-red-100 dark:hover:bg-red-950 text-xs font-medium rounded-lg transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
