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
    { key: 'documents' as const, label: 'Documents', color: 'bg-blue-500', to: '/documents' },
    { key: 'images' as const, label: 'Images', color: 'bg-pink-500', to: '/images' },
    { key: 'videos' as const, label: 'Videos', color: 'bg-purple-500', to: '/videos' },
    { key: 'audio' as const, label: 'Audio', color: 'bg-amber-500', to: '/audio' },
    { key: 'archives' as const, label: 'Archives', color: 'bg-orange-500', to: '/archives' },
    { key: 'other' as const, label: 'Other', color: 'bg-slate-500', to: '/files' },
  ];

  const stats = [
    {
      label: 'Total Files',
      value: activeFiles.length,
      sub: 'Active files in vault',
      icon: FileText,
      iconColor: 'text-blue-600 dark:text-blue-400',
      iconBg: 'bg-blue-100/80 dark:bg-blue-950/70',
    },
    {
      label: 'Total Folders',
      value: activeFolders.length,
      sub: 'Organized directories',
      icon: Folder,
      iconColor: 'text-indigo-600 dark:text-indigo-400',
      iconBg: 'bg-indigo-100/80 dark:bg-indigo-950/70',
    },
    {
      label: 'Used Storage',
      value: formatBytes(usedStorageBytes),
      sub: `${usagePercent.toFixed(1)}% of ${formatBytes(quotaBytes)}`,
      icon: HardDrive,
      iconColor: 'text-emerald-600 dark:text-emerald-400',
      iconBg: 'bg-emerald-100/80 dark:bg-emerald-950/70',
    },
    {
      label: 'Available Estimate',
      value: formatBytes(availableStorageBytes),
      sub: 'Supabase Free Tier (1 GB cap)',
      icon: Cloud,
      iconColor: 'text-violet-600 dark:text-violet-400',
      iconBg: 'bg-violet-100/80 dark:bg-violet-950/70',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 p-6 sm:p-8 text-white shadow-xl shadow-blue-600/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-white/10 blur-2xl" />
        <div className="relative z-10">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 backdrop-blur-md text-[11px] font-semibold uppercase tracking-wider text-blue-50">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-300" />
            Private Encrypted Vault
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold mt-2.5 tracking-tight">
            Welcome back, {displayName}
          </h1>
          <p className="text-sm text-blue-100 mt-1.5 max-w-xl">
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
            className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-white text-blue-700 font-semibold text-sm shadow-lg hover:bg-blue-50 transition-colors"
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
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {stat.label}
              </span>
              <div className={`p-2 rounded-xl ${stat.iconBg}`}>
                <stat.icon className={`h-4 w-4 ${stat.iconColor}`} />
              </div>
            </div>
            <p className="text-2xl font-bold text-slate-900 dark:text-slate-100 mt-2.5">
              {stat.value}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{stat.sub}</p>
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
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Storage Distribution
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Live breakdown across your file categories
            </p>
          </div>
          <Link
            to="/storage"
            className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1"
          >
            Manage Storage <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="flex flex-col md:flex-row items-center gap-6">
          <StorageRing
            percent={usagePercent}
            sublabel="Used"
          />

          <div className="flex-1 w-full space-y-4">
            <div className="h-3 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden flex">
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
                    className="p-3 rounded-xl border border-slate-100 dark:border-slate-800/80 hover:border-blue-300 dark:hover:border-blue-700 hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-all"
                  >
                    <div className="flex items-center gap-2">
                      <span className={`h-2.5 w-2.5 rounded-full ${cat.color}`} />
                      <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                        {cat.label}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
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
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Recently Uploaded Files
            </h2>
            <Link
              to="/recent"
              className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
            >
              View All
            </Link>
          </div>

          {recentFiles.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
              No files uploaded yet. Click &ldquo;Quick Upload&rdquo; to add your first file.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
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
                    <div className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 group-hover:scale-105 transition-transform">
                      <FileIcon category={file.category} extension={file.file_extension} className="h-5 w-5 shrink-0" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                        {file.file_name}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {formatBytes(file.file_size)} • {formatRelativeTime(file.uploaded_at)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => setPreviewFile(file)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                      title="Preview"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => downloadFile(file)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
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
            <Activity className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Recent Activity
            </h2>
          </div>

          {activities.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400 py-8 text-center">
              No activity recorded yet.
            </p>
          ) : (
            <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
              {activities.slice(0, 10).map((act) => (
                <div key={act.id} className="flex items-start justify-between gap-2 text-xs">
                  <div className="min-w-0">
                    <span className="font-semibold capitalize text-slate-800 dark:text-slate-200">
                      {act.action.replace('_', ' ')}
                    </span>{' '}
                    <span className="text-slate-600 dark:text-slate-400 truncate">
                      {act.item_name}
                    </span>
                  </div>
                  <span className="text-slate-400 shrink-0">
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
