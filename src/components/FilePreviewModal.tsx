import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Download, Loader2, X, FileWarning } from 'lucide-react';
import type { VaultFile } from '../types';
import { getSignedFileUrl } from '../services/vaultService';
import { formatBytes, formatDate, isPreviewable } from '../utils/fileUtils';
import { FileIcon } from './FileIcon';

interface FilePreviewModalProps {
  file: VaultFile | null;
  onClose: () => void;
  onDownload: (file: VaultFile) => void;
}

export function FilePreviewModal({ file, onClose, onDownload }: FilePreviewModalProps) {
  const [signedUrl, setSignedUrl] = useState<string | null>(null);
  const [textContent, setTextContent] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const previewType = file ? isPreviewable(file.file_name, file.mime_type) : null;

  useEffect(() => {
    if (!file) {
      setSignedUrl(null);
      setTextContent(null);
      setError(null);
      return;
    }

    if (!previewType) {
      setSignedUrl(null);
      setTextContent(null);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);
    setTextContent(null);

    getSignedFileUrl(file.storage_path, 3600)
      .then(async (url) => {
        if (cancelled) return;
        setSignedUrl(url);
        if (previewType === 'text') {
          const res = await fetch(url);
          if (!res.ok) throw new Error('Failed to load text file preview.');
          const txt = await res.text();
          if (!cancelled) setTextContent(txt.slice(0, 200000)); // Cap preview at 200k chars
        }
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Preview failed');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [file, previewType]);

  return (
    <AnimatePresence>
      {file && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-6 bg-slate-950/80 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            className="flex flex-col w-full max-w-5xl max-h-[92vh] rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-4 px-4 sm:px-6 py-3.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/90">
              <div className="flex items-center gap-3 min-w-0">
                <FileIcon category={file.category} extension={file.file_extension} className="h-6 w-6 shrink-0" />
                <div className="min-w-0">
                  <h3 className="text-sm sm:text-base font-semibold text-slate-900 dark:text-slate-100 truncate">
                    {file.file_name}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {formatBytes(file.file_size)} • {file.file_extension ? `.${file.file_extension.toUpperCase()}` : file.mime_type} • {formatDate(file.uploaded_at)}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => onDownload(file)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-medium bg-blue-600 hover:bg-blue-700 text-white transition-colors"
                >
                  <Download className="h-4 w-4" />
                  <span className="hidden sm:inline">Download</span>
                </button>
                <button
                  onClick={onClose}
                  className="p-2 rounded-xl text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-800 dark:text-slate-400 transition-colors"
                  aria-label="Close preview"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-auto p-4 sm:p-6 flex items-center justify-center bg-slate-100 dark:bg-slate-950/70 min-h-[320px]">
              {loading && (
                <div className="flex flex-col items-center gap-3 text-slate-500">
                  <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
                  <p className="text-sm">Generating secure preview...</p>
                </div>
              )}

              {!loading && error && (
                <div className="text-center max-w-md space-y-3">
                  <FileWarning className="h-12 w-12 text-rose-500 mx-auto" />
                  <p className="text-sm font-medium text-slate-800 dark:text-slate-200">{error}</p>
                  <button
                    onClick={() => onDownload(file)}
                    className="px-4 py-2 rounded-xl text-sm font-medium bg-blue-600 text-white hover:bg-blue-700"
                  >
                    Download Instead
                  </button>
                </div>
              )}

              {!loading && !error && !previewType && (
                <div className="text-center max-w-md space-y-3 p-6">
                  <FileIcon category={file.category} extension={file.file_extension} className="h-16 w-16 mx-auto" />
                  <h4 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                    Preview not available for .{file.file_extension || 'this'} files
                  </h4>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    Download the file securely to open it on your device.
                  </p>
                  <button
                    onClick={() => onDownload(file)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-blue-600 text-white hover:bg-blue-700"
                  >
                    <Download className="h-4 w-4" />
                    Download File
                  </button>
                </div>
              )}

              {!loading && !error && signedUrl && previewType === 'image' && (
                <img
                  src={signedUrl}
                  alt={file.file_name}
                  className="max-w-full max-h-[72vh] object-contain rounded-lg shadow-md"
                />
              )}

              {!loading && !error && signedUrl && previewType === 'pdf' && (
                <iframe
                  src={signedUrl}
                  title={file.file_name}
                  className="w-full h-[72vh] rounded-lg border border-slate-200 dark:border-slate-800 bg-white"
                />
              )}

              {!loading && !error && previewType === 'text' && textContent !== null && (
                <pre className="w-full h-[68vh] overflow-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 text-xs sm:text-sm font-mono text-slate-800 dark:text-slate-200 whitespace-pre-wrap break-words">
                  {textContent}
                </pre>
              )}

              {!loading && !error && signedUrl && previewType === 'video' && (
                <video
                  src={signedUrl}
                  controls
                  className="max-w-full max-h-[72vh] rounded-xl shadow-lg bg-black"
                />
              )}

              {!loading && !error && signedUrl && previewType === 'audio' && (
                <div className="w-full max-w-md p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-lg text-center space-y-4">
                  <FileIcon category="audio" extension={file.file_extension} className="h-14 w-14 mx-auto" />
                  <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                    {file.file_name}
                  </p>
                  <audio src={signedUrl} controls className="w-full" />
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
