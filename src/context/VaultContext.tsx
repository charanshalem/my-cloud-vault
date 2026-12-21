import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';
import { FREE_TIER_LIMITS, isSupabaseConfigured } from '../lib/supabase';
import * as vaultService from '../services/vaultService';
import type { FileActivity, FileCategory, UploadProgressItem, VaultFile, VaultFolder } from '../types';
import { sanitizeFileName, validateFileForUpload } from '../utils/fileUtils';

interface VaultContextValue {
  files: VaultFile[];
  activeFiles: VaultFile[];
  deletedFiles: VaultFile[];
  folders: VaultFolder[];
  activeFolders: VaultFolder[];
  activities: FileActivity[];
  loading: boolean;
  uploads: UploadProgressItem[];
  usedStorageBytes: number;
  quotaBytes: number;
  availableStorageBytes: number;
  usagePercent: number;
  categoryBreakdown: Record<FileCategory, { count: number; bytes: number }>;
  refreshVault: () => Promise<void>;
  uploadFiles: (fileList: FileList | File[], folderId?: string | null) => Promise<void>;
  clearCompletedUploads: () => void;
  createFolder: (name: string, parentId?: string | null, color?: string) => Promise<void>;
  renameFolder: (folderId: string, newName: string) => Promise<void>;
  deleteFolder: (folder: VaultFolder, permanent?: boolean) => Promise<void>;
  renameFile: (file: VaultFile, newName: string) => Promise<void>;
  moveFiles: (fileIds: string[], targetFolderId: string | null) => Promise<void>;
  softDeleteFiles: (files: VaultFile[]) => Promise<void>;
  restoreFiles: (files: VaultFile[]) => Promise<void>;
  permanentlyDeleteFiles: (files: VaultFile[]) => Promise<void>;
  toggleStar: (file: VaultFile) => Promise<void>;
  downloadFile: (file: VaultFile) => Promise<void>;
}

const VaultContext = createContext<VaultContextValue | undefined>(undefined);

export function VaultProvider({ children }: { children: React.ReactNode }) {
  const { user, session, profile } = useAuth();
  const { showToast } = useToast();

  const [files, setFiles] = useState<VaultFile[]>([]);
  const [folders, setFolders] = useState<VaultFolder[]>([]);
  const [activities, setActivities] = useState<FileActivity[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploads, setUploads] = useState<UploadProgressItem[]>([]);

  const refreshVault = useCallback(async () => {
    if (!user || !isSupabaseConfigured) {
      setFiles([]);
      setFolders([]);
      setActivities([]);
      return;
    }

    setLoading(true);
    try {
      const data = await vaultService.fetchAllVaultData(user.id);
      setFiles(data.files);
      setFolders(data.folders);
      setActivities(data.activities);
    } catch (err) {
      showToast('error', 'Failed to load vault', err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  }, [user, showToast]);

  useEffect(() => {
    refreshVault();
  }, [refreshVault]);

  const activeFiles = useMemo(() => files.filter((f) => !f.is_deleted), [files]);
  const deletedFiles = useMemo(() => files.filter((f) => f.is_deleted), [files]);
  const activeFolders = useMemo(() => folders.filter((f) => !f.is_deleted), [folders]);

  // Total storage includes both active and recycle-bin files until permanently deleted
  const usedStorageBytes = useMemo(
    () => files.reduce((acc, f) => acc + (Number(f.file_size) || 0), 0),
    [files]
  );

  const quotaBytes = profile?.storage_quota_bytes || FREE_TIER_LIMITS.MAX_STORAGE_BYTES;
  const availableStorageBytes = Math.max(0, quotaBytes - usedStorageBytes);
  const usagePercent = Math.min(100, (usedStorageBytes / quotaBytes) * 100);

  const categoryBreakdown = useMemo(() => {
    const base: Record<FileCategory, { count: number; bytes: number }> = {
      documents: { count: 0, bytes: 0 },
      images: { count: 0, bytes: 0 },
      videos: { count: 0, bytes: 0 },
      audio: { count: 0, bytes: 0 },
      archives: { count: 0, bytes: 0 },
      other: { count: 0, bytes: 0 },
    };

    for (const f of activeFiles) {
      const cat = f.category in base ? f.category : 'other';
      base[cat].count += 1;
      base[cat].bytes += Number(f.file_size) || 0;
    }
    return base;
  }, [activeFiles]);

  const uploadFiles = async (fileList: FileList | File[], folderId: string | null = null) => {
    if (!user || !session?.access_token) {
      showToast('error', 'Authentication required', 'Please sign in to upload files.');
      return;
    }

    const candidates = Array.from(fileList);
    if (candidates.length === 0) return;

    let remaining = availableStorageBytes;

    for (const file of candidates) {
      const cleanName = sanitizeFileName(file.name);
      const isDuplicate = activeFiles.some(
        (existing) =>
          existing.folder_id === folderId &&
          existing.file_name.toLowerCase() === cleanName.toLowerCase() &&
          existing.file_size === file.size
      );

      if (isDuplicate) {
        showToast('warning', 'Duplicate skipped', `"${cleanName}" already exists in this folder.`);
        continue;
      }

      const validationError = validateFileForUpload(
        file,
        FREE_TIER_LIMITS.MAX_FILE_SIZE_BYTES,
        remaining
      );

      if (validationError) {
        showToast('error', 'Upload blocked', validationError);
        continue;
      }

      remaining -= file.size;
      const uploadId = crypto.randomUUID();
      setUploads((prev) => [
        ...prev,
        {
          id: uploadId,
          fileName: cleanName,
          fileSize: file.size,
          progress: 0,
          status: 'uploading',
        },
      ]);

      try {
        await vaultService.uploadFileWithProgress({
          file,
          ownerId: user.id,
          folderId,
          accessToken: session.access_token,
          onProgress: (pct) => {
            setUploads((prev) =>
              prev.map((u) => (u.id === uploadId ? { ...u, progress: pct } : u))
            );
          },
        });

        setUploads((prev) =>
          prev.map((u) => (u.id === uploadId ? { ...u, progress: 100, status: 'completed' } : u))
        );
        showToast('success', 'Uploaded', `"${cleanName}" saved to your private vault.`);
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Upload failed';
        setUploads((prev) =>
          prev.map((u) => (u.id === uploadId ? { ...u, status: 'error', error: msg } : u))
        );
        showToast('error', `Failed to upload ${cleanName}`, msg);
      }
    }

    await refreshVault();
  };

  const clearCompletedUploads = () => {
    setUploads((prev) => prev.filter((u) => u.status === 'uploading' || u.status === 'pending'));
  };

  const createFolder = async (name: string, parentId: string | null = null, color = '#3b82f6') => {
    if (!user) return;
    try {
      await vaultService.createFolder(user.id, name, parentId, color);
      showToast('success', 'Folder created', `"${name.trim()}" is ready.`);
      await refreshVault();
    } catch (err) {
      showToast('error', 'Could not create folder', err instanceof Error ? err.message : 'Error');
    }
  };

  const renameFolder = async (folderId: string, newName: string) => {
    if (!user) return;
    try {
      await vaultService.renameFolder(user.id, folderId, newName);
      showToast('success', 'Folder renamed', `Renamed to "${newName.trim()}".`);
      await refreshVault();
    } catch (err) {
      showToast('error', 'Rename failed', err instanceof Error ? err.message : 'Error');
    }
  };

  const deleteFolder = async (folder: VaultFolder, permanent = false) => {
    if (!user) return;
    try {
      await vaultService.deleteFolder(user.id, folder, permanent);
      showToast('success', permanent ? 'Folder deleted permanently' : 'Folder deleted', `"${folder.name}" removed.`);
      await refreshVault();
    } catch (err) {
      showToast('error', 'Delete failed', err instanceof Error ? err.message : 'Error');
    }
  };

  const renameFile = async (file: VaultFile, newName: string) => {
    if (!user) return;
    try {
      await vaultService.renameFile(user.id, file, newName);
      showToast('success', 'File renamed', `Renamed to "${newName.trim()}".`);
      await refreshVault();
    } catch (err) {
      showToast('error', 'Rename failed', err instanceof Error ? err.message : 'Error');
    }
  };

  const moveFiles = async (fileIds: string[], targetFolderId: string | null) => {
    if (!user || fileIds.length === 0) return;
    try {
      await vaultService.moveFiles(user.id, fileIds, targetFolderId);
      showToast('success', 'Files moved', `Moved ${fileIds.length} item${fileIds.length > 1 ? 's' : ''}.`);
      await refreshVault();
    } catch (err) {
      showToast('error', 'Move failed', err instanceof Error ? err.message : 'Error');
    }
  };

  const softDeleteFiles = async (targetFiles: VaultFile[]) => {
    if (!user || targetFiles.length === 0) return;
    try {
      await vaultService.softDeleteFiles(user.id, targetFiles);
      showToast('info', 'Moved to Recycle Bin', `${targetFiles.length} item${targetFiles.length > 1 ? 's' : ''} moved to Recycle Bin.`);
      await refreshVault();
    } catch (err) {
      showToast('error', 'Delete failed', err instanceof Error ? err.message : 'Error');
    }
  };

  const restoreFiles = async (targetFiles: VaultFile[]) => {
    if (!user || targetFiles.length === 0) return;
    try {
      await vaultService.restoreFiles(user.id, targetFiles);
      showToast('success', 'Restored', `${targetFiles.length} item${targetFiles.length > 1 ? 's' : ''} restored.`);
      await refreshVault();
    } catch (err) {
      showToast('error', 'Restore failed', err instanceof Error ? err.message : 'Error');
    }
  };

  const permanentlyDeleteFiles = async (targetFiles: VaultFile[]) => {
    if (!user || targetFiles.length === 0) return;
    try {
      await vaultService.permanentlyDeleteFiles(user.id, targetFiles);
      showToast('success', 'Permanently deleted', `${targetFiles.length} item${targetFiles.length > 1 ? 's' : ''} removed forever.`);
      await refreshVault();
    } catch (err) {
      showToast('error', 'Permanent delete failed', err instanceof Error ? err.message : 'Error');
    }
  };

  const toggleStar = async (file: VaultFile) => {
    if (!user) return;
    try {
      const starred = await vaultService.toggleStarFile(user.id, file);
      setFiles((prev) => prev.map((f) => (f.id === file.id ? { ...f, is_starred: starred } : f)));
      showToast('success', starred ? 'Added to Starred' : 'Removed from Starred', file.file_name);
    } catch (err) {
      showToast('error', 'Could not update star', err instanceof Error ? err.message : 'Error');
    }
  };

  const downloadFile = async (file: VaultFile) => {
    if (!user) return;
    try {
      await vaultService.downloadPrivateFile(user.id, file);
      showToast('success', 'Download started', file.file_name);
    } catch (err) {
      showToast('error', 'Download failed', err instanceof Error ? err.message : 'Error');
    }
  };

  return (
    <VaultContext.Provider
      value={{
        files,
        activeFiles,
        deletedFiles,
        folders,
        activeFolders,
        activities,
        loading,
        uploads,
        usedStorageBytes,
        quotaBytes,
        availableStorageBytes,
        usagePercent,
        categoryBreakdown,
        refreshVault,
        uploadFiles,
        clearCompletedUploads,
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
      }}
    >
      {children}
    </VaultContext.Provider>
  );
}

export function useVault() {
  const ctx = useContext(VaultContext);
  if (!ctx) throw new Error('useVault must be used within VaultProvider');
  return ctx;
}
