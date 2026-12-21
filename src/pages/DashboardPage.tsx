import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Activity,
  ArrowRight,
  Cloud,
  Download,
  Eye,
  FileText,
  Folder,
  HardDrive,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useVault } from '../context/VaultContext';
import { formatBytes, formatRelativeTime } from '../utils/fileUtils';
import { FileIcon } from '../components/FileIcon';
import { FilePreviewModal } from '../components/FilePreviewModal';
import { StorageRing } from '../components/StorageRing';
import type { VaultFile } from '../types';

export function DashboardPage() {
  const { profile, user } = useAuth();
  const {
    activeFiles,
    activeFolders,
    activities,
    usedStorageBytes,
    quotaBytes,
    availableStorageBytes,
    usagePercent,
    categoryBreakdown,
    uploadFiles,
    downloadFile,
  } = useVault();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [previewFile, setPreviewFile] = useState<VaultFile | null>(null);

  const displayName = profile?.full_name || profile?.username || user?.email?.split('@')[0] || 'User';
  const recentFiles = activeFiles.slice(0, 6);

  const categoryCards = [
    { key: 'documents' as const, label: 'Documents', color: 'bg-amber-300', to: '/documents' },
    { key: 'images' as const, label: 'Images', color: 'bg-emerald-400', to: '/images' },
    { key: 'videos' as const, label: 'Videos', color: 'bg-violet-400', to: '/videos' },
    { key: 'audio' as const, label: 'Audio', color: 'bg-amber-500', to: '/audio' },
    { key: 'archives' as const, label: 'Archives', color: 'bg-orange-400', to: '/archives' },
    { key: 'other' as const, label: 'Other', color: 'bg-zinc-400', to: '/files' },
  ];

  const stats = [
    {
      label: 'Total Files',
      value: activeFiles.length,
      sub: 'Active files in vault',
      icon: FileText,
      iconColor: 'text-amber-500 dark:text-amber-200',
      iconBg: 'bg-amber-500/10 dark:bg-amber-300/10',
    },
    {
      label: 'Total Folders',
      value: activeFolders.length,
      sub: 'Organized directories',
      icon: Folder,
      iconColor: 'text-zinc-700 dark:text-zinc-200',
      iconBg: 'bg-zinc-500/10 dark:bg-white/[0.06]',
    },
    {
      label: 'Used Storage',
      value: formatBytes(usedStorageBytes),
      sub: `${usagePercent.toFixed(1)}% of ${formatBytes(quotaBytes)}`,
      icon: HardDrive,
      iconColor: 'text-emerald-600 dark:text-emerald-300',
      iconBg: 'bg-emerald-500/10 dark:bg-emerald-400/10',
    },
    {
      label: 'Available Estimate',
      value: formatBytes(availableStorageBytes),
      sub: 'Supabase Free Tier (1 GB cap)',
      icon: Cloud,
      iconColor: 'text-amber-600 dark:text-amber-300',
      iconBg: 'bg-amber-500/10 dark:bg-amber-300/10',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Luxury Obsidian Welcome Banner */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="relative overflow-hidden rounded-3xl border border-zinc-200 dark:border-amber-300/20 bg-gradient-to-br from-zinc-900 via-zinc-900 to-zinc-800 dark:from-[#121218] dark:via-[#0d0d12] dark:to-[#181612] p-6 sm:p-8 text-white shadow-2xl shadow-black/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-amber-300/10 blur-3xl" />
        <div className="relative z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.06] border border-amber-300/25 text-[11px] font-semibold uppercase tracking-[0.14em] text-amber-200">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
            Private Encrypted Vault
          </div>
          <h1 className="text-2xl sm:text-3xl font-semibold mt-3 tracking-tight">
            Welcome back, {displayName}
          </h1>
          <p className="text-sm text-zinc-300 mt-1.5 max-w-xl">
            Access, preview, and organize your personal files from any device with private Supabase Storage.
          </p>
        </div>

        <div className="relative z-10 shrink-0">
          <input
            ref={fileInputRef}
            type="file"
            multiple
            className="hidden"
            onChange={(e) => {
              if (e.target.files) uploadFiles(e.target.files, null);
              e.target.value = '';
            }}
          />
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-amber-200 via-yellow-100 to-amber-300 text-zinc-950 font-semibold text-sm shadow-lg shadow-amber-500/15 hover:brightness-105 transition-all cursor-pointer"
          >
            <Upload className="h-4 w-4" />
            Quick Upload
          </motion.button>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, idx) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05, duration: 0.3 }}
            whileHover={{ y: -3 }}
            className="rounded-2xl glass-card p-5"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                {stat.label}
              </span>
              <div className={`p-2 rounded-xl ${stat.iconBg}`}>
                <stat.icon className={`h-4 w-4 ${stat.iconColor}`} />
              </div>
            </div>
            <p className="text-2xl font-bold text-zinc-900 dark:text-white mt-2.5">
              {stat.value}
            </p>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">{stat.sub}</p>
          </motion.div>
        ))}
      </div>

      {/* Storage Visualization with Animated Ring */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="rounded-2xl glass-card p-5 sm:p-6"
      >
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base font-semibold text-zinc-900 dark:text-white">
              Storage Distribution
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Live breakdown across your file categories
            </p>
          </div>
          <Link
            to="/storage"
            className="text-xs font-semibold text-zinc-900 dark:text-amber-200 hover:underline inline-flex items-center gap-1"
          >
            Manage Storage <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="flex flex-col md:flex-row items-center gap-6">
          <StorageRing percent={usagePercent} sublabel="Used" />

          <div className="flex-1 w-full space-y-4">
            <div className="h-3 w-full rounded-full bg-zinc-100 dark:bg-white/[0.05] overflow-hidden flex">
              {categoryCards.map((cat) => {
                const bytes = categoryBreakdown[cat.key].bytes;
                const pct = quotaBytes > 0 ? (bytes / quotaBytes) * 100 : 0;
                if (pct <= 0) return null;
                return (
                  <motion.div
                    key={cat.key}
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.max(pct, 1.5)}%` }}
                    transition={{ duration: 0.7 }}
                    className={`${cat.color} h-full`}
                    title={`${cat.label}: ${formatBytes(bytes)}`}
                  />
                );
              })}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {categoryCards.map((cat) => {
                const info = categoryBreakdown[cat.key];
                return (
                  <Link
                    key={cat.key}
                    to={cat.to}
                    className="p-3 rounded-xl border border-zinc-200/70 dark:border-white/[0.06] hover:border-amber-400/40 hover:bg-zinc-50 dark:hover:bg-white/[0.03] transition-all"
                  >
                    <div className="flex items-center gap-2">
                      <span className={`h-2.5 w-2.5 rounded-full ${cat.color}`} />
                      <span className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                        {cat.label}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                      {info.count} files • {formatBytes(info.bytes)}
                    </p>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Recent Files + Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-2xl glass-card p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-zinc-900 dark:text-white">
              Recently Uploaded Files
            </h2>
            <Link
              to="/recent"
              className="text-xs font-semibold text-zinc-900 dark:text-amber-200 hover:underline"
            >
              View All
            </Link>
          </div>

          {recentFiles.length === 0 ? (
            <div className="py-10 text-center text-sm text-zinc-500 dark:text-zinc-400">
              No files uploaded yet. Click &ldquo;Quick Upload&rdquo; to add your first file.
            </div>
          ) : (
            <div className="divide-y divide-zinc-100 dark:divide-white/[0.06]">
              {recentFiles.map((file, idx) => (
                <motion.div
                  key={file.id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.04 }}
                  className="py-3 flex items-center justify-between gap-3 group"
                >
                  <div
                    className="flex items-center gap-3 min-w-0 cursor-pointer"
                    onClick={() => setPreviewFile(file)}
                  >
                    <div className="p-2 rounded-xl bg-zinc-100 dark:bg-white/[0.05] group-hover:scale-105 transition-transform">
                      <FileIcon category={file.category} extension={file.file_extension} className="h-5 w-5 shrink-0" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100 truncate group-hover:text-amber-600 dark:group-hover:text-amber-200 transition-colors">
                        {file.file_name}
                      </p>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400">
                        {formatBytes(file.file_size)} • {formatRelativeTime(file.uploaded_at)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => setPreviewFile(file)}
                      className="p-1.5 rounded-lg text-zinc-400 hover:text-amber-500 dark:hover:text-amber-200 hover:bg-zinc-100 dark:hover:bg-white/5 transition-colors"
                      title="Preview"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => downloadFile(file)}
                      className="p-1.5 rounded-lg text-zinc-400 hover:text-amber-500 dark:hover:text-amber-200 hover:bg-zinc-100 dark:hover:bg-white/5 transition-colors"
                      title="Download"
                    >
                      <Download className="h-4 w-4" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl glass-card p-5 sm:p-6">
          <div className="flex items-center gap-2 mb-4">
            <Activity className="h-4 w-4 text-amber-500 dark:text-amber-300" />
            <h2 className="text-base font-semibold text-zinc-900 dark:text-white">
              Recent Activity
            </h2>
          </div>

          {activities.length === 0 ? (
            <p className="text-sm text-zinc-500 dark:text-zinc-400 py-8 text-center">
              No activity recorded yet.
            </p>
          ) : (
            <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
              {activities.slice(0, 10).map((act) => (
                <div key={act.id} className="flex items-start justify-between gap-2 text-xs">
                  <div className="min-w-0">
                    <span className="font-semibold capitalize text-zinc-800 dark:text-zinc-200">
                      {act.action.replace('_', ' ')}
                    </span>{' '}
                    <span className="text-zinc-600 dark:text-zinc-400 truncate">
                      {act.item_name}
                    </span>
                  </div>
                  <span className="text-zinc-400 shrink-0">
                    {formatRelativeTime(act.created_at)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <FilePreviewModal
        file={previewFile}
        onClose={() => setPreviewFile(null)}
        onDownload={downloadFile}
      />
    </div>
  );
}
