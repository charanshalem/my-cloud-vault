import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  Cloud,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
  User,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';

export function RegisterPage() {
  const { user, signUp } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  if (user) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) {
      showToast('error', 'Weak password', 'Password must be at least 6 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      showToast('error', 'Password mismatch', 'Passwords do not match.');
      return;
    }

    setSubmitting(true);
    const { error, needsEmailConfirmation } = await signUp({
      email,
      username,
      password,
      fullName,
    });
    setSubmitting(false);

    if (error) {
      showToast('error', 'Registration failed', error);
      return;
    }

    if (needsEmailConfirmation) {
      showToast(
        'info',
        'Verify your email',
        'We sent a confirmation link to your email. Confirm it, then sign in.'
      );
      navigate('/login');
    } else {
      showToast('success', 'Vault created!', 'Welcome to MyCloud Vault.');
      navigate('/');
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center p-4 sm:p-6 lg:p-10 overflow-hidden bg-slate-50 dark:bg-[#050811] bg-grid-pattern">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="animate-float-slow absolute -top-32 -right-24 h-[460px] w-[460px] rounded-full bg-blue-500/20 dark:bg-blue-600/20 blur-[110px]" />
        <div className="animate-float-slow absolute -bottom-32 -left-24 h-[420px] w-[420px] rounded-full bg-indigo-500/20 dark:bg-violet-600/20 blur-[110px]" />
      </div>

      <motion.button
        whileTap={{ scale: 0.9 }}
        onClick={toggleTheme}
        className="fixed top-5 right-5 z-30 p-2.5 rounded-2xl glass-panel text-slate-600 dark:text-slate-300 hover:border-blue-400/60 transition-colors shadow-lg"
        aria-label="Toggle theme"
      >
        {theme === 'dark' ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
      </motion.button>

      <div className="relative z-10 w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        {/* Left Feature Highlights */}
        <motion.div
          initial={{ opacity: 0, x: -24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="hidden lg:flex lg:col-span-6 flex-col justify-center space-y-6 pr-4"
        >
          <div className="inline-flex items-center gap-2 self-start px-3.5 py-1.5 rounded-full bg-indigo-500/10 dark:bg-indigo-500/15 border border-indigo-500/20 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
            <Sparkles className="h-3.5 w-3.5" />
            1 GB Private Cloud Storage • Free Forever Tier
          </div>

          <h1 className="text-4xl xl:text-5xl font-bold tracking-tight text-slate-900 dark:text-white leading-[1.12]">
            Own your personal{' '}
            <span className="bg-gradient-to-r from-blue-600 via-indigo-500 to-cyan-400 bg-clip-text text-transparent">
              cloud workspace
            </span>{' '}
            in seconds.
          </h1>

          <p className="text-base text-slate-600 dark:text-slate-400 max-w-lg leading-relaxed">
            Create your private vault to store, preview, categorize, and access your files across desktop, tablet, and mobile.
          </p>

          <ul className="space-y-3 text-sm text-slate-700 dark:text-slate-300 pt-2">
            {[
              'Private Supabase Storage bucket with per-user RLS policies',
              'Instant previews for PDFs, images, text, code, audio & video',
              'Drag-and-drop multi-file uploads with real-time progress',
              'Temporary 1-hour signed links & Recycle Bin recovery',
            ].map((item) => (
              <li key={item} className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </motion.div>

        {/* Right Registration Card */}
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: 'spring', stiffness: 260, damping: 24 }}
          className="lg:col-span-6 w-full max-w-md mx-auto"
        >
          <div className="p-[1px] rounded-[28px] bg-gradient-to-b from-blue-500/40 via-slate-300/40 to-indigo-500/30 dark:from-blue-500/40 dark:via-white/10 dark:to-indigo-500/30 shadow-2xl shadow-blue-950/10 dark:shadow-black/60">
            <div className="rounded-[27px] bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl p-7 sm:p-8">
              <div className="flex items-center gap-3 mb-6">
                <motion.div
                  whileHover={{ rotate: 6, scale: 1.05 }}
                  className="h-11 w-11 rounded-2xl bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-600 flex items-center justify-center text-white shadow-lg shadow-blue-600/30"
                >
                  <Cloud className="h-6 w-6" />
                </motion.div>
                <div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
                    Create Your Vault
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    1 GB Private Free-Tier Storage
                  </p>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Username
                  </label>
                  <div className="relative group">
                    <User className="h-4 w-4 text-slate-400 group-focus-within:text-blue-500 transition-colors absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      autoComplete="username"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50/80 dark:bg-slate-800/70 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/70 focus:border-blue-500 transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Full Name (Optional)
                  </label>
                  <input
                    type="text"
                    autoComplete="name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50/80 dark:bg-slate-800/70 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/70 focus:border-blue-500 transition-all"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Email Address
                  </label>
                  <div className="relative group">
                    <Mail className="h-4 w-4 text-slate-400 group-focus-within:text-blue-500 transition-colors absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50/80 dark:bg-slate-800/70 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/70 focus:border-blue-500 transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Password
                  </label>
                  <div className="relative group">
                    <Lock className="h-4 w-4 text-slate-400 group-focus-within:text-blue-500 transition-colors absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      autoComplete="new-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50/80 dark:bg-slate-800/70 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/70 focus:border-blue-500 transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                      aria-label="Toggle password visibility"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Confirm Password
                  </label>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50/80 dark:bg-slate-800/70 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/70 focus:border-blue-500 transition-all"
                  />
                </div>

                <motion.button
                  whileHover={{ scale: 1.015 }}
                  whileTap={{ scale: 0.985 }}
                  type="submit"
                  disabled={submitting}
                  className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 hover:from-blue-500 hover:via-indigo-500 hover:to-violet-500 text-white text-sm font-semibold shadow-lg shadow-blue-600/30 disabled:opacity-50 transition-all cursor-pointer mt-2"
                >
                  {submitting ? 'Creating account...' : 'Create Account'}
                  <ArrowRight className="h-4 w-4" />
                </motion.button>
              </form>

              <p className="mt-5 text-center text-sm text-slate-600 dark:text-slate-400">
                Already have a vault?{' '}
                <Link to="/login" className="font-semibold text-blue-600 dark:text-blue-400 hover:underline">
                  Sign In
                </Link>
              </p>

              <div className="mt-5 pt-4 border-t border-slate-200/70 dark:border-slate-800/80 flex items-center justify-center gap-2 text-xs text-slate-400">
                <ShieldCheck className="h-4 w-4 text-emerald-500" />
                <span>Protected by Supabase Auth &amp; Row Level Security</span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
