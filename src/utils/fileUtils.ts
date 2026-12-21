import type { FileCategory } from '../types';

const DOCUMENT_EXTENSIONS = new Set([
  'pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'txt', 'md', 'csv', 'rtf', 'odt', 'ods', 'odp', 'json', 'xml', 'html', 'css', 'js', 'ts', 'tsx', 'jsx', 'py', 'sql', 'log', 'yaml', 'yml', 'env'
]);

const IMAGE_EXTENSIONS = new Set([
  'jpg', 'jpeg', 'png', 'webp', 'gif', 'svg', 'bmp', 'ico', 'avif', 'heic', 'tiff'
]);

const VIDEO_EXTENSIONS = new Set([
  'mp4', 'webm', 'mov', 'avi', 'mkv', 'm4v', 'flv', 'wmv'
]);

const AUDIO_EXTENSIONS = new Set([
  'mp3', 'wav', 'ogg', 'flac', 'aac', 'm4a', 'wma', 'opus'
]);

const ARCHIVE_EXTENSIONS = new Set([
  'zip', 'rar', '7z', 'tar', 'gz', 'bz2', 'xz', 'iso'
]);

export const TEXT_PREVIEW_EXTENSIONS = new Set([
  'txt', 'md', 'csv', 'json', 'xml', 'html', 'css', 'js', 'ts', 'tsx', 'jsx', 'py', 'sql', 'log', 'yaml', 'yml', 'env', 'ini', 'conf'
]);

export const BLOCKED_EXTENSIONS = new Set([
  'exe', 'bat', 'cmd', 'msi', 'scr', 'pif', 'com', 'vbs', 'ps1', 'sh', 'dll', 'sys'
]);

export function getFileExtension(fileName: string): string {
  const lastDot = fileName.lastIndexOf('.');
  if (lastDot <= 0 || lastDot === fileName.length - 1) return '';
  return fileName.slice(lastDot + 1).toLowerCase();
}

export function categorizeFile(fileName: string, mimeType: string): FileCategory {
  const ext = getFileExtension(fileName);
  const mime = mimeType.toLowerCase();

  if (IMAGE_EXTENSIONS.has(ext) || mime.startsWith('image/')) return 'images';
  if (VIDEO_EXTENSIONS.has(ext) || mime.startsWith('video/')) return 'videos';
  if (AUDIO_EXTENSIONS.has(ext) || mime.startsWith('audio/')) return 'audio';
  if (ARCHIVE_EXTENSIONS.has(ext) || mime.includes('zip') || mime.includes('tar') || mime.includes('compressed')) return 'archives';
  if (
    DOCUMENT_EXTENSIONS.has(ext) ||
    mime.startsWith('text/') ||
    mime.includes('pdf') ||
    mime.includes('word') ||
    mime.includes('excel') ||
    mime.includes('spreadsheet') ||
    mime.includes('powerpoint') ||
    mime.includes('presentation') ||
    mime.includes('json')
  ) {
    return 'documents';
  }
  return 'other';
}

export function formatBytes(bytes: number, decimals = 2): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(k)), sizes.length - 1);
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
}

export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return 'Unknown';
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function formatRelativeTime(dateString: string): string {
  const date = new Date(dateString);
  const diffSeconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diffSeconds < 60) return 'Just now';
  if (diffSeconds < 3600) return `${Math.floor(diffSeconds / 60)}m ago`;
  if (diffSeconds < 86400) return `${Math.floor(diffSeconds / 3600)}h ago`;
  if (diffSeconds < 604800) return `${Math.floor(diffSeconds / 86400)}d ago`;
  return formatDate(dateString);
}

export function sanitizeFileName(name: string): string {
  return name.replace(/[<>:"/\\|?*\x00-\x1F]/g, '_').trim();
}

export function isPreviewable(fileName: string, mimeType: string): 'image' | 'pdf' | 'text' | 'video' | 'audio' | null {
  const ext = getFileExtension(fileName);
  const mime = mimeType.toLowerCase();

  if (IMAGE_EXTENSIONS.has(ext) || mime.startsWith('image/')) return 'image';
  if (ext === 'pdf' || mime === 'application/pdf') return 'pdf';
  if (TEXT_PREVIEW_EXTENSIONS.has(ext) || mime.startsWith('text/')) return 'text';
  if (VIDEO_EXTENSIONS.has(ext) || mime.startsWith('video/')) return 'video';
  if (AUDIO_EXTENSIONS.has(ext) || mime.startsWith('audio/')) return 'audio';
  return null;
}

export function validateFileForUpload(
  file: File,
  maxSingleFileBytes: number,
  remainingQuotaBytes: number
): string | null {
  const ext = getFileExtension(file.name);
  if (BLOCKED_EXTENSIONS.has(ext)) {
    return `Executable or script file ".${ext}" is blocked for security reasons.`;
  }
  if (file.size === 0) {
    return `"${file.name}" is empty (0 bytes).`;
  }
  if (file.size > maxSingleFileBytes) {
    return `"${file.name}" (${formatBytes(file.size)}) exceeds the ${formatBytes(maxSingleFileBytes)} Supabase Free Tier single-file limit.`;
  }
  if (file.size > remainingQuotaBytes) {
    return `Not enough storage space for "${file.name}". Remaining: ${formatBytes(Math.max(0, remainingQuotaBytes))}.`;
  }
  return null;
}
