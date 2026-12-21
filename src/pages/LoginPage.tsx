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
  const [resetMode, setResetMode] = useState<'none' | 'request' | 'verify'>('none');
  const [resetEmail, setResetEmail] = useState('');
  const [resolvedResetEmail, setResolvedResetEmail] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [newResetPassword, setNewResetPassword] = useState('');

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
    const trimmed = resetEmail.trim();
    if (!trimmed) return;

    setSubmitting(true);
    let targetEmail = trimmed;
    if (!trimmed.includes('@')) {
      const { supabase } = await import('../lib/supabase');
      const { data: resolvedEmail } = await supabase.rpc('get_email_by_username', {
        p_username: trimmed,
      });
      if (!resolvedEmail) {
        setSubmitting(false);
        showToast('error', 'User not found', 'No account found with that username.');
        return;
      }
      targetEmail = resolvedEmail as string;
    }

    const { error } = await sendPasswordReset(targetEmail);
    setSubmitting(false);

    if (error) {
      showToast('error', 'Reset failed', error);
    } else {
      setResolvedResetEmail(targetEmail);
      showToast('success', 'OTP / Reset link sent', `Check ${targetEmail} for your OTP code or reset link.`);
      setResetMode('verify');
    }
  };

  const handleVerifyOtpReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpCode.trim() || newResetPassword.length < 6) {
      showToast('error', 'Invalid input', 'Enter the 6-digit OTP and a password of at least 6 characters.');
      return;
    }

    setSubmitting(true);
    const { supabase } = await import('../lib/supabase');
    const { error: otpError } = await supabase.auth.verifyOtp({
      email: resolvedResetEmail,
      token: otpCode.trim(),
      type: 'recovery',
    });

    if (otpError) {
      setSubmitting(false);
      showToast('error', 'OTP verification failed', otpError.message);
      return;
    }

    const { error: pwdError } = await supabase.auth.updateUser({
      password: newResetPassword,
    });
    setSubmitting(false);

    if (pwdError) {
      showToast('error', 'Password update failed', pwdError.message);
    } else {
      showToast('success', 'Password reset!', 'You are now signed in with your new password.');
      navigate('/');
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center p-4 sm:p-6 lg:p-10 overflow-hidden bg-stone-50 dark:bg-[#070709] bg-grid-pattern">
      {/* Subtle Luxury Champagne & Platinum Radial Spotlight */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="animate-float-slow absolute -top-40 left-1/4 h-[520px] w-[520px] rounded-full bg-amber-400/10 dark:bg-amber-300/[0.06] blur-[140px]" />
        <div className="animate-float-slow absolute -bottom-40 right-1/4 h-[480px] w-[480px] rounded-full bg-zinc-400/15 dark:bg-zinc-200/[0.04] blur-[130px]" />
      </div>

      {/* Top-right Theme Toggle */}
      <motion.button
        whileTap={{ scale: 0.9 }}
        onClick={toggleTheme}
        className="fixed top-5 right-5 z-30 p-2.5 rounded-2xl glass-panel text-zinc-600 dark:text-zinc-300 hover:border-amber-400/40 transition-colors shadow-lg"
        aria-label="Toggle theme"
      >
        {theme === 'dark' ? <Sun className="h-4 w-4 text-amber-300" /> : <Moon className="h-4 w-4" />}
      </motion.button>

      <div className="relative z-10 w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center">
        {/* Left Editorial Showcase Panel */}
        <motion.div
          initial={{ opacity: 0, x: -24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="hidden lg:flex lg:col-span-7 flex-col justify-center space-y-8 pr-4"
        >
          <div className="inline-flex items-center gap-2 self-start px-3.5 py-1.5 rounded-full bg-zinc-900/5 dark:bg-white/[0.04] border border-zinc-300/60 dark:border-amber-300/20 text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-700 dark:text-amber-200/90">
            <Sparkles className="h-3.5 w-3.5 text-amber-500 dark:text-amber-300" />
            Private Cloud Architecture • Zero Cost
          </div>

          <div className="space-y-4">
            <h1 className="text-4xl xl:text-[52px] font-semibold tracking-tight text-zinc-900 dark:text-white leading-[1.08]">
              Your private files,{' '}
              <span className="bg-gradient-to-r from-amber-600 via-amber-500 to-yellow-600 dark:from-amber-200 dark:via-yellow-100 dark:to-amber-300 bg-clip-text text-transparent">
                vaulted &amp; effortless
              </span>{' '}
              everywhere.
            </h1>
            <p className="text-base text-zinc-600 dark:text-zinc-400 max-w-xl leading-relaxed">
              Store, organize, preview, and manage your personal documents, high-res media, and archives inside an obsidian-grade private vault backed by Supabase Row Level Security.
            </p>
          </div>

          {/* Live Animated Obsidian Vault Cards */}
          <div className="relative grid grid-cols-2 gap-4 max-w-lg pt-2">
            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
              className="rounded-2xl glass-panel p-4 shadow-2xl shadow-black/10 dark:shadow-black/60"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="p-2 rounded-xl bg-amber-500/10 dark:bg-amber-300/10 text-amber-600 dark:text-amber-200 border border-amber-500/20">
                  <FileText className="h-5 w-5" />
                </div>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-300 border border-emerald-500/20">
                  RLS Protected
                </span>
              </div>
              <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                Quarterly_Vault_Summary.pdf
              </p>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1">
                2.4 MB • Private Signed URL
              </p>
            </motion.div>

            <motion.div
              animate={{ y: [0, 6, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
              className="rounded-2xl glass-panel p-4 shadow-2xl shadow-black/10 dark:shadow-black/60"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="p-2 rounded-xl bg-zinc-500/10 dark:bg-white/[0.06] text-zinc-700 dark:text-zinc-200 border border-white/10">
                  <ImageIcon className="h-5 w-5" />
                </div>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/10 text-amber-700 dark:text-amber-200 border border-amber-400/20">
                  Instant Preview
                </span>
              </div>
              <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                Studio_Snapshot_RAW.webp
              </p>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1">
                4.8 MB • Private Bucket
              </p>
            </motion.div>
          </div>

          <div className="flex items-center gap-6 pt-2 text-xs text-zinc-500 dark:text-zinc-400">
            <span className="flex items-center gap-1.5">
              <FolderLock className="h-4 w-4 text-amber-500 dark:text-amber-300" />
              Private Storage Bucket
            </span>
            <span className="flex items-center gap-1.5">
              <Zap className="h-4 w-4 text-amber-500 dark:text-amber-300" />
              Ctrl+K Command Search
            </span>
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-emerald-500 dark:text-emerald-400" />
              1 GB Free Tier
            </span>
          </div>
        </motion.div>

        {/* Right Luxury Obsidian Auth Card */}
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: 'spring', stiffness: 260, damping: 24 }}
          className="lg:col-span-5 w-full max-w-md mx-auto"
        >
          <div className="p-[1px] rounded-[28px] bg-gradient-to-b from-amber-300/35 via-white/10 to-white/5 shadow-2xl shadow-black/20 dark:shadow-black/80">
            <div className="rounded-[27px] bg-white/95 dark:bg-[#0d0d11]/95 backdrop-blur-2xl p-7 sm:p-9">
              <div className="flex items-center gap-3.5 mb-8">
                <motion.div
                  whileHover={{ rotate: 6, scale: 1.05 }}
                  className="h-11 w-11 rounded-2xl bg-zinc-900 dark:bg-gradient-to-br dark:from-amber-200 dark:via-yellow-100 dark:to-amber-400 flex items-center justify-center text-white dark:text-zinc-950 shadow-lg shadow-amber-500/10"
                >
                  <Cloud className="h-6 w-6" />
                </motion.div>
                <div>
                  <h2 className="text-xl font-semibold text-zinc-900 dark:text-white tracking-tight">
                    MyCloud Vault
                  </h2>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    Private Personal Cloud Storage
                  </p>
                </div>
              </div>

              <AnimatePresence mode="wait">
                {resetMode === 'none' ? (
                  <motion.div
                    key="login-form"
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 12 }}
                    transition={{ duration: 0.2 }}
                  >
                    <h3 className="text-lg font-semibold text-zinc-900 dark:text-white">
                      Sign in to your vault
                    </h3>
                    <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
                      Enter your username or email address to continue.
                    </p>

                    <form onSubmit={handleLogin} className="mt-6 space-y-4">
                      <div>
                        <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                          Username or Email
                        </label>
                        <div className="relative group">
                          <Mail className="h-4 w-4 text-zinc-400 group-focus-within:text-amber-500 dark:group-focus-within:text-amber-300 transition-colors absolute left-3.5 top-1/2 -translate-y-1/2" />
                          <input
                            type="text"
                            required
                            autoComplete="username"
                            value={identifier}
                            onChange={(e) => setIdentifier(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-white/[0.04] text-sm text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-amber-400/30 focus:border-amber-400/60 transition-all"
                          />
                        </div>
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                            Password
                          </label>
                          <button
                            type="button"
                            onClick={() => setResetMode('request')}
                            className="text-xs font-medium text-zinc-600 dark:text-amber-200/80 hover:text-zinc-900 dark:hover:text-amber-200 hover:underline"
                          >
                            Forgot password?
                          </button>
                        </div>
                        <div className="relative group">
                          <Lock className="h-4 w-4 text-zinc-400 group-focus-within:text-amber-500 dark:group-focus-within:text-amber-300 transition-colors absolute left-3.5 top-1/2 -translate-y-1/2" />
                          <input
                            type={showPassword ? 'text' : 'password'}
                            required
                            autoComplete="current-password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-white/[0.04] text-sm text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-amber-400/30 focus:border-amber-400/60 transition-all"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword((s) => !s)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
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
                        className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl btn-luxury text-sm disabled:opacity-50 cursor-pointer"
                      >
                        {submitting ? 'Unlocking Vault...' : 'Sign In'}
                        <ArrowRight className="h-4 w-4" />
                      </motion.button>
                    </form>

                    <p className="mt-6 text-center text-sm text-zinc-600 dark:text-zinc-400">
                      Don&apos;t have an account?{' '}
                      <Link to="/register" className="font-semibold text-zinc-900 dark:text-amber-200 hover:underline">
                        Create Vault
                      </Link>
                    </p>
                  </motion.div>
                ) : resetMode === 'request' ? (
                  <motion.div
                    key="reset-form"
                    initial={{ opacity: 0, x: 12 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -12 }}
                    transition={{ duration: 0.2 }}
                  >
                    <h3 className="text-lg font-semibold text-zinc-900 dark:text-white">
                      Reset your password
                    </h3>
                    <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
                      Enter your username or account email to receive an OTP / reset link.
                    </p>
                    <form onSubmit={handleReset} className="mt-6 space-y-4">
                      <input
                        type="text"
                        required
                        value={resetEmail}
                        onChange={(e) => setResetEmail(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-white/[0.04] text-sm text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-amber-400/30"
                      />
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setResetMode('none')}
                          className="flex-1 py-2.5 rounded-xl border border-zinc-200 dark:border-white/10 text-sm font-medium text-zinc-700 dark:text-zinc-300"
                        >
                          Back
                        </button>
                        <button
                          type="submit"
                          disabled={submitting}
                          className="flex-1 py-2.5 rounded-xl btn-luxury text-sm disabled:opacity-50"
                        >
                          {submitting ? 'Sending...' : 'Send OTP'}
                        </button>
                      </div>
                    </form>
                  </motion.div>
                ) : (
                  <motion.div
                    key="verify-otp-form"
                    initial={{ opacity: 0, x: 12 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -12 }}
                    transition={{ duration: 0.2 }}
                  >
                    <h3 className="text-lg font-semibold text-zinc-900 dark:text-white">
                      Enter Email OTP
                    </h3>
                    <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
                      Enter the 6-digit OTP sent to <span className="text-amber-200 font-medium">{resolvedResetEmail}</span> and choose a new password.
                    </p>
                    <form onSubmit={handleVerifyOtpReset} className="mt-5 space-y-4">
                      <div>
                        <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                          6-Digit OTP Code
                        </label>
                        <input
                          type="text"
                          required
                          value={otpCode}
                          onChange={(e) => setOtpCode(e.target.value)}
                          className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-white/[0.04] text-sm tracking-widest font-mono text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-amber-400/30"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                          New Password
                        </label>
                        <input
                          type="password"
                          required
                          minLength={6}
                          value={newResetPassword}
                          onChange={(e) => setNewResetPassword(e.target.value)}
                          className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-white/[0.04] text-sm text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-amber-400/30"
                        />
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setResetMode('none')}
                          className="flex-1 py-2.5 rounded-xl border border-zinc-200 dark:border-white/10 text-sm font-medium text-zinc-700 dark:text-zinc-300"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          disabled={submitting}
                          className="flex-1 py-2.5 rounded-xl btn-luxury text-sm disabled:opacity-50"
                        >
                          {submitting ? 'Verifying...' : 'Reset Password'}
                        </button>
                      </div>
                    </form>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="mt-6 pt-5 border-t border-zinc-200/70 dark:border-white/[0.06] flex items-center justify-center gap-2 text-xs text-zinc-400">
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
