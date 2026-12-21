import { useMemo } from 'react';
import { useVault } from '../context/VaultContext';
import { FileBrowser } from '../components/FileBrowser';
import type { FileCategory } from '../types';

interface CategoryFilesPageProps {
  mode: 'recent' | 'starred' | 'trash' | FileCategory;
}

const META: Record<
  CategoryFilesPageProps['mode'],
  { title: string; subtitle: string; emptyTitle: string; emptyDescription: string }
> = {
  recent: {
    title: 'Recent Files',
    subtitle: 'Your most recently uploaded files',
    emptyTitle: 'No recent files',
    emptyDescription: 'Files you upload will appear here sorted by upload date.',
  },
  starred: {
    title: 'Starred Files',
    subtitle: 'Quick access to your important pinned files',
    emptyTitle: 'No starred files',
    emptyDescription: 'Click the star icon on any file to pin it here.',
  },
  documents: {
    title: 'Documents',
    subtitle: 'PDFs, Word, Excel, PowerPoint, text, and code files',
    emptyTitle: 'No documents yet',
    emptyDescription: 'Upload PDF, DOCX, XLSX, PPTX, or TXT files to see them here.',
  },
  images: {
    title: 'Images',
    subtitle: 'JPG, PNG, WEBP, SVG, and other photos',
    emptyTitle: 'No images yet',
    emptyDescription: 'Upload photos or graphics to preview and store them privately.',
  },
  videos: {
    title: 'Videos',
    subtitle: 'MP4, WebM, MOV, and other video clips',
    emptyTitle: 'No videos yet',
    emptyDescription: 'Upload videos up to 50 MB each on the Supabase Free Tier.',
  },
  audio: {
    title: 'Audio',
    subtitle: 'MP3, WAV, OGG, FLAC, and voice recordings',
    emptyTitle: 'No audio files yet',
    emptyDescription: 'Upload music or voice memos to stream them securely.',
  },
  archives: {
    title: 'Archives',
    subtitle: 'ZIP, RAR, 7Z, and compressed backups',
    emptyTitle: 'No archive files yet',
    emptyDescription: 'Upload ZIP or compressed archives for safe cloud backup.',
  },
  other: {
    title: 'Other Files',
    subtitle: 'Miscellaneous file formats',
    emptyTitle: 'No other files',
    emptyDescription: 'Files that do not match standard categories appear here.',
  },
  trash: {
    title: 'Recycle Bin',
    subtitle: 'Restore deleted files or permanently erase them to free storage',
    emptyTitle: 'Recycle Bin is empty',
    emptyDescription: 'Deleted files are kept here until you restore or permanently delete them.',
  },
};

export function CategoryFilesPage({ mode }: CategoryFilesPageProps) {
  const { activeFiles, deletedFiles } = useVault();

  const filteredFiles = useMemo(() => {
    if (mode === 'trash') return deletedFiles;
    if (mode === 'recent') return activeFiles.slice(0, 50);
    if (mode === 'starred') return activeFiles.filter((f) => f.is_starred);
    return activeFiles.filter((f) => f.category === mode);
  }, [activeFiles, deletedFiles, mode]);

  const info = META[mode];

  return (
    <FileBrowser
      title={info.title}
      subtitle={info.subtitle}
      files={filteredFiles}
      allowUpload={mode !== 'trash' && mode !== 'starred'}
      isRecycleBin={mode === 'trash'}
      showCategoryFilter={mode === 'recent' || mode === 'starred' || mode === 'trash'}
      emptyTitle={info.emptyTitle}
      emptyDescription={info.emptyDescription}
    />
  );
}
