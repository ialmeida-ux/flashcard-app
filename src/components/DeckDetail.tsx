import { Plus, ArrowLeft, BookOpen } from 'lucide-react';
import { Deck, Card } from '../lib/supabase';

type DeckDetailProps = {
  deck: Deck;
  cards: Card[];
  onBack: () => void;
  onReview: () => void;
  onAddCard: () => void;
  onEditDeck: () => void;
};

export function DeckDetail({ deck, cards, onBack, onReview, onAddCard, onEditDeck }: DeckDetailProps) {
  const cardsToReview = cards.length;

  return (
    <div className="space-y-6">
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-slate-600 hover:text-slate-800 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Voltar aos Decks
      </button>

      <div className="bg-white rounded-2xl shadow-lg p-8 border border-slate-200">
        <div className="flex items-start justify-between mb-6">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center">
                <BookOpen className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-slate-800">{deck.title}</h1>
              </div>
            </div>
            {deck.description && (
              <p className="text-slate-600 ml-15">{deck.description}</p>
            )}
          </div>
          <button
            onClick={onEditDeck}
            className="px-4 py-2 text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors"
          >
            Editar
          </button>
        </div>

        <div className="grid grid-cols-2 gap-6 mb-8">
          <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl p-6 border border-blue-200">
            <p className="text-sm text-slate-600 mb-2">Total de Cards</p>
            <p className="text-4xl font-bold text-blue-600">{cards.length}</p>
          </div>
          <div className="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl p-6 border border-emerald-200">
            <p className="text-sm text-slate-600 mb-2">Cards para Revisar</p>
            <p className="text-4xl font-bold text-emerald-600">{cardsToReview}</p>
          </div>
        </div>

        <div className="space-y-3">
          {cardsToReview > 0 ? (
            <button
              onClick={onReview}
              className="w-full bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-xl p-4 hover:from-emerald-600 hover:to-teal-600 transition-all shadow-lg shadow-emerald-500/30 group"
            >
              <div className="flex items-center justify-center gap-2">
                <div className="text-lg font-bold">Revisar {cardsToReview} Card{cardsToReview !== 1 ? 's' : ''}</div>
                <span className="text-white/80 group-hover:text-white transition-colors">→</span>
              </div>
            </button>
          ) : (
            <div className="w-full bg-slate-100 text-slate-600 rounded-xl p-4 text-center">
              <p className="font-medium">Todos os cards foram revisados hoje</p>
              <p className="text-sm text-slate-500">Retorne amanhã para continuar</p>
            </div>
          )}

          <button
            onClick={onAddCard}
            className="w-full bg-white text-blue-600 rounded-xl p-4 hover:bg-slate-50 transition-all border-2 border-blue-200 font-medium flex items-center justify-center gap-2"
          >
            <Plus className="w-5 h-5" />
            Adicionar Novo Card
          </button>
        </div>
      </div>
    </div>
  );
}
