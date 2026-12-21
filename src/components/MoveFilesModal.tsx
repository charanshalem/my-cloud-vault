import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Folder, FolderInput, Home, X } from 'lucide-react';
import type { VaultFolder } from '../types';

interface MoveFilesModalProps {
  open: boolean;
  fileCount: number;
  folders: VaultFolder[];
  currentFolderId?: string | null;
  onMove: (targetFolderId: string | null) => Promise<void>;
  onClose: () => void;
}

export function MoveFilesModal({
  open,
  fileCount,
  folders,
  currentFolderId,
  onMove,
  onClose,
}: MoveFilesModalProps) {
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);
  const [moving, setMoving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMoving(true);
    try {
      await onMove(selectedFolderId);
      onClose();
    } finally {
      setMoving(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-blue-100 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400">
                  <FolderInput className="h-5 w-5" />
                </div>
                <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  Move {fileCount} {fileCount === 1 ? 'File' : 'Files'}
                </h3>
              </div>
              <button
                onClick={onClose}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4">
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">
                Select destination folder:
              </p>

              <div className="max-h-64 overflow-y-auto space-y-1.5 rounded-xl border border-slate-200 dark:border-slate-800 p-2">
                <button
                  type="button"
                  onClick={() => setSelectedFolderId(null)}
                  disabled={currentFolderId === null}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-left transition-colors ${
                    selectedFolderId === null
                      ? 'bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 font-medium'
                      : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                  } disabled:opacity-40`}
                >
                  <Home className="h-4 w-4 shrink-0" />
                  <span>My Files (Root)</span>
                </button>

                {folders.map((folder) => (
                  <button
                    key={folder.id}
                    type="button"
                    onClick={() => setSelectedFolderId(folder.id)}
                    disabled={folder.id === currentFolderId}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-left transition-colors ${
                      selectedFolderId === folder.id
                        ? 'bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 font-medium'
                        : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                    } disabled:opacity-40`}
                  >
                    <Folder className="h-4 w-4 shrink-0" style={{ color: folder.color }} />
                    <span className="truncate">{folder.name}</span>
                  </button>
                ))}
              </div>

              <div className="mt-5 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={moving}
                  className="px-4 py-2 rounded-xl text-sm font-semibold bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-50"
                >
                  {moving ? 'Moving...' : 'Move Here'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
