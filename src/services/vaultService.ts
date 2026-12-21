import { supabase, VAULT_BUCKET } from '../lib/supabase';
import type { FileActivity, VaultFile, VaultFolder } from '../types';
import { categorizeFile, getFileExtension, sanitizeFileName } from '../utils/fileUtils';

export async function logActivity(params: {
  ownerId: string;
  action: string;
  itemName: string;
  fileId?: string | null;
  folderId?: string | null;
  details?: Record<string, unknown>;
}) {
  await supabase.from('file_activity').insert({
    owner_id: params.ownerId,
    file_id: params.fileId ?? null,
    folder_id: params.folderId ?? null,
    action: params.action,
    item_name: params.itemName,
    details: params.details ?? {},
  });
}

export async function fetchAllVaultData(ownerId: string): Promise<{
  files: VaultFile[];
  folders: VaultFolder[];
  starredIds: Set<string>;
  activities: FileActivity[];
}> {
  const [filesRes, foldersRes, starredRes, activityRes] = await Promise.all([
    supabase
      .from('files')
      .select('*')
      .eq('owner_id', ownerId)
      .order('uploaded_at', { ascending: false }),
    supabase
      .from('folders')
      .select('*')
      .eq('owner_id', ownerId)
      .order('name', { ascending: true }),
    supabase
      .from('starred_files')
      .select('file_id')
      .eq('owner_id', ownerId),
    supabase
      .from('file_activity')
      .select('*')
      .eq('owner_id', ownerId)
      .order('created_at', { ascending: false })
      .limit(30),
  ]);

  if (filesRes.error) throw new Error(filesRes.error.message);
  if (foldersRes.error) throw new Error(foldersRes.error.message);
  if (starredRes.error) throw new Error(starredRes.error.message);
  if (activityRes.error) throw new Error(activityRes.error.message);

  const starredIds = new Set((starredRes.data ?? []).map((s) => s.file_id as string));
  const files = ((filesRes.data ?? []) as VaultFile[]).map((f) => ({
    ...f,
    is_starred: starredIds.has(f.id),
  }));

  return {
    files,
    folders: (foldersRes.data ?? []) as VaultFolder[],
    starredIds,
    activities: (activityRes.data ?? []) as FileActivity[],
  };
}

export async function uploadFileWithProgress(params: {
  file: File;
  ownerId: string;
  folderId: string | null;
  accessToken: string;
  onProgress: (percent: number) => void;
}): Promise<VaultFile> {
  const { file, ownerId, folderId, accessToken, onProgress } = params;
  const cleanName = sanitizeFileName(file.name) || 'untitled';
  const ext = getFileExtension(cleanName);
  const mimeType = file.type || 'application/octet-stream';
  const category = categorizeFile(cleanName, mimeType);
  const uniqueId = crypto.randomUUID();
  const storagePath = `${ownerId}/${uniqueId}-${cleanName}`;

  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
  const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;
  const uploadUrl = `${supabaseUrl}/storage/v1/object/${VAULT_BUCKET}/${encodeURI(storagePath)}`;

  await new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', uploadUrl, true);
    xhr.setRequestHeader('Authorization', `Bearer ${accessToken}`);
    xhr.setRequestHeader('apikey', supabaseAnonKey);
    xhr.setRequestHeader('Content-Type', mimeType);
    xhr.setRequestHeader('x-upsert', 'false');

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        const pct = Math.round((event.loaded / event.total) * 100);
        onProgress(pct);
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        onProgress(100);
        resolve();
      } else {
        let errMsg = `Upload failed (${xhr.status})`;
        try {
          const parsed = JSON.parse(xhr.responseText);
          if (parsed?.message || parsed?.error) {
            errMsg = parsed.message || parsed.error;
          }
        } catch {
          // ignore JSON parse error
        }
        reject(new Error(errMsg));
      }
    };

    xhr.onerror = () => reject(new Error('Network error during file upload.'));
    xhr.send(file);
  });

  const { data, error } = await supabase
    .from('files')
    .insert({
      owner_id: ownerId,
      folder_id: folderId,
      file_name: cleanName,
      original_file_name: file.name,
      file_extension: ext,
      mime_type: mimeType,
      category,
      file_size: file.size,
      storage_path: storagePath,
      is_deleted: false,
    })
    .select('*')
    .single();

  if (error) {
    // Rollback orphaned storage object if DB insert fails
    await supabase.storage.from(VAULT_BUCKET).remove([storagePath]);
    throw new Error(error.message);
  }

  await logActivity({
    ownerId,
    action: 'upload',
    itemName: cleanName,
    fileId: data.id,
    folderId,
    details: { size: file.size, category },
  });

  return { ...(data as VaultFile), is_starred: false };
}

export async function createFolder(ownerId: string, name: string, parentId: string | null, color = '#3b82f6'): Promise<VaultFolder> {
  const trimmed = name.trim();
  if (!trimmed) throw new Error('Folder name cannot be empty.');

  const { data, error } = await supabase
    .from('folders')
    .insert({
      owner_id: ownerId,
      name: trimmed,
      parent_id: parentId,
      color,
    })
    .select('*')
    .single();

  if (error) throw new Error(error.message);

  await logActivity({
    ownerId,
    action: 'create_folder',
    itemName: trimmed,
    folderId: data.id,
  });

  return data as VaultFolder;
}

export async function renameFolder(ownerId: string, folderId: string, newName: string) {
  const trimmed = newName.trim();
  if (!trimmed) throw new Error('Folder name cannot be empty.');

  const { error } = await supabase
    .from('folders')
    .update({ name: trimmed })
    .eq('id', folderId)
    .eq('owner_id', ownerId);

  if (error) throw new Error(error.message);

  await logActivity({
    ownerId,
    action: 'rename_folder',
    itemName: trimmed,
    folderId,
  });
}

export async function deleteFolder(ownerId: string, folder: VaultFolder, permanent = false) {
  if (permanent) {
    const { error } = await supabase
      .from('folders')
      .delete()
      .eq('id', folder.id)
      .eq('owner_id', ownerId);
    if (error) throw new Error(error.message);
  } else {
    const { error } = await supabase
      .from('folders')
      .update({ is_deleted: true, deleted_at: new Date().toISOString() })
      .eq('id', folder.id)
      .eq('owner_id', ownerId);
    if (error) throw new Error(error.message);
  }

  await logActivity({
    ownerId,
    action: permanent ? 'permanent_delete' : 'delete_folder',
    itemName: folder.name,
    folderId: permanent ? null : folder.id,
  });
}

export async function renameFile(ownerId: string, file: VaultFile, newName: string) {
  const clean = sanitizeFileName(newName);
  if (!clean) throw new Error('File name cannot be empty.');

  const ext = getFileExtension(clean);
  const category = categorizeFile(clean, file.mime_type);

  const { error } = await supabase
    .from('files')
    .update({ file_name: clean, file_extension: ext, category })
    .eq('id', file.id)
    .eq('owner_id', ownerId);

  if (error) throw new Error(error.message);

  await logActivity({
    ownerId,
    action: 'rename',
    itemName: clean,
    fileId: file.id,
    details: { previousName: file.file_name },
  });
}

export async function moveFiles(ownerId: string, fileIds: string[], targetFolderId: string | null) {
  const { error } = await supabase
    .from('files')
    .update({ folder_id: targetFolderId })
    .in('id', fileIds)
    .eq('owner_id', ownerId);

  if (error) throw new Error(error.message);

  await logActivity({
    ownerId,
    action: 'move',
    itemName: `${fileIds.length} file${fileIds.length > 1 ? 's' : ''}`,
    folderId: targetFolderId,
  });
}

export async function softDeleteFiles(ownerId: string, files: VaultFile[]) {
  const ids = files.map((f) => f.id);
  const { error } = await supabase
    .from('files')
    .update({ is_deleted: true, deleted_at: new Date().toISOString() })
    .in('id', ids)
    .eq('owner_id', ownerId);

  if (error) throw new Error(error.message);

  await logActivity({
    ownerId,
    action: 'delete',
    itemName: files.length === 1 ? files[0].file_name : `${files.length} files`,
    fileId: files.length === 1 ? files[0].id : null,
  });
}

export async function restoreFiles(ownerId: string, files: VaultFile[]) {
  const ids = files.map((f) => f.id);
  const { error } = await supabase
    .from('files')
    .update({ is_deleted: false, deleted_at: null })
    .in('id', ids)
    .eq('owner_id', ownerId);

  if (error) throw new Error(error.message);

  await logActivity({
    ownerId,
    action: 'restore',
    itemName: files.length === 1 ? files[0].file_name : `${files.length} files`,
    fileId: files.length === 1 ? files[0].id : null,
  });
}

export async function permanentlyDeleteFiles(ownerId: string, files: VaultFile[]) {
  const paths = files.map((f) => f.storage_path);
  const ids = files.map((f) => f.id);

  const { error: storageError } = await supabase.storage.from(VAULT_BUCKET).remove(paths);
  if (storageError) throw new Error(storageError.message);

  const { error: dbError } = await supabase
    .from('files')
    .delete()
    .in('id', ids)
    .eq('owner_id', ownerId);
  if (dbError) throw new Error(dbError.message);

  await logActivity({
    ownerId,
    action: 'permanent_delete',
    itemName: files.length === 1 ? files[0].file_name : `${files.length} files`,
  });
}

export async function toggleStarFile(ownerId: string, file: VaultFile): Promise<boolean> {
  if (file.is_starred) {
    const { error } = await supabase
      .from('starred_files')
      .delete()
      .eq('owner_id', ownerId)
      .eq('file_id', file.id);
    if (error) throw new Error(error.message);
    return false;
  } else {
    const { error } = await supabase
      .from('starred_files')
      .insert({ owner_id: ownerId, file_id: file.id });
    if (error) throw new Error(error.message);
    return true;
  }
}

export async function getSignedFileUrl(storagePath: string, expiresInSeconds = 3600): Promise<string> {
  const { data, error } = await supabase.storage
    .from(VAULT_BUCKET)
    .createSignedUrl(storagePath, expiresInSeconds);

  if (error || !data?.signedUrl) {
    throw new Error(error?.message || 'Unable to generate secure signed URL.');
  }
  return data.signedUrl;
}

export async function downloadPrivateFile(ownerId: string, file: VaultFile) {
  const { data, error } = await supabase.storage
    .from(VAULT_BUCKET)
    .download(file.storage_path);

  if (error || !data) {
    throw new Error(error?.message || 'Failed to download file.');
  }

  const blobUrl = URL.createObjectURL(data);
  const link = document.createElement('a');
  link.href = blobUrl;
  link.download = file.file_name;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(blobUrl);

  await logActivity({
    ownerId,
    action: 'download',
    itemName: file.file_name,
    fileId: file.id,
  });
}
