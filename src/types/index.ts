export type FileCategory =
  | 'documents'
  | 'images'
  | 'videos'
  | 'audio'
  | 'archives'
  | 'other';

export interface Profile {
  id: string;
  username: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  role: 'admin' | 'user';
  storage_quota_bytes: number;
  created_at: string;
  updated_at: string;
}

export interface VaultFolder {
  id: string;
  owner_id: string;
  name: string;
  parent_id: string | null;
  color: string;
  is_deleted: boolean;
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface VaultFile {
  id: string;
  owner_id: string;
  folder_id: string | null;
  file_name: string;
  original_file_name: string;
  file_extension: string;
  mime_type: string;
  category: FileCategory;
  file_size: number;
  storage_path: string;
  is_deleted: boolean;
  deleted_at: string | null;
  uploaded_at: string;
  updated_at: string;
  is_starred?: boolean;
}

export interface FileActivity {
  id: string;
  owner_id: string;
  file_id: string | null;
  folder_id: string | null;
  action: string;
  item_name: string;
  details: Record<string, unknown>;
  created_at: string;
}

export interface UploadProgressItem {
  id: string;
  fileName: string;
  fileSize: number;
  progress: number;
  status: 'pending' | 'uploading' | 'completed' | 'error';
  error?: string;
}

export type SortField = 'name' | 'date' | 'size';
export type SortDirection = 'asc' | 'desc';
export type ViewMode = 'grid' | 'list';
