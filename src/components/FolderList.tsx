import { Folder, FolderOpen, Plus, Edit2, Trash2, BookOpen, RotateCw } from 'lucide-react';
import { Folder as FolderType, Deck } from '../lib/supabase';

type FolderListProps = {
  folders: FolderType[];
  decks: Deck[];
  onSelectFolder: (folder: FolderType) => void;
  onCreateFolder: () => void;
  onEditFolder: (folder: FolderType) => void;
  onDeleteFolder: (id: string) => void;
  onReviewAll: () => void;
};

export function FolderList({
  folders,
  decks,
  onSelectFolder,
  onCreateFolder,
  onEditFolder,
  onDeleteFolder,
  onReviewAll,
}: FolderListProps) {
  const totalCards = decks.length;
  const decksWithoutFolder = decks.filter((d) => !d.folder_id);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-800">Minhas Pastas</h2>
        <button
          onClick={onCreateFolder}
          className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-lg hover:from-blue-600 hover:to-cyan-600 transition-all shadow-lg shadow-blue-500/30"
        >
          <Plus className="w-4 h-4" />
          Nova Pasta
        </button>
      </div>

      <button
        onClick={onReviewAll}
        disabled={totalCards === 0}
        className="w-full bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-xl p-6 hover:from-emerald-600 hover:to-teal-600 transition-all shadow-lg shadow-emerald-500/30 disabled:opacity-50 disabled:cursor-not-allowed group"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center">
              <RotateCw className="w-6 h-6 text-white" />
            </div>
            <div className="text-left">
              <h3 className="text-xl font-bold">Revisar Todos</h3>
              <p className="text-emerald-50 text-sm">
                {totalCards} deck{totalCards !== 1 ? 's' : ''} disponíve{totalCards !== 1 ? 'is' : 'l'}
              </p>
            </div>
          </div>
          <div className="text-white/80 group-hover:text-white transition-colors">→</div>
        </div>
      </button>

      {decksWithoutFolder.length > 0 && (
        <div className="bg-slate-50 border-2 border-dashed border-slate-300 rounded-xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <FolderOpen className="w-5 h-5 text-slate-500" />
            <h3 className="font-semibold text-slate-700">Sem Pasta</h3>
            <span className="text-sm text-slate-500">({decksWithoutFolder.length})</span>
          </div>
          <div className="grid gap-3">
            {decksWithoutFolder.map((deck) => (
              <div
                key={deck.id}
                className="bg-white rounded-lg p-3 border border-slate-200 hover:border-blue-300 transition-colors"
              >
                <div className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-slate-400" />
                  <span className="text-sm text-slate-700">{deck.title}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {folders.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-xl border-2 border-dashed border-slate-200">
          <Folder className="w-12 h-12 text-slate-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-slate-700 mb-2">Nenhuma pasta ainda</h3>
          <p className="text-slate-500 mb-6">Organize seus decks criando pastas por matéria</p>
          <button
            onClick={onCreateFolder}
            className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-lg hover:from-blue-600 hover:to-cyan-600 transition-all shadow-lg shadow-blue-500/30"
          >
            <Plus className="w-4 h-4" />
            Criar Pasta
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {folders.map((folder) => {
            const folderDecks = decks.filter((d) => d.folder_id === folder.id);
            return (
              <div
                key={folder.id}
                className="bg-white rounded-xl p-6 shadow-sm border border-slate-200 hover:shadow-md transition-all group cursor-pointer"
                onClick={() => onSelectFolder(folder)}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-amber-400 to-orange-500 rounded-lg flex items-center justify-center">
                    <Folder className="w-5 h-5 text-white" />
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onEditFolder(folder);
                      }}
                      className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                    >
                      <Edit2 className="w-4 h-4 text-slate-600" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteFolder(folder.id);
                      }}
                      className="p-2 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4 text-red-600" />
                    </button>
                  </div>
                </div>
                <h3 className="font-semibold text-slate-800 mb-2 line-clamp-1">{folder.name}</h3>
                <p className="text-sm text-slate-600">
                  {folderDecks.length} deck{folderDecks.length !== 1 ? 's' : ''}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
