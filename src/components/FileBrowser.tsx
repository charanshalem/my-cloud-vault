import React, { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowDownUp,
  CheckSquare,
  Download,
  Eye,
  Folder,
  FolderInput,
  FolderPlus,
  Grid,
  Info,
  List,
  Pencil,
  RotateCcw,
  Search,
  Square,
  Star,
  Trash2,
  Upload,
} from 'lucide-react';
import { useVault } from '../context/VaultContext';
import type { FileCategory, SortDirection, SortField, VaultFile, VaultFolder, ViewMode } from '../types';
import { formatBytes, formatDate } from '../utils/fileUtils';
import { FileIcon } from './FileIcon';
import { FilePreviewModal } from './FilePreviewModal';
import { FileDetailsDrawer } from './FileDetailsDrawer';
import { RenameFileModal } from './RenameFileModal';
import { MoveFilesModal } from './MoveFilesModal';
import { FolderModal } from './FolderModal';
import { ConfirmModal } from './ConfirmModal';

interface FileBrowserProps {
  title: string;
  subtitle?: string;
  files: VaultFile[];
  folders?: VaultFolder[];
  currentFolderId?: string | null;
  onOpenFolder?: (folder: VaultFolder) => void;
  allowUpload?: boolean;
  allowCreateFolder?: boolean;
  isRecycleBin?: boolean;
  showCategoryFilter?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  headerExtra?: React.ReactNode;
}

export function FileBrowser({
  title,
  subtitle,
  files,
  folders = [],
  currentFolderId = null,
  onOpenFolder,
  allowUpload = true,
  allowCreateFolder = false,
  isRecycleBin = false,
  showCategoryFilter = true,
  emptyTitle = 'No files here yet',
  emptyDescription = 'Upload files or drag and drop them anywhere in this area.',
  headerExtra,
}: FileBrowserProps) {
  const {
    activeFolders,
    uploadFiles,
    createFolder,
    renameFolder,
    deleteFolder,
    renameFile,
    moveFiles,
    softDeleteFiles,
    restoreFiles,
    permanentlyDeleteFiles,
    toggleStar,
    downloadFile,
  } = useVault();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<FileCategory | 'all'>('all');
  const [sortField, setSortField] = useState<SortField>('date');
  const [sortDir, setSortDir] = useState<SortDirection>('desc');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [isDragging, setIsDragging] = useState(false);

  // Modals & Drawers
  const [previewFile, setPreviewFile] = useState<VaultFile | null>(null);
  const [detailsFile, setDetailsFile] = useState<VaultFile | null>(null);
  const [renamingFile, setRenamingFile] = useState<VaultFile | null>(null);
  const [moveModalOpen, setMoveModalOpen] = useState(false);
  const [moveTargetIds, setMoveTargetIds] = useState<string[]>([]);
  const [folderModal, setFolderModal] = useState<{
    open: boolean;
    mode: 'create' | 'rename';
    folder?: VaultFolder;
  }>({ open: false, mode: 'create' });
  const [confirmDelete, setConfirmDelete] = useState<{
    open: boolean;
    files?: VaultFile[];
    folder?: VaultFolder;
    permanent?: boolean;
  }>({ open: false });

  const filteredFolders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return folders
      .filter((f) => !q || f.name.toLowerCase().includes(q))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [folders, searchQuery]);

  const filteredFiles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return files
      .filter((f) => {
        if (q && !f.file_name.toLowerCase().includes(q)) return false;
        if (categoryFilter !== 'all' && f.category !== categoryFilter) return false;
        return true;
      })
      .sort((a, b) => {
        let cmp = 0;
        if (sortField === 'name') {
          cmp = a.file_name.localeCompare(b.file_name);
        } else if (sortField === 'size') {
          cmp = a.file_size - b.file_size;
        } else {
          cmp = new Date(a.uploaded_at).getTime() - new Date(b.uploaded_at).getTime();
        }
        return sortDir === 'asc' ? cmp : -cmp;
      });
  }, [files, searchQuery, categoryFilter, sortField, sortDir]);

  const selectedFiles = useMemo(
    () => filteredFiles.filter((f) => selectedIds.has(f.id)),
    [filteredFiles, selectedIds]
  );

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === filteredFiles.length && filteredFiles.length > 0) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredFiles.map((f) => f.id)));
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (!allowUpload || isRecycleBin) return;
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      await uploadFiles(e.dataTransfer.files, currentFolderId);
    }
  };

  const handleBulkDownload = async () => {
    for (const f of selectedFiles) {
      await downloadFile(f);
    }
  };

  return (
    <div
      className="relative space-y-5"
      onDragOver={(e) => {
        if (allowUpload && !isRecycleBin) {
          e.preventDefault();
          setIsDragging(true);
        }
      }}
      onDragLeave={(e) => {
        if (e.currentTarget === e.target) setIsDragging(false);
      }}
      onDrop={handleDrop}
    >
      {/* Drag & Drop Overlay */}
      <AnimatePresence>
        {isDragging && allowUpload && !isRecycleBin && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-blue-600/15 backdrop-blur-sm border-4 border-dashed border-blue-500 flex items-center justify-center pointer-events-none"
          >
            <motion.div
              initial={{ scale: 0.92 }}
              animate={{ scale: 1 }}
              className="rounded-3xl glass-panel px-10 py-8 shadow-2xl text-center"
            >
              <Upload className="h-12 w-12 text-blue-600 mx-auto mb-3 animate-bounce" />
              <p className="text-lg font-bold text-slate-900 dark:text-slate-100">
                Drop files to upload to your vault
              </p>
              <p className="text-xs text-slate-500 mt-1">Max 50 MB per file on Supabase Free Tier</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
            {title}
          </h1>
          {subtitle && (
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{subtitle}</p>
          )}
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          {allowCreateFolder && !isRecycleBin && (
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setFolderModal({ open: true, mode: 'create' })}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              <FolderPlus className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              New Folder
            </motion.button>
          )}

          {allowUpload && !isRecycleBin && (
            <>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                className="hidden"
                onChange={(e) => {
                  if (e.target.files) uploadFiles(e.target.files, currentFolderId);
                  e.target.value = '';
                }}
              />
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-md shadow-blue-600/20 transition-all"
              >
                <Upload className="h-4 w-4" />
                Upload Files
              </motion.button>
            </>
          )}
        </div>
      </div>

      {headerExtra}

      {/* Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 glass-card p-3 rounded-2xl">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter current view by name..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {showCategoryFilter && (
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as FileCategory | 'all')}
              className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-700 dark:text-slate-200 focus:outline-none"
            >
              <option value="all">All Types</option>
              <option value="documents">Documents</option>
              <option value="images">Images</option>
              <option value="videos">Videos</option>
              <option value="audio">Audio</option>
              <option value="archives">Archives</option>
              <option value="other">Other</option>
            </select>
          )}

          <select
            value={sortField}
            onChange={(e) => setSortField(e.target.value as SortField)}
            className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-700 dark:text-slate-200 focus:outline-none"
          >
            <option value="date">Sort by Date</option>
            <option value="name">Sort by Name</option>
            <option value="size">Sort by Size</option>
          </select>

          <button
            onClick={() => setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))}
            className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700"
            title={`Sort ${sortDir === 'asc' ? 'Descending' : 'Ascending'}`}
          >
            <ArrowDownUp className="h-4 w-4" />
          </button>

          <div className="flex items-center rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-0.5">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-lg transition-colors ${
                viewMode === 'grid'
                  ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-xs'
                  : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-200'
              }`}
              aria-label="Grid view"
            >
              <Grid className="h-4 w-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-lg transition-colors ${
                viewMode === 'list'
                  ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-xs'
                  : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-200'
              }`}
              aria-label="List view"
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Bulk Selection Bar */}
      {filteredFiles.length > 0 && (
        <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-slate-100/80 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800">
          <button
            onClick={toggleSelectAll}
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-blue-600"
          >
            {selectedIds.size === filteredFiles.length ? (
              <CheckSquare className="h-4 w-4 text-blue-600" />
            ) : (
              <Square className="h-4 w-4 text-slate-400" />
            )}
            <span>
              {selectedIds.size > 0
                ? `${selectedIds.size} selected`
                : `Select all (${filteredFiles.length})`}
            </span>
          </button>

          <AnimatePresence>
            {selectedFiles.length > 0 && (
              <motion.div
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                className="flex items-center gap-2 flex-wrap"
              >
                {!isRecycleBin ? (
                  <>
                    <button
                      onClick={handleBulkDownload}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Download
                    </button>
                    <button
                      onClick={() => {
                        setMoveTargetIds(selectedFiles.map((f) => f.id));
                        setMoveModalOpen(true);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700"
                    >
                      <FolderInput className="h-3.5 w-3.5" />
                      Move
                    </button>
                    <button
                      onClick={() => {
                        softDeleteFiles(selectedFiles);
                        setSelectedIds(new Set());
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-900 hover:bg-rose-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={() => {
                        restoreFiles(selectedFiles);
                        setSelectedIds(new Set());
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Restore
                    </button>
                    <button
                      onClick={() =>
                        setConfirmDelete({ open: true, files: selectedFiles, permanent: true })
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-rose-600 text-white hover:bg-rose-700"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete Forever
                    </button>
                  </>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Folders Section */}
      {filteredFolders.length > 0 && (
        <div>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2.5">
            Folders ({filteredFolders.length})
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {filteredFolders.map((folder, idx) => (
              <motion.div
                key={folder.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.03 }}
                whileHover={{ y: -2 }}
                className="group flex items-center justify-between gap-2 p-3.5 rounded-2xl glass-card cursor-pointer hover:border-blue-400 dark:hover:border-blue-600"
                onClick={() => onOpenFolder?.(folder)}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Folder className="h-7 w-7 shrink-0" style={{ color: folder.color }} />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                      {folder.name}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {formatDate(folder.created_at)}
                    </p>
                  </div>
                </div>
                <div
                  className="flex items-center gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    onClick={() => setFolderModal({ open: true, mode: 'rename', folder })}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-slate-100 dark:hover:bg-slate-800"
                    title="Rename folder"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => setConfirmDelete({ open: true, folder, permanent: true })}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-slate-100 dark:hover:bg-slate-800"
                    title="Delete folder"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {filteredFiles.length === 0 && filteredFolders.length === 0 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="rounded-3xl border-2 border-dashed border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-900/40 p-12 text-center"
        >
          <Upload className="h-10 w-10 text-slate-400 mx-auto mb-3" />
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            {searchQuery ? 'No matching files found' : emptyTitle}
          </h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-md mx-auto">
            {searchQuery ? 'Try adjusting your search query or file type filter.' : emptyDescription}
          </p>
          {allowUpload && !isRecycleBin && !searchQuery && (
            <button
              onClick={() => fileInputRef.current?.click()}
              className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold bg-blue-600 hover:bg-blue-700 text-white"
            >
              <Upload className="h-4 w-4" />
              Select Files to Upload
            </button>
          )}
        </motion.div>
      )}

      {/* Files Grid View */}
      {filteredFiles.length > 0 && viewMode === 'grid' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
          {filteredFiles.map((file, idx) => {
            const selected = selectedIds.has(file.id);
            return (
              <motion.div
                key={file.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(idx * 0.025, 0.25) }}
                whileHover={{ y: -3 }}
                className={`group relative flex flex-col justify-between rounded-2xl border p-4 bg-white/90 dark:bg-slate-900/80 backdrop-blur-md transition-all ${
                  selected
                    ? 'border-blue-500 ring-2 ring-blue-500/20 shadow-md'
                    : 'border-slate-200/80 dark:border-slate-800/80 hover:border-blue-300 dark:hover:border-slate-700 hover:shadow-lg hover:shadow-slate-900/5 dark:hover:shadow-black/30'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <button
                      onClick={() => toggleSelect(file.id)}
                      className="text-slate-400 hover:text-blue-600 shrink-0"
                      aria-label={`Select ${file.file_name}`}
                    >
                      {selected ? (
                        <CheckSquare className="h-4 w-4 text-blue-600" />
                      ) : (
                        <Square className="h-4 w-4" />
                      )}
                    </button>
                    <div
                      onClick={() => !isRecycleBin && setPreviewFile(file)}
                      className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 cursor-pointer shrink-0 group-hover:scale-105 transition-transform"
                    >
                      <FileIcon category={file.category} extension={file.file_extension} className="h-6 w-6" />
                    </div>
                  </div>

                  {!isRecycleBin && (
                    <div className="flex items-center gap-0.5">
                      <button
                        onClick={() => setDetailsFile(file)}
                        className="p-1.5 rounded-lg text-slate-300 dark:text-slate-600 hover:text-blue-500 transition-colors"
                        title="File details & link"
                      >
                        <Info className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => toggleStar(file)}
                        className={`p-1.5 rounded-lg transition-colors ${
                          file.is_starred
                            ? 'text-amber-400'
                            : 'text-slate-300 dark:text-slate-600 hover:text-amber-400'
                        }`}
                        aria-label="Toggle star"
                      >
                        <Star className="h-4 w-4" fill={file.is_starred ? 'currentColor' : 'none'} />
                      </button>
                    </div>
                  )}
                </div>

                <div
                  className="mt-3 cursor-pointer"
                  onClick={() => !isRecycleBin && setPreviewFile(file)}
                >
                  <p
                    className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate"
                    title={file.file_name}
                  >
                    {file.file_name}
                  </p>
                  <div className="mt-1 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="uppercase font-medium px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[10px]">
                      {file.file_extension || 'FILE'}
                    </span>
                    <span>{formatBytes(file.file_size)}</span>
                  </div>
                  <p className="mt-1 text-[11px] text-slate-400 dark:text-slate-500">
                    {formatDate(file.uploaded_at)}
                  </p>
                </div>

                <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-1">
                  {!isRecycleBin ? (
                    <>
                      <button
                        onClick={() => setPreviewFile(file)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-slate-100 dark:hover:bg-slate-800"
                        title="Preview"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => downloadFile(file)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-slate-100 dark:hover:bg-slate-800"
                        title="Download"
                      >
                        <Download className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => setRenamingFile(file)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-slate-100 dark:hover:bg-slate-800"
                        title="Rename"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => {
                          setMoveTargetIds([file.id]);
                          setMoveModalOpen(true);
                        }}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-slate-100 dark:hover:bg-slate-800"
                        title="Move"
                      >
                        <FolderInput className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => softDeleteFiles([file])}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50"
                        title="Move to Recycle Bin"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={() => restoreFiles([file])}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/50"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        Restore
                      </button>
                      <button
                        onClick={() =>
                          setConfirmDelete({ open: true, files: [file], permanent: true })
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete Forever
                      </button>
                    </>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Files List View */}
      {filteredFiles.length > 0 && viewMode === 'list' && (
        <div className="rounded-2xl glass-card overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-500 dark:text-slate-400">
                <th className="py-3 px-4 w-10">
                  <button onClick={toggleSelectAll}>
                    {selectedIds.size === filteredFiles.length ? (
                      <CheckSquare className="h-4 w-4 text-blue-600" />
                    ) : (
                      <Square className="h-4 w-4" />
                    )}
                  </button>
                </th>
                <th className="py-3 px-2">Name</th>
                <th className="py-3 px-3 hidden sm:table-cell">Type</th>
                <th className="py-3 px-3">Size</th>
                <th className="py-3 px-3 hidden md:table-cell">Uploaded</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
              {filteredFiles.map((file) => {
                const selected = selectedIds.has(file.id);
                return (
                  <tr
                    key={file.id}
                    className={`hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors ${
                      selected ? 'bg-blue-50/50 dark:bg-blue-950/20' : ''
                    }`}
                  >
                    <td className="py-3 px-4">
                      <button onClick={() => toggleSelect(file.id)}>
                        {selected ? (
                          <CheckSquare className="h-4 w-4 text-blue-600" />
                        ) : (
                          <Square className="h-4 w-4 text-slate-400" />
                        )}
                      </button>
                    </td>
                    <td className="py-3 px-2 max-w-[200px] sm:max-w-xs">
                      <div
                        className="flex items-center gap-2.5 cursor-pointer"
                        onClick={() => !isRecycleBin && setPreviewFile(file)}
                      >
                        <FileIcon category={file.category} extension={file.file_extension} className="h-5 w-5 shrink-0" />
                        <span className="font-medium text-slate-900 dark:text-slate-100 truncate">
                          {file.file_name}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-3 hidden sm:table-cell text-xs uppercase text-slate-500">
                      {file.file_extension || 'file'}
                    </td>
                    <td className="py-3 px-3 text-xs text-slate-600 dark:text-slate-400 whitespace-nowrap">
                      {formatBytes(file.file_size)}
                    </td>
                    <td className="py-3 px-3 hidden md:table-cell text-xs text-slate-500 whitespace-nowrap">
                      {formatDate(file.uploaded_at)}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        {!isRecycleBin ? (
                          <>
                            <button
                              onClick={() => setDetailsFile(file)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600"
                              title="Details"
                            >
                              <Info className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => toggleStar(file)}
                              className={`p-1.5 rounded-lg ${
                                file.is_starred ? 'text-amber-400' : 'text-slate-400 hover:text-amber-400'
                              }`}
                            >
                              <Star className="h-4 w-4" fill={file.is_starred ? 'currentColor' : 'none'} />
                            </button>
                            <button
                              onClick={() => setPreviewFile(file)}
                              className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600"
                              title="Preview"
                            >
                              <Eye className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => downloadFile(file)}
                              className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600"
                              title="Download"
                            >
                              <Download className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => setRenamingFile(file)}
                              className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600"
                              title="Rename"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => {
                                setMoveTargetIds([file.id]);
                                setMoveModalOpen(true);
                              }}
                              className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600"
                              title="Move"
                            >
                              <FolderInput className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => softDeleteFiles([file])}
                              className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600"
                              title="Delete"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              onClick={() => restoreFiles([file])}
                              className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40"
                              title="Restore"
                            >
                              <RotateCcw className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() =>
                                setConfirmDelete({ open: true, files: [file], permanent: true })
                              }
                              className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                              title="Delete Forever"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Modals & Drawers */}
      <FilePreviewModal
        file={previewFile}
        onClose={() => setPreviewFile(null)}
        onDownload={downloadFile}
      />

      <FileDetailsDrawer
        file={detailsFile}
        folders={activeFolders}
        onClose={() => setDetailsFile(null)}
        onPreview={(f) => setPreviewFile(f)}
        onDownload={downloadFile}
        onRename={(f) => setRenamingFile(f)}
        onToggleStar={toggleStar}
        onDelete={(f) => softDeleteFiles([f])}
      />

      <RenameFileModal
        file={renamingFile}
        onSubmit={renameFile}
        onClose={() => setRenamingFile(null)}
      />

      <MoveFilesModal
        open={moveModalOpen}
        fileCount={moveTargetIds.length}
        folders={activeFolders}
        currentFolderId={currentFolderId}
        onMove={async (targetId) => {
          await moveFiles(moveTargetIds, targetId);
          setSelectedIds(new Set());
        }}
        onClose={() => setMoveModalOpen(false)}
      />

      <FolderModal
        open={folderModal.open}
        mode={folderModal.mode}
        initialName={folderModal.folder?.name}
        initialColor={folderModal.folder?.color}
        onSubmit={async (name, color) => {
          if (folderModal.mode === 'create') {
            await createFolder(name, currentFolderId, color);
          } else if (folderModal.folder) {
            await renameFolder(folderModal.folder.id, name);
          }
        }}
        onClose={() => setFolderModal({ open: false, mode: 'create' })}
      />

      <ConfirmModal
        open={confirmDelete.open}
        title={
          confirmDelete.folder
            ? `Delete folder "${confirmDelete.folder.name}"?`
            : `Permanently delete ${confirmDelete.files?.length ?? 0} file(s)?`
        }
        description={
          confirmDelete.folder
            ? 'This will remove the folder permanently. Any files inside will be moved to root (My Files).'
            : 'This action cannot be undone. The files will be permanently erased from your private Supabase Storage.'
        }
        confirmLabel="Delete Forever"
        danger
        onConfirm={async () => {
          if (confirmDelete.folder) {
            await deleteFolder(confirmDelete.folder, true);
          } else if (confirmDelete.files) {
            await permanentlyDeleteFiles(confirmDelete.files);
            setSelectedIds(new Set());
          }
          setConfirmDelete({ open: false });
        }}
        onCancel={() => setConfirmDelete({ open: false })}
      />
    </div>
  );
}
