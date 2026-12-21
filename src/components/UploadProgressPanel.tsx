import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, AlertCircle, Loader2, X, UploadCloud } from 'lucide-react';
import { useVault } from '../context/VaultContext';
import { formatBytes } from '../utils/fileUtils';

export function UploadProgressPanel() {
  const { uploads, clearCompletedUploads } = useVault();

  if (uploads.length === 0) return null;

  const activeCount = uploads.filter((u) => u.status === 'uploading' || u.status === 'pending').length;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 24 }}
        className="fixed bottom-4 left-4 z-40 w-80 sm:w-96 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl shadow-slate-900/10 dark:shadow-black/50 overflow-hidden"
      >
        <div className="flex items-center justify-between px-4 py-3 bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <UploadCloud className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            <span className="text-xs font-semibold text-slate-800 dark:text-slate-100">
              {activeCount > 0 ? `Uploading ${activeCount} file${activeCount > 1 ? 's' : ''}...` : 'Uploads finished'}
            </span>
          </div>
          {activeCount === 0 && (
            <button
              onClick={clearCompletedUploads}
              className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 rounded-lg"
              aria-label="Clear upload list"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="max-h-56 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
          {uploads.map((item) => (
            <div key={item.id} className="px-4 py-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-800 dark:text-slate-200 truncate">
                  {item.fileName}
                </span>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    {formatBytes(item.fileSize)}
                  </span>
                  {item.status === 'uploading' && (
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-blue-500" />
                  )}
                  {item.status === 'completed' && (
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                  )}
                  {item.status === 'error' && (
                    <AlertCircle className="h-3.5 w-3.5 text-rose-500" />
                  )}
                </div>
              </div>

              <div className="mt-1.5 h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-200 ${
                    item.status === 'error'
                      ? 'bg-rose-500'
                      : item.status === 'completed'
                      ? 'bg-emerald-500'
                      : 'bg-blue-600'
                  }`}
                  style={{ width: `${item.progress}%` }}
                />
              </div>

              {item.error && (
                <p className="mt-1 text-[11px] text-rose-500 truncate">{item.error}</p>
              )}
            </div>
          ))}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
