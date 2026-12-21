import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Clock,
  Cloud,
  Folder,
  HardDrive,
  Home,
  Moon,
  Search,
  Settings,
  Star,
  Sun,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { useVault } from '../context/VaultContext';
import { useTheme } from '../context/ThemeContext';
import { formatBytes } from '../utils/fileUtils';
import { FileIcon } from './FileIcon';
import type { VaultFile } from '../types';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onSelectFile: (file: VaultFile) => void;
}

export function CommandPalette({ open, onClose, onSelectFile }: CommandPaletteProps) {
  const { activeFiles, activeFolders } = useVault();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!open) setQuery('');
  }, [open]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (open) onClose();
      } else if (e.key === 'Escape' && open) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const pages = useMemo(
    () => [
      { label: 'Go to Dashboard', to: '/', icon: Home },
      { label: 'Go to My Files', to: '/files', icon: HardDrive },
      { label: 'Go to My Folders', to: '/folders', icon: Folder },
      { label: 'Go to Recent Files', to: '/recent', icon: Clock },
      { label: 'Go to Starred Files', to: '/starred', icon: Star },
      { label: 'Go to Recycle Bin', to: '/trash', icon: Trash2 },
      { label: 'Go to Storage Management', to: '/storage', icon: Cloud },
      { label: 'Go to Profile', to: '/profile', icon: User },
      { label: 'Go to Settings', to: '/settings', icon: Settings },
    ],
    []
  );

  const q = query.trim().toLowerCase();

  const matchedFiles = useMemo(
    () =>
      activeFiles
        .filter((f) => !q || f.file_name.toLowerCase().includes(q))
        .slice(0, 6),
    [activeFiles, q]
  );

  const matchedFolders = useMemo(
    () =>
      activeFolders
        .filter((f) => !q || f.name.toLowerCase().includes(q))
        .slice(0, 4),
    [activeFolders, q]
  );

  const matchedPages = useMemo(
    () => pages.filter((p) => !q || p.label.toLowerCase().includes(q)).slice(0, 5),
    [pages, q]
  );

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -12 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            className="relative z-10 w-full max-w-xl rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl overflow-hidden"
          >
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-200 dark:border-slate-800">
              <Search className="h-5 w-5 text-blue-500 shrink-0" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search files, folders, or jump to a page..."
                className="flex-1 bg-transparent text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none"
              />
              <button
                onClick={onClose}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-96 overflow-y-auto p-2 space-y-3">
              {matchedFiles.length > 0 && (
                <div>
                  <p className="px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Files
                  </p>
                  {matchedFiles.map((file) => (
                    <button
                      key={file.id}
                      onClick={() => {
                        onSelectFile(file);
                        onClose();
                      }}
                      className="w-full flex items-center justify-between gap-3 px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-left transition-colors"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <FileIcon category={file.category} extension={file.file_extension} className="h-4 w-4 shrink-0" />
                        <span className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate">
                          {file.file_name}
                        </span>
                      </div>
                      <span className="text-xs text-slate-400 shrink-0">
                        {formatBytes(file.file_size)}
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {matchedFolders.length > 0 && (
                <div>
                  <p className="px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Folders
                  </p>
                  {matchedFolders.map((folder) => (
                    <button
                      key={folder.id}
                      onClick={() => {
                        navigate('/folders');
                        onClose();
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-left transition-colors"
                    >
                      <Folder className="h-4 w-4 shrink-0" style={{ color: folder.color }} />
                      <span className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate">
                        {folder.name}
                      </span>
                    </button>
                  ))}
                </div>
              )}

              <div>
                <p className="px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Navigation &amp; Quick Actions
                </p>
                {matchedPages.map((p) => (
                  <button
                    key={p.to}
                    onClick={() => {
                      navigate(p.to);
                      onClose();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-left transition-colors"
                  >
                    <p.icon className="h-4 w-4 text-slate-500" />
                    <span className="text-sm text-slate-700 dark:text-slate-200">{p.label}</span>
                  </button>
                ))}
                <button
                  onClick={() => {
                    toggleTheme();
                    onClose();
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-left transition-colors"
                >
                  {theme === 'dark' ? (
                    <Sun className="h-4 w-4 text-amber-400" />
                  ) : (
                    <Moon className="h-4 w-4 text-indigo-500" />
                  )}
                  <span className="text-sm text-slate-700 dark:text-slate-200">
                    Switch to {theme === 'dark' ? 'Light' : 'Dark'} Mode
                  </span>
                </button>
              </div>
            </div>

            <div className="px-4 py-2.5 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/80 flex items-center justify-between text-[11px] text-slate-400">
              <span>Press <kbd className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800 font-mono">Esc</kbd> to close</span>
              <span>Quick Vault Search</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
