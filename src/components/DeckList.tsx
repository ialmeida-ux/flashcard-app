import { Plus, BookOpen, Trash2, Edit2, ArrowLeft, RotateCw } from 'lucide-react';
import { Deck, Folder } from '../lib/supabase';

type DeckListProps = {
  folder?: Folder;
  decks: Deck[];
  onSelectDeck: (deck: Deck) => void;
  onCreateDeck: () => void;
  onDeleteDeck: (id: string) => void;
  onEditDeck: (deck: Deck) => void;
  onBack?: () => void;
  onReviewAll?: () => void;
};

export function DeckList({
  folder,
  decks,
  onSelectDeck,
  onCreateDeck,
  onDeleteDeck,
  onEditDeck,
  onBack,
  onReviewAll,
}: DeckListProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          {onBack && (
            <button
              onClick={onBack}
              className="flex items-center gap-2 text-slate-600 hover:text-slate-800 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}
          <h2 className="text-2xl font-bold text-slate-800">
            {folder ? folder.name : 'Seus Decks'}
          </h2>
        </div>
        <button
          onClick={onCreateDeck}
          className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-lg hover:from-blue-600 hover:to-cyan-600 transition-all shadow-lg shadow-blue-500/30"
        >
          <Plus className="w-4 h-4" />
          Novo Deck
        </button>
      </div>

      {onReviewAll && decks.length > 0 && (
        <button
          onClick={onReviewAll}
          className="w-full bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-xl p-4 hover:from-emerald-600 hover:to-teal-600 transition-all shadow-lg shadow-emerald-500/30 group"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                <RotateCw className="w-5 h-5 text-white" />
              </div>
              <div className="text-left">
                <h3 className="font-bold">Revisar Todos os Decks</h3>
                <p className="text-emerald-50 text-sm">
                  {decks.length} deck{decks.length !== 1 ? 's' : ''} nesta pasta
                </p>
              </div>
            </div>
            <div className="text-white/80 group-hover:text-white transition-colors">→</div>
          </div>
        </button>
      )}

      {decks.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-xl border-2 border-dashed border-slate-200">
          <BookOpen className="w-12 h-12 text-slate-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-slate-700 mb-2">Nenhum deck ainda</h3>
          <p className="text-slate-500 mb-6">
            {folder
              ? 'Crie seu primeiro deck nesta pasta'
              : 'Crie seu primeiro deck de flashcards para começar'}
          </p>
          <button
            onClick={onCreateDeck}
            className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-lg hover:from-blue-600 hover:to-cyan-600 transition-all shadow-lg shadow-blue-500/30"
          >
            <Plus className="w-4 h-4" />
            Criar Deck
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {decks.map((deck) => (
            <div
              key={deck.id}
              className="bg-white rounded-xl p-6 shadow-sm border border-slate-200 hover:shadow-md transition-all group cursor-pointer"
              onClick={() => onSelectDeck(deck)}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center">
                  <BookOpen className="w-5 h-5 text-white" />
                </div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onEditDeck(deck);
                    }}
                    className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                  >
                    <Edit2 className="w-4 h-4 text-slate-600" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteDeck(deck.id);
                    }}
                    className="p-2 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-4 h-4 text-red-600" />
                  </button>
                </div>
              </div>
              <h3 className="font-semibold text-slate-800 mb-2 line-clamp-1">{deck.title}</h3>
              {deck.description && (
                <p className="text-sm text-slate-600 line-clamp-2">{deck.description}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
