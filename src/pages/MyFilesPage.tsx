import { useMemo, useState } from 'react';
import { ChevronRight, Home } from 'lucide-react';
import { useVault } from '../context/VaultContext';
import { FileBrowser } from '../components/FileBrowser';
import type { VaultFolder } from '../types';

export function MyFilesPage() {
  const { activeFiles, activeFolders } = useVault();
  const [currentFolderId, setCurrentFolderId] = useState<string | null>(null);

  const breadcrumbs = useMemo(() => {
    const chain: VaultFolder[] = [];
    let pointer = currentFolderId;
    const byId = new Map(activeFolders.map((f) => [f.id, f]));
    while (pointer) {
      const folder = byId.get(pointer);
      if (!folder) break;
      chain.unshift(folder);
      pointer = folder.parent_id;
    }
    return chain;
  }, [activeFolders, currentFolderId]);

  const childFolders = useMemo(
    () => activeFolders.filter((f) => f.parent_id === currentFolderId),
    [activeFolders, currentFolderId]
  );

  const folderFiles = useMemo(
    () => activeFiles.filter((f) => f.folder_id === currentFolderId),
    [activeFiles, currentFolderId]
  );

  const currentFolder = breadcrumbs[breadcrumbs.length - 1] ?? null;

  return (
    <FileBrowser
      title={currentFolder ? currentFolder.name : 'My Files'}
      subtitle={
        currentFolder
          ? `Inside folder "${currentFolder.name}"`
          : 'All your root files and folders in one private space'
      }
      files={folderFiles}
      folders={childFolders}
      currentFolderId={currentFolderId}
      onOpenFolder={(folder) => setCurrentFolderId(folder.id)}
      allowUpload
      allowCreateFolder
      headerExtra={
        breadcrumbs.length > 0 ? (
          <nav className="flex items-center gap-1.5 text-sm flex-wrap">
            <button
              onClick={() => setCurrentFolderId(null)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800"
            >
              <Home className="h-3.5 w-3.5" />
              My Files
            </button>
            {breadcrumbs.map((crumb) => (
              <div key={crumb.id} className="flex items-center gap-1.5">
                <ChevronRight className="h-4 w-4 text-slate-400" />
                <button
                  onClick={() => setCurrentFolderId(crumb.id)}
                  className={`px-2.5 py-1 rounded-lg font-medium ${
                    crumb.id === currentFolderId
                      ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800'
                  }`}
                >
                  {crumb.name}
                </button>
              </div>
            ))}
          </nav>
        ) : null
      }
    />
  );
}
