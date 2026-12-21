import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Cloud,
  Eye,
  EyeOff,
  FileText,
  FolderLock,
  Image as ImageIcon,
  Lock,
  Mail,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
  Zap,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';

export function LoginPage() {
  const { user, signIn, sendPasswordReset } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [resetMode, setResetMode] = useState(false);
  const [resetEmail, setResetEmail] = useState('');

  if (user) {
    return <Navigate to="/" replace />;
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim() || !password) return;

    setSubmitting(true);
    const { error } = await signIn(identifier, password);
    setSubmitting(false);

    if (error) {
      showToast('error', 'Sign in failed', error);
    } else {
      showToast('success', 'Welcome back!', 'Your private vault is unlocked.');
      navigate('/');
    }
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetEmail.trim()) return;

    setSubmitting(true);
    const { error } = await sendPasswordReset(resetEmail);
    setSubmitting(false);

    if (error) {
      showToast('error', 'Reset failed', error);
    } else {
      showToast('success', 'Reset email sent', 'Check your inbox for the password reset link.');
      setResetMode(false);
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center p-4 sm:p-6 lg:p-10 overflow-hidden bg-slate-50 dark:bg-[#050811] bg-grid-pattern">
      {/* Multi-layered Ambient Aurora */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="animate-float-slow absolute -top-32 -left-24 h-[460px] w-[460px] rounded-full bg-blue-500/20 dark:bg-blue-600/20 blur-[110px]" />
        <div className="animate-float-slow absolute top-1/3 -right-32 h-[420px] w-[420px] rounded-full bg-indigo-500/20 dark:bg-violet-600/20 blur-[110px]" />
        <div className="absolute -bottom-32 left-1/3 h-[360px] w-[360px] rounded-full bg-cyan-400/15 dark:bg-cyan-500/10 blur-[100px]" />
      </div>

      {/* Top-right Theme Toggle */}
      <motion.button
        whileTap={{ scale: 0.9 }}
        onClick={toggleTheme}
        className="fixed top-5 right-5 z-30 p-2.5 rounded-2xl glass-panel text-slate-600 dark:text-slate-300 hover:border-blue-400/60 transition-colors shadow-lg"
        aria-label="Toggle theme"
      >
        {theme === 'dark' ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
      </motion.button>

      <div className="relative z-10 w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        {/* Left Editorial Showcase Panel */}
        <motion.div
          initial={{ opacity: 0, x: -24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="hidden lg:flex lg:col-span-7 flex-col justify-center space-y-8 pr-4"
        >
          <div className="inline-flex items-center gap-2 self-start px-3.5 py-1.5 rounded-full bg-blue-500/10 dark:bg-blue-500/15 border border-blue-500/20 text-xs font-semibold text-blue-600 dark:text-blue-400">
            <Sparkles className="h-3.5 w-3.5" />
            Private Personal Cloud • ₹0 Free-Tier Architecture
          </div>

          <div className="space-y-4">
            <h1 className="text-4xl xl:text-5xl font-bold tracking-tight text-slate-900 dark:text-white leading-[1.12]">
              Your private files,{' '}
              <span className="bg-gradient-to-r from-blue-600 via-indigo-500 to-cyan-400 bg-clip-text text-transparent">
                encrypted &amp; instant
              </span>{' '}
              everywhere.
            </h1>
            <p className="text-base text-slate-600 dark:text-slate-400 max-w-xl leading-relaxed">
              Upload, organize, preview, and manage your personal documents, media, and archives in a private vault backed by Supabase Row Level Security.
            </p>
          </div>

          {/* Live Animated Vault Preview Cards */}
          <div className="relative grid grid-cols-2 gap-4 max-w-lg pt-2">
            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
              className="rounded-2xl glass-panel p-4 shadow-xl shadow-blue-950/5 dark:shadow-black/40"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="p-2 rounded-xl bg-blue-500/15 text-blue-500">
                  <FileText className="h-5 w-5" />
                </div>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                  RLS Protected
                </span>
              </div>
              <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                Quarterly_Vault_Summary.pdf
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                2.4 MB • Private Signed URL
              </p>
            </motion.div>

            <motion.div
              animate={{ y: [0, 6, 0] }}
              transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
              className="rounded-2xl glass-panel p-4 shadow-xl shadow-indigo-950/5 dark:shadow-black/40"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="p-2 rounded-xl bg-pink-500/15 text-pink-500">
                  <ImageIcon className="h-5 w-5" />
                </div>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-500/15 text-blue-600 dark:text-blue-400">
                  Instant Preview
                </span>
              </div>
              <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                Studio_Snapshot_RAW.webp
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                4.8 MB • Private Bucket
              </p>
            </motion.div>
          </div>

          <div className="flex items-center gap-6 pt-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="flex items-center gap-1.5">
              <FolderLock className="h-4 w-4 text-blue-500" />
              Private Storage Bucket
            </span>
            <span className="flex items-center gap-1.5">
              <Zap className="h-4 w-4 text-amber-500" />
              Ctrl+K Command Search
            </span>
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-emerald-500" />
              1 GB Free Tier
            </span>
          </div>
        </motion.div>

        {/* Right Glowing Auth Card */}
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: 'spring', stiffness: 260, damping: 24 }}
          className="lg:col-span-5 w-full max-w-md mx-auto"
        >
          <div className="p-[1px] rounded-[28px] bg-gradient-to-b from-blue-500/40 via-slate-300/40 to-indigo-500/30 dark:from-blue-500/40 dark:via-white/10 dark:to-indigo-500/30 shadow-2xl shadow-blue-950/10 dark:shadow-black/60">
            <div className="rounded-[27px] bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl p-7 sm:p-8">
              <div className="flex items-center gap-3 mb-7">
                <motion.div
                  whileHover={{ rotate: 6, scale: 1.05 }}
                  className="h-11 w-11 rounded-2xl bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-600 flex items-center justify-center text-white shadow-lg shadow-blue-600/30"
                >
                  <Cloud className="h-6 w-6" />
                </motion.div>
                <div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
                    MyCloud Vault
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Private Personal Cloud Storage
                  </p>
                </div>
              </div>

              <AnimatePresence mode="wait">
                {!resetMode ? (
                  <motion.div
                    key="login-form"
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 12 }}
                    transition={{ duration: 0.2 }}
                  >
                    <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                      Sign in to your vault
                    </h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                      Enter your username or email address to continue.
                    </p>

                    <form onSubmit={handleLogin} className="mt-6 space-y-4">
                      <div>
                        <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                          Username or Email
                        </label>
                        <div className="relative group">
                          <Mail className="h-4 w-4 text-slate-400 group-focus-within:text-blue-500 transition-colors absolute left-3.5 top-1/2 -translate-y-1/2" />
                          <input
                            type="text"
                            required
                            autoComplete="username"
                            value={identifier}
                            onChange={(e) => setIdentifier(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50/80 dark:bg-slate-800/70 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/70 focus:border-blue-500 transition-all"
                          />
                        </div>
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                            Password
                          </label>
                          <button
                            type="button"
                            onClick={() => setResetMode(true)}
                            className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline"
                          >
                            Forgot password?
                          </button>
                        </div>
                        <div className="relative group">
                          <Lock className="h-4 w-4 text-slate-400 group-focus-within:text-blue-500 transition-colors absolute left-3.5 top-1/2 -translate-y-1/2" />
                          <input
                            type={showPassword ? 'text' : 'password'}
                            required
                            autoComplete="current-password"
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

                      <motion.button
                        whileHover={{ scale: 1.015 }}
                        whileTap={{ scale: 0.985 }}
                        type="submit"
                        disabled={submitting}
                        className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 hover:from-blue-500 hover:via-indigo-500 hover:to-violet-500 text-white text-sm font-semibold shadow-lg shadow-blue-600/30 disabled:opacity-50 transition-all cursor-pointer"
                      >
                        {submitting ? 'Unlocking Vault...' : 'Sign In'}
                        <ArrowRight className="h-4 w-4" />
                      </motion.button>
                    </form>

                    <p className="mt-6 text-center text-sm text-slate-600 dark:text-slate-400">
                      Don&apos;t have an account?{' '}
                      <Link to="/register" className="font-semibold text-blue-600 dark:text-blue-400 hover:underline">
                        Create Vault
                      </Link>
                    </p>
                  </motion.div>
                ) : (
                  <motion.div
                    key="reset-form"
                    initial={{ opacity: 0, x: 12 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -12 }}
                    transition={{ duration: 0.2 }}
                  >
                    <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                      Reset your password
                    </h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                      Enter your account email and we&apos;ll send a reset link.
                    </p>
                    <form onSubmit={handleReset} className="mt-6 space-y-4">
                      <input
                        type="email"
                        required
                        value={resetEmail}
                        onChange={(e) => setResetEmail(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-800/70 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setResetMode(false)}
                          className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-300"
                        >
                          Back
                        </button>
                        <button
                          type="submit"
                          disabled={submitting}
                          className="flex-1 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold disabled:opacity-50"
                        >
                          {submitting ? 'Sending...' : 'Send Link'}
                        </button>
                      </div>
                    </form>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="mt-6 pt-5 border-t border-slate-200/70 dark:border-slate-800/80 flex items-center justify-center gap-2 text-xs text-slate-400">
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
