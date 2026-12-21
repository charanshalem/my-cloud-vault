import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Calendar,
  Check,
  Download,
  Eye,
  Folder,
  HardDrive,
  Link2,
  Pencil,
  ShieldCheck,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import type { VaultFile, VaultFolder } from '../types';
import { formatBytes, formatDate } from '../utils/fileUtils';
import { getSignedFileUrl } from '../services/vaultService';
import { useToast } from '../context/ToastContext';
import { FileIcon } from './FileIcon';

interface FileDetailsDrawerProps {
  file: VaultFile | null;
  folders: VaultFolder[];
  onClose: () => void;
  onPreview: (file: VaultFile) => void;
  onDownload: (file: VaultFile) => void;
  onRename: (file: VaultFile) => void;
  onToggleStar: (file: VaultFile) => void;
  onDelete: (file: VaultFile) => void;
}

export function FileDetailsDrawer({
  file,
  folders,
  onClose,
  onPreview,
  onDownload,
  onRename,
  onToggleStar,
  onDelete,
}: FileDetailsDrawerProps) {
  const { showToast } = useToast();
  const [copied, setCopied] = useState(false);
  const [copying, setCopying] = useState(false);

  const folderName = file?.folder_id
    ? folders.find((f) => f.id === file.folder_id)?.name ?? 'Folder'
    : 'My Files (Root)';

  const handleCopySignedLink = async () => {
    if (!file) return;
    setCopying(true);
    try {
      const url = await getSignedFileUrl(file.storage_path, 3600);
      await navigator.clipboard.writeText(url);
      setCopied(true);
      showToast('success', 'Signed link copied', 'Temporary 1-hour private link copied to clipboard.');
      setTimeout(() => setCopied(false), 2500);
    } catch (err) {
      showToast('error', 'Failed to create link', err instanceof Error ? err.message : 'Error');
    } finally {
      setCopying(false);
    }
  };

  return (
    <AnimatePresence>
      {file && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="relative z-10 w-full max-w-md bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 h-full flex flex-col shadow-2xl"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800">
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                File Details
              </h3>
              <button
                onClick={onClose}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                aria-label="Close details"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* File Hero */}
              <div className="flex flex-col items-center text-center p-6 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-800">
                <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 shadow-sm mb-3">
                  <FileIcon category={file.category} extension={file.file_extension} className="h-12 w-12" />
                </div>
                <p className="text-sm font-bold text-slate-900 dark:text-slate-100 break-all">
                  {file.file_name}
                </p>
                <div className="mt-2 flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300">
                    {file.category}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {formatBytes(file.file_size)}
                  </span>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  onClick={() => onPreview(file)}
                  className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors"
                >
                  <Eye className="h-4 w-4" />
                  Preview
                </button>
                <button
                  onClick={() => onDownload(file)}
                  className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors"
                >
                  <Download className="h-4 w-4" />
                  Download
                </button>
                <button
                  onClick={handleCopySignedLink}
                  disabled={copying}
                  className="col-span-2 flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors disabled:opacity-50"
                >
                  {copied ? (
                    <Check className="h-4 w-4 text-emerald-500" />
                  ) : (
                    <Link2 className="h-4 w-4 text-blue-500" />
                  )}
                  {copying ? 'Generating 1h link...' : copied ? 'Copied Signed Link!' : 'Copy 1-Hour Private Signed Link'}
                </button>
              </div>

              {/* Metadata */}
              <div className="space-y-3 text-xs">
                <p className="font-semibold uppercase tracking-wider text-slate-400">
                  Metadata
                </p>
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">
                  <div className="flex items-center justify-between p-3.5">
                    <span className="flex items-center gap-2 text-slate-500">
                      <Folder className="h-4 w-4" /> Location
                    </span>
                    <span className="font-medium text-slate-900 dark:text-slate-100">{folderName}</span>
                  </div>
                  <div className="flex items-center justify-between p-3.5">
                    <span className="flex items-center gap-2 text-slate-500">
                      <HardDrive className="h-4 w-4" /> Exact Size
                    </span>
                    <span className="font-medium text-slate-900 dark:text-slate-100">
                      {file.file_size.toLocaleString()} bytes
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-3.5">
                    <span className="flex items-center gap-2 text-slate-500">
                      <ShieldCheck className="h-4 w-4" /> MIME Type
                    </span>
                    <span className="font-mono text-[11px] text-slate-700 dark:text-slate-300 truncate max-w-[180px]">
                      {file.mime_type}
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-3.5">
                    <span className="flex items-center gap-2 text-slate-500">
                      <Calendar className="h-4 w-4" /> Uploaded
                    </span>
                    <span className="font-medium text-slate-900 dark:text-slate-100">
                      {formatDate(file.uploaded_at)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-3.5">
                    <span className="flex items-center gap-2 text-slate-500">
                      <Calendar className="h-4 w-4" /> Updated
                    </span>
                    <span className="font-medium text-slate-900 dark:text-slate-100">
                      {formatDate(file.updated_at)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
              <button
                onClick={() => onToggleStar(file)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <Star
                  className={`h-4 w-4 ${file.is_starred ? 'text-amber-400' : 'text-slate-400'}`}
                  fill={file.is_starred ? 'currentColor' : 'none'}
                />
                {file.is_starred ? 'Starred' : 'Star'}
              </button>
              <button
                onClick={() => onRename(file)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <Pencil className="h-4 w-4" />
                Rename
              </button>
              <button
                onClick={() => {
                  onDelete(file);
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 hover:bg-rose-100"
              >
                <Trash2 className="h-4 w-4" />
                Delete
              </button>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
