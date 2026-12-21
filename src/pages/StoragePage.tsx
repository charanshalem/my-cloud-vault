import { useState } from 'react';
import { AlertTriangle, CheckCircle2, Cloud, Database, HardDrive, ShieldAlert, Trash2 } from 'lucide-react';
import { useVault } from '../context/VaultContext';
import { FREE_TIER_LIMITS } from '../lib/supabase';
import { formatBytes } from '../utils/fileUtils';
import { FileIcon } from '../components/FileIcon';
import { ConfirmModal } from '../components/ConfirmModal';
import { StorageRing } from '../components/StorageRing';

export function StoragePage() {
  const {
    activeFiles,
    deletedFiles,
    usedStorageBytes,
    quotaBytes,
    availableStorageBytes,
    usagePercent,
    categoryBreakdown,
    permanentlyDeleteFiles,
  } = useVault();

  const [emptyTrashOpen, setEmptyTrashOpen] = useState(false);

  const largestFiles = [...activeFiles]
    .sort((a, b) => b.file_size - a.file_size)
    .slice(0, 8);

  const trashBytes = deletedFiles.reduce((acc, f) => acc + f.file_size, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
          Storage Management
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          Real-time storage usage calculated from your private Supabase Storage files
        </p>
      </div>

      {usagePercent >= 80 && (
        <div className="rounded-2xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/50 p-4 flex items-start gap-3">
          <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <div>
            <h3 className="text-sm font-semibold text-amber-900 dark:text-amber-200">
              Storage Quota Warning ({usagePercent.toFixed(1)}% used)
            </h3>
            <p className="text-xs text-amber-800 dark:text-amber-300 mt-0.5">
              You are approaching the 1 GB Supabase Free Tier storage limit. Permanently delete unused files or empty the Recycle Bin to free up space.
            </p>
          </div>
        </div>
      )}

      <div className="rounded-2xl glass-card p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <StorageRing percent={usagePercent} size={110} strokeWidth={10} sublabel="Used" />
            <div>
              <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400 text-xs font-semibold uppercase tracking-wider">
                <HardDrive className="h-4 w-4" />
                Private Vault Quota
              </div>
              <p className="text-xl font-bold text-slate-900 dark:text-slate-100 mt-1">
                {formatBytes(usedStorageBytes)} used of {formatBytes(quotaBytes)}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {formatBytes(availableStorageBytes)} available • {activeFiles.length} active files • {deletedFiles.length} in Recycle Bin ({formatBytes(trashBytes)})
              </p>
            </div>
          </div>

          {deletedFiles.length > 0 && (
            <button
              onClick={() => setEmptyTrashOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-rose-600 hover:bg-rose-700 text-white shadow-sm"
            >
              <Trash2 className="h-4 w-4" />
              Empty Recycle Bin ({formatBytes(trashBytes)})
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 pt-2">
          {(Object.keys(categoryBreakdown) as Array<keyof typeof categoryBreakdown>).map((cat) => (
            <div
              key={cat}
              className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800"
            >
              <p className="text-xs font-semibold capitalize text-slate-700 dark:text-slate-200">
                {cat}
              </p>
              <p className="text-sm font-bold text-slate-900 dark:text-slate-100 mt-1">
                {formatBytes(categoryBreakdown[cat].bytes)}
              </p>
              <p className="text-[11px] text-slate-500">
                {categoryBreakdown[cat].count} file{categoryBreakdown[cat].count === 1 ? '' : 's'}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl glass-card p-6">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 mb-4">
            Largest Files
          </h2>
          {largestFiles.length === 0 ? (
            <p className="text-sm text-slate-500 py-8 text-center">No files uploaded yet.</p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {largestFiles.map((file) => (
                <div key={file.id} className="py-2.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <FileIcon category={file.category} extension={file.file_extension} className="h-5 w-5 shrink-0" />
                    <span className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate">
                      {file.file_name}
                    </span>
                  </div>
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 shrink-0">
                    {formatBytes(file.file_size)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl glass-card p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Cloud className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Free-Tier Limits (₹0 / month)
            </h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            MyCloud Vault runs on Supabase Free Tier + Vercel Hobby Tier. Actual platform caps:
          </p>
          <ul className="space-y-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
              <span><strong>File Storage:</strong> 1 GB total across your Supabase project</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
              <span><strong>Max Single Upload:</strong> {formatBytes(FREE_TIER_LIMITS.MAX_FILE_SIZE_BYTES)} per file</span>
            </li>
            <li className="flex items-center gap-2">
              <Database className="h-4 w-4 text-blue-500 shrink-0" />
              <span><strong>PostgreSQL Metadata DB:</strong> {FREE_TIER_LIMITS.DB_SIZE_MB} MB</span>
            </li>
            <li className="flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 text-amber-500 shrink-0" />
              <span><strong>Monthly Egress:</strong> {FREE_TIER_LIMITS.EGRESS_GB_PER_MONTH} GB/month (Supabase) &amp; 100 GB/month (Vercel)</span>
            </li>
            <li className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0" />
              <span><strong>Inactivity Pause:</strong> Free Supabase projects pause after {FREE_TIER_LIMITS.INACTIVITY_PAUSE_DAYS} days of zero requests (unpause anytime).</span>
            </li>
          </ul>
        </div>
      </div>

      <ConfirmModal
        open={emptyTrashOpen}
        title="Empty Recycle Bin?"
        description={`This will permanently delete ${deletedFiles.length} file(s) and free ${formatBytes(trashBytes)} of storage. This cannot be undone.`}
        confirmLabel="Empty Recycle Bin"
        danger
        onConfirm={async () => {
          await permanentlyDeleteFiles(deletedFiles);
          setEmptyTrashOpen(false);
        }}
        onCancel={() => setEmptyTrashOpen(false)}
      />
    </div>
  );
}
