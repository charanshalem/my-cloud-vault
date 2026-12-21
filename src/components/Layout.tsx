import { useEffect, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  Archive,
  Clock,
  Cloud,
  FileText,
  Folder,
  HardDrive,
  Home,
  Image as ImageIcon,
  LogOut,
  Menu,
  Moon,
  Music,
  Search,
  Settings,
  Star,
  Sun,
  Trash2,
  Upload,
  User,
  Video,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useVault } from '../context/VaultContext';
import { isSupabaseConfigured } from '../lib/supabase';
import { formatBytes } from '../utils/fileUtils';
import type { VaultFile } from '../types';
import { UploadProgressPanel } from './UploadProgressPanel';
import { CommandPalette } from './CommandPalette';
import { FilePreviewModal } from './FilePreviewModal';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: Home, end: true },
  { to: '/files', label: 'My Files', icon: HardDrive },
  { to: '/folders', label: 'My Folders', icon: Folder },
  { to: '/recent', label: 'Recent Files', icon: Clock },
  { to: '/starred', label: 'Starred Files', icon: Star },
];

const CATEGORY_ITEMS = [
  { to: '/documents', label: 'Documents', icon: FileText },
  { to: '/images', label: 'Images', icon: ImageIcon },
  { to: '/videos', label: 'Videos', icon: Video },
  { to: '/audio', label: 'Audio', icon: Music },
  { to: '/archives', label: 'Archives', icon: Archive },
];

const SYSTEM_ITEMS = [
  { to: '/trash', label: 'Recycle Bin', icon: Trash2 },
  { to: '/storage', label: 'Storage', icon: Cloud },
  { to: '/profile', label: 'Profile', icon: User },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export function Layout() {
  const { profile, user, signOut } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { usedStorageBytes, quotaBytes, usagePercent, uploadFiles, downloadFile } = useVault();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [palettePreviewFile, setPalettePreviewFile] = useState<VaultFile | null>(null);
  const quickUploadRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleSignOut = async () => {
    await signOut();
    navigate('/login');
  };

  const displayName = profile?.username || user?.email?.split('@')[0] || 'User';

  const renderNavLink = (item: { to: string; label: string; icon: React.ComponentType<{ className?: string }>; end?: boolean }) => (
    <NavLink
      key={item.to}
      to={item.to}
      end={item.end}
      onClick={() => setMobileOpen(false)}
      className={({ isActive }) =>
        `relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
          isActive
            ? 'text-blue-600 dark:text-blue-400'
            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100/70 dark:hover:bg-slate-800/50'
        }`
      }
    >
      {({ isActive }) => (
        <>
          {isActive && (
            <motion.span
              layoutId="active-nav-pill"
              transition={{ type: 'spring', stiffness: 380, damping: 30 }}
              className="absolute inset-0 rounded-xl bg-blue-50/90 dark:bg-blue-950/60 border border-blue-200/60 dark:border-blue-800/50 -z-0"
            />
          )}
          <item.icon className="relative z-10 h-4 w-4 shrink-0" />
          <span className="relative z-10">{item.label}</span>
        </>
      )}
    </NavLink>
  );

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Brand */}
      <div className="flex items-center justify-between px-4 py-4 border-b border-slate-200/80 dark:border-slate-800/80">
        <div className="flex items-center gap-2.5">
          <motion.div
            whileHover={{ scale: 1.05, rotate: 3 }}
            className="h-9 w-9 rounded-xl bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-600 flex items-center justify-center text-white shadow-md shadow-blue-600/25"
          >
            <Cloud className="h-5 w-5" />
          </motion.div>
          <div>
            <span className="text-base font-bold text-slate-900 dark:text-slate-100 tracking-tight block leading-none">
              MyCloud Vault
            </span>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              Private Cloud
            </span>
          </div>
        </div>
        <button
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          aria-label="Close navigation"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Quick Upload */}
      <div className="p-3">
        <input
          ref={quickUploadRef}
          type="file"
          multiple
          className="hidden"
          onChange={(e) => {
            if (e.target.files) uploadFiles(e.target.files, null);
            e.target.value = '';
          }}
        />
        <motion.button
          whileHover={{ scale: 1.015 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => quickUploadRef.current?.click()}
          className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-sm font-semibold shadow-md shadow-blue-600/25 transition-all"
        >
          <Upload className="h-4 w-4" />
          Quick Upload
        </motion.button>
      </div>

      {/* Nav Links */}
      <nav className="flex-1 overflow-y-auto px-3 py-2 space-y-5">
        <div className="space-y-1">{NAV_ITEMS.map(renderNavLink)}</div>

        <div>
          <p className="px-3 mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Categories
          </p>
          <div className="space-y-1">{CATEGORY_ITEMS.map(renderNavLink)}</div>
        </div>

        <div>
          <p className="px-3 mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Vault &amp; Account
          </p>
          <div className="space-y-1">{SYSTEM_ITEMS.map(renderNavLink)}</div>
        </div>
      </nav>

      {/* Storage Indicator */}
      <div className="p-4 border-t border-slate-200/80 dark:border-slate-800/80 space-y-2.5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-slate-700 dark:text-slate-300">Storage Used</span>
          <span className="font-semibold text-slate-600 dark:text-slate-300">
            {usagePercent.toFixed(1)}%
          </span>
        </div>
        <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${usagePercent}%` }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
            className={`h-full rounded-full ${
              usagePercent > 85
                ? 'bg-rose-500'
                : usagePercent > 65
                ? 'bg-amber-500'
                : 'bg-gradient-to-r from-blue-600 to-indigo-500'
            }`}
          />
        </div>
        <p className="text-[11px] text-slate-500 dark:text-slate-400">
          {formatBytes(usedStorageBytes)} of {formatBytes(quotaBytes)} (Free Tier)
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-[#070b14] relative">
      {/* Subtle ambient background */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden -z-0">
        <div className="absolute -top-32 -right-32 h-96 w-96 rounded-full bg-blue-500/8 dark:bg-blue-600/10 blur-3xl" />
        <div className="absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-indigo-500/8 dark:bg-indigo-600/10 blur-3xl" />
      </div>

      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 border-r border-slate-200/80 dark:border-slate-800/80 bg-white/85 dark:bg-slate-900/80 backdrop-blur-xl sticky top-0 h-screen z-20">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              className="relative w-72 max-w-[85vw] bg-white dark:bg-slate-900 h-full shadow-2xl z-10"
            >
              {sidebarContent}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 relative z-10">
        {/* Topbar */}
        <header className="sticky top-0 z-30 h-16 px-4 sm:px-6 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/75 dark:bg-slate-900/75 backdrop-blur-xl flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>

            <button
              onClick={() => setPaletteOpen(true)}
              className="hidden sm:flex items-center gap-2.5 px-3.5 py-1.5 rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-slate-100/70 dark:bg-slate-800/70 text-xs text-slate-500 dark:text-slate-400 hover:border-blue-400 dark:hover:border-blue-600 transition-colors w-64 justify-between"
            >
              <span className="flex items-center gap-2">
                <Search className="h-3.5 w-3.5" />
                Quick search vault...
              </span>
              <kbd className="px-1.5 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[10px] font-mono">
                Ctrl+K
              </kbd>
            </button>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={() => setPaletteOpen(true)}
              className="sm:hidden p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
              aria-label="Quick search"
            >
              <Search className="h-4 w-4" />
            </button>

            <motion.button
              whileTap={{ scale: 0.92 }}
              onClick={toggleTheme}
              className="p-2 rounded-xl border border-slate-200/80 dark:border-slate-700/80 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              aria-label="Toggle theme"
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {theme === 'dark' ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
            </motion.button>

            <NavLink
              to="/profile"
              className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl border border-slate-200/80 dark:border-slate-700/80 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              <div className="h-7 w-7 rounded-lg bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center text-xs font-bold uppercase shadow-xs">
                {displayName.slice(0, 2)}
              </div>
              <span className="hidden sm:inline text-sm font-medium text-slate-700 dark:text-slate-200 max-w-[120px] truncate">
                {displayName}
              </span>
            </NavLink>

            <motion.button
              whileTap={{ scale: 0.92 }}
              onClick={handleSignOut}
              className="p-2 rounded-xl border border-slate-200/80 dark:border-slate-700/80 text-slate-600 dark:text-slate-300 hover:text-rose-600 hover:border-rose-300 dark:hover:border-rose-800 transition-colors"
              title="Sign out"
              aria-label="Sign out"
            >
              <LogOut className="h-4 w-4" />
            </motion.button>
          </div>
        </header>

        {!isSupabaseConfigured && (
          <div className="mx-4 sm:mx-6 mt-4 p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm text-amber-800 dark:text-amber-200">
              <strong>Supabase credentials not configured.</strong> Copy <code className="font-mono">.env.example</code> to{' '}
              <code className="font-mono">.env</code> and add your <code className="font-mono">VITE_SUPABASE_URL</code> and{' '}
              <code className="font-mono">VITE_SUPABASE_ANON_KEY</code> to connect your Supabase project.
            </div>
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      <UploadProgressPanel />

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onSelectFile={(file) => setPalettePreviewFile(file)}
      />

      <FilePreviewModal
        file={palettePreviewFile}
        onClose={() => setPalettePreviewFile(null)}
        onDownload={downloadFile}
      />
    </div>
  );
}
