'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, EyeOff, Loader2, ArrowRight, LogIn, UserPlus } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

type Mode = 'signin' | 'signup';

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) { toast.error('Please fill in all fields'); return; }
    if (mode === 'signup' && !name) { toast.error('Please enter your name'); return; }
    setLoading(true);
    try {
      if (mode === 'signup') {
        const { error } = await supabase.auth.signUp({ email, password, options: { data: { full_name: name } } });
        if (error) { toast.error(error.message); return; }
        const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
        if (signInError) { toast.success('Account created! Please sign in.'); setMode('signin'); return; }
        toast.success('Account created! Welcome.');
        router.push('/dashboard');
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) {
          if (error.message.includes('Invalid login credentials')) {
            toast.error('Invalid email or password.', { description: 'Need an account? Click "Create account" below.' });
          } else {
            toast.error(error.message);
          }
          return;
        }
        toast.success('Welcome back!');
        router.push('/dashboard');
      }
    } catch {
      toast.error('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemo = async () => {
    const demoEmail = 'demo@saylani.org';
    const demoPassword = 'demo123456';
    setLoading(true);
    try {
      const { error: signInError } = await supabase.auth.signInWithPassword({ email: demoEmail, password: demoPassword });
      if (!signInError) {
        toast.success('Signed in with demo account!');
        router.push('/dashboard');
        return;
      }
      const { error: signUpError } = await supabase.auth.signUp({
        email: demoEmail,
        password: demoPassword,
        options: { data: { full_name: 'Demo Admin' } },
      });
      if (signUpError) { toast.error(signUpError.message); return; }
      const { error: signInError2 } = await supabase.auth.signInWithPassword({ email: demoEmail, password: demoPassword });
      if (signInError2) { toast.error(signInError2.message); return; }
      toast.success('Demo account created and signed in!');
      router.push('/dashboard');
    } catch {
      toast.error('Something went wrong with demo login.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Panel — branding */}
      <div className="hidden lg:flex lg:w-[45%] xl:w-1/2 flex-col items-center justify-center relative overflow-hidden bg-[#67B437]">
        {/* Background patterns */}
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-gradient-to-br from-[#67B437] via-[#5aa32f] to-[#3d7a1e]" />
          <div className="absolute top-0 left-0 w-full h-full opacity-10"
            style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '28px 28px' }} />
          <div className="absolute -top-32 -right-32 w-[400px] h-[400px] bg-white/10 rounded-full blur-3xl" />
          <div className="absolute -bottom-32 -left-32 w-[400px] h-[400px] bg-white/10 rounded-full blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-white/5 rounded-full" />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
          className="relative z-10 text-center px-12 max-w-lg"
        >
          {/* Logo */}
          <motion.div
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="bg-white rounded-2xl px-8 py-5 inline-block shadow-2xl shadow-black/20 mb-10"
          >
            <Image
              src="/saylani_full_logo-removebg-preview.png"
              alt="Saylani Welfare International Trust"
              width={240}
              height={108}
              priority
              className="object-contain"
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.5 }}
          >
            <h2 className="text-3xl font-bold text-white mb-3 leading-tight">
              Student Management Portal
            </h2>
            <p className="text-white/75 text-base leading-relaxed">
              Manage students, attendance, courses, and trainers — all in one place.
            </p>
          </motion.div>

          {/* Feature pills */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.5 }}
            className="flex flex-wrap justify-center gap-2.5 mt-8"
          >
            {['Student Tracking', 'Attendance', 'Bulk Operations', 'Analytics', 'Trainers'].map(f => (
              <span key={f} className="px-3.5 py-1.5 bg-white/15 backdrop-blur-sm text-white/90 text-xs font-medium rounded-full border border-white/20">
                {f}
              </span>
            ))}
          </motion.div>
        </motion.div>

        {/* Bottom attribution */}
        <div className="absolute bottom-6 left-0 right-0 text-center text-white/50 text-xs">
          Saylani Welfare International Trust &copy; {new Date().getFullYear()}
        </div>
      </div>

      {/* Right Panel — form */}
      <div className="flex-1 flex flex-col items-center justify-center bg-white dark:bg-slate-950 px-6 py-12 relative overflow-hidden">
        {/* Subtle background */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-24 -right-24 w-64 h-64 bg-[#67B437]/5 rounded-full blur-3xl" />
          <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-[#67B437]/5 rounded-full blur-3xl" />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="w-full max-w-[420px] relative"
        >
          {/* Mobile logo */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="flex justify-center mb-8 lg:hidden"
          >
            <Image
              src="/saylani_full_logo-removebg-preview.png"
              alt="Saylani Welfare International Trust"
              width={180}
              height={81}
              priority
              className="object-contain"
            />
          </motion.div>

          {/* Header */}
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              {mode === 'signin' ? 'Welcome back' : 'Create account'}
            </h1>
            <p className="text-slate-500 dark:text-slate-400 text-sm mt-1.5">
              {mode === 'signin'
                ? 'Sign in to access the admin portal'
                : 'Create your portal account to get started'}
            </p>
          </div>

          {/* Mode toggle */}
          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/60 rounded-xl mb-6">
            {([['signin', 'Sign In', LogIn], ['signup', 'Create Account', UserPlus]] as const).map(([m, label, Icon]) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={cn(
                  'flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-all duration-200',
                  mode === m
                    ? 'bg-[#67B437] text-white shadow-md shadow-[#67B437]/20'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
              </button>
            ))}
          </div>

          {/* Form card */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-lg shadow-slate-200/60 dark:shadow-slate-950/40 p-7">
            <AnimatePresence mode="wait">
              <motion.form
                key={mode}
                initial={{ opacity: 0, x: mode === 'signup' ? 12 : -12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                onSubmit={handleSubmit}
                className="space-y-4"
              >
                {mode === 'signup' && (
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Full Name</label>
                    <input
                      type="text"
                      value={name}
                      onChange={e => setName(e.target.value)}
                      placeholder="Muhammad Ali"
                      className="w-full h-10 px-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-[#67B437]/40 focus:border-[#67B437] transition-all"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Email address</label>
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="admin@saylani.org"
                    className="w-full h-10 px-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-[#67B437]/40 focus:border-[#67B437] transition-all"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Password</label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      placeholder={mode === 'signup' ? 'Min 6 characters' : '••••••••'}
                      className="w-full h-10 px-3.5 pr-10 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-[#67B437]/40 focus:border-[#67B437] transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(o => !o)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  {mode === 'signin' && (
                    <div className="flex justify-end mt-1.5">
                      <Link href="/forgot-password" className="text-xs text-[#67B437] hover:text-[#4f8c28] transition-colors font-medium">
                        Forgot password?
                      </Link>
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full h-11 bg-[#67B437] hover:bg-[#4f8c28] disabled:opacity-60 text-white rounded-xl text-sm font-semibold transition-all flex items-center justify-center gap-2 shadow-lg shadow-[#67B437]/25 mt-2"
                >
                  {loading ? (
                    <><Loader2 className="h-4 w-4 animate-spin" />{mode === 'signin' ? 'Signing in...' : 'Creating account...'}</>
                  ) : (
                    <>{mode === 'signin' ? 'Sign in' : 'Create account'}<ArrowRight className="h-4 w-4" /></>
                  )}
                </button>
              </motion.form>
            </AnimatePresence>

            <div className="mt-5 pt-5 border-t border-slate-100 dark:border-slate-800">
              <button
                onClick={handleDemo}
                disabled={loading}
                className="w-full h-10 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-60 text-slate-600 dark:text-slate-300 hover:text-slate-800 dark:hover:text-white rounded-xl text-xs font-medium transition-all flex items-center justify-center gap-2"
              >
                {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Try with demo account
              </button>
            </div>
          </div>

          <p className="text-center text-slate-400 dark:text-slate-600 text-xs mt-6">
            Saylani Welfare International Trust &copy; {new Date().getFullYear()}
          </p>
        </motion.div>
      </div>
    </div>
  );
}
