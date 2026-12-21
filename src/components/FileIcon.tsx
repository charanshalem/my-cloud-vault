import {
  Archive,
  File,
  FileAudio,
  FileCode,
  FileImage,
  FileSpreadsheet,
  FileText,
  FileVideo,
} from 'lucide-react';
import type { FileCategory } from '../types';

interface FileIconProps {
  category: FileCategory;
  extension?: string;
  className?: string;
}

export function FileIcon({ category, extension = '', className = 'h-6 w-6' }: FileIconProps) {
  const ext = extension.toLowerCase();

  if (ext === 'xls' || ext === 'xlsx' || ext === 'csv' || ext === 'ods') {
    return <FileSpreadsheet className={`${className} text-emerald-500`} />;
  }

  if (['js', 'ts', 'tsx', 'jsx', 'py', 'sql', 'json', 'html', 'css', 'yaml', 'yml'].includes(ext)) {
    return <FileCode className={`${className} text-indigo-500`} />;
  }

  switch (category) {
    case 'documents':
      return <FileText className={`${className} text-blue-500`} />;
    case 'images':
      return <FileImage className={`${className} text-pink-500`} />;
    case 'videos':
      return <FileVideo className={`${className} text-purple-500`} />;
    case 'audio':
      return <FileAudio className={`${className} text-amber-500`} />;
    case 'archives':
      return <Archive className={`${className} text-orange-500`} />;
    default:
      return <File className={`${className} text-slate-500 dark:text-slate-400`} />;
  }
}
