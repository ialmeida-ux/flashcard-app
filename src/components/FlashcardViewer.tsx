import { useState } from 'react';
import { ArrowLeft, ArrowRight, RotateCw, Edit2, Trash2, Plus, BookMarked, Smile, ThumbsUp, Meh, ThumbsDown, X, CheckCircle, Calendar } from 'lucide-react';
import { Card, Deck, ReviewRating } from '../lib/supabase';

type FlashcardViewerProps = {
  deck: Deck;
  cards: Card[];
  onBack: () => void;
  onAddCard: () => void;
  onEditCard: (card: Card) => void;
  onDeleteCard: (id: string) => void;
  onRateCard?: (cardId: string, rating: ReviewRating) => void;
  onRefresh?: () => void;
};

export function FlashcardViewer({ deck, cards, onBack, onAddCard, onEditCard, onDeleteCard, onRateCard, onRefresh }: FlashcardViewerProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [reviewedCards, setReviewedCards] = useState<Set<string>>(new Set());

  const currentCard = cards[currentIndex];

  const handleNext = () => {
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev + 1) % cards.length);
  };

  const handlePrevious = () => {
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev - 1 + cards.length) % cards.length);
  };

  const handleFlip = () => {
    setIsFlipped(!isFlipped);
  };

  const handleRating = (rating: ReviewRating) => {
    if (onRateCard) {
      setReviewedCards(prev => new Set([...prev, currentCard.id]));
      onRateCard(currentCard.id, rating);
      setTimeout(() => {
        handleNext();
      }, 300);
    }
  };

  const allCardsReviewed = cards.length > 0 && reviewedCards.size === cards.length;

  if (allCardsReviewed) {
    return (
      <div className="space-y-4">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-slate-600 hover:text-slate-800 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Voltar aos Decks
        </button>

        <div className="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl p-8 border-2 border-emerald-200 shadow-lg">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-full mb-6 shadow-lg">
              <CheckCircle className="w-10 h-10 text-white" />
            </div>

            <h2 className="text-3xl font-bold text-slate-800 mb-3">Parabéns!</h2>
            <h3 className="text-xl font-semibold text-emerald-700 mb-4">{deck.title}</h3>

            <div className="max-w-md mx-auto mb-8">
              <p className="text-lg text-slate-700 mb-2">Você concluiu todas as revisões de hoje!</p>
              <p className="text-slate-600">Todos os {cards.length} card{cards.length !== 1 ? 's' : ''} foram revisados. Ótimo trabalho!</p>
            </div>

            <div className="bg-white rounded-lg p-6 max-w-md mx-auto mb-8 border border-emerald-200">
              <div className="flex items-center justify-center gap-3 mb-2">
                <Calendar className="w-5 h-5 text-emerald-600" />
                <p className="text-slate-700 font-medium">Próxima revisão</p>
              </div>
              <p className="text-2xl font-bold text-emerald-600">Amanhã</p>
              <p className="text-sm text-slate-500 mt-2">Retorne amanhã para revisar os próximos cards</p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button
                onClick={onBack}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-lg hover:from-emerald-600 hover:to-teal-600 transition-all shadow-lg shadow-emerald-500/30 font-medium"
              >
                <ArrowLeft className="w-4 h-4" />
                Voltar aos Decks
              </button>
              <button
                onClick={onAddCard}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-white text-slate-700 rounded-lg hover:bg-slate-50 transition-all border-2 border-slate-200 font-medium"
              >
                <Plus className="w-4 h-4" />
                Adicionar Novos Cards
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (cards.length === 0) {
    return (
      <div className="space-y-4">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-slate-600 hover:text-slate-800 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Voltar aos Decks
        </button>

        <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl p-8 border-2 border-blue-200 shadow-lg">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-full mb-6 shadow-lg">
              <CheckCircle className="w-10 h-10 text-white" />
            </div>

            <h2 className="text-3xl font-bold text-slate-800 mb-3">Tudo em dia!</h2>
            <h3 className="text-xl font-semibold text-blue-700 mb-4">{deck.title}</h3>

            <div className="max-w-md mx-auto mb-8">
              <p className="text-lg text-slate-700 mb-2">Não há cards para revisar agora</p>
              <p className="text-slate-600">Retorne amanhã para revisar seus cards programados.</p>
            </div>

            <div className="bg-white rounded-lg p-6 max-w-md mx-auto mb-8 border border-blue-200">
              <div className="flex items-center justify-center gap-3 mb-2">
                <Calendar className="w-5 h-5 text-blue-600" />
                <p className="text-slate-700 font-medium">Próxima revisão</p>
              </div>
              <p className="text-2xl font-bold text-blue-600">Amanhã</p>
              <p className="text-sm text-slate-500 mt-2">Retorne quando houver cards prontos</p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button
                onClick={onBack}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-lg hover:from-blue-600 hover:to-cyan-600 transition-all shadow-lg shadow-blue-500/30 font-medium"
              >
                <ArrowLeft className="w-4 h-4" />
                Voltar aos Decks
              </button>
              <button
                onClick={onAddCard}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-white text-slate-700 rounded-lg hover:bg-slate-50 transition-all border-2 border-slate-200 font-medium"
              >
                <Plus className="w-4 h-4" />
                Adicionar Novos Cards
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-slate-50 to-slate-100 flex flex-col z-50">
      <header className="bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 w-full">
          <div className="flex items-center justify-between">
            <button
              onClick={onBack}
              className="flex items-center gap-2 text-slate-600 hover:text-slate-800 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Voltar ao Deck
            </button>
            <div className="text-sm font-medium text-slate-600">
              {currentIndex + 1} / {cards.length}
            </div>
            <button
              onClick={handlePrevious}
              disabled={cards.length <= 1}
              className="flex items-center gap-2 px-4 py-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ArrowLeft className="w-4 h-4" />
              Anterior
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-6 overflow-auto">
        <div className="w-full max-w-2xl">
          <div className="relative">
            <div
              className="perspective-1000 cursor-pointer"
              onClick={handleFlip}
            >
              <div
                className={`relative w-full min-h-[500px] transition-transform duration-500 transform-style-3d ${
                  isFlipped ? 'rotate-y-180' : ''
                }`}
              >
                <div className="absolute inset-0 backface-hidden">
                  <div className="h-full bg-gradient-to-br from-blue-50 to-cyan-50 rounded-2xl p-12 flex flex-col border-2 border-blue-200 shadow-2xl">
                    <div className="text-base font-medium text-blue-600 mb-6 text-center">Pergunta</div>

                    <div className="flex items-center gap-4 mb-8">
                      <div className="flex items-center gap-2 px-4 py-2 bg-blue-100 text-blue-700 rounded-lg text-sm font-medium">
                        <BookMarked className="w-4 h-4" />
                        {currentCard.title}
                      </div>
                      <div className="px-4 py-2 bg-cyan-100 text-cyan-700 rounded-lg text-sm font-medium">
                        {currentCard.subject}
                      </div>
                    </div>

                    {currentCard.image_url && (
                      <div className="mb-8 rounded-xl overflow-hidden border border-blue-200 bg-white">
                        <img
                          src={currentCard.image_url}
                          alt={currentCard.title}
                          className="w-full h-64 object-cover"
                        />
                      </div>
                    )}

                    <div className="flex-1 flex items-center justify-center">
                      <div className="text-3xl text-slate-800 text-center px-6">
                        {currentCard.question}
                      </div>
                    </div>

                    <div className="mt-8 text-base text-slate-500 text-center">Clique para virar</div>
                  </div>
                </div>

                <div className="absolute inset-0 backface-hidden rotate-y-180">
                  <div className="h-full bg-gradient-to-br from-cyan-50 to-blue-50 rounded-2xl p-12 flex flex-col border-2 border-cyan-200 shadow-2xl">
                    <div className="text-base font-medium text-cyan-600 mb-6 text-center">Resposta</div>

                    <div className="flex items-center gap-4 mb-8">
                      <div className="flex items-center gap-2 px-4 py-2 bg-cyan-100 text-cyan-700 rounded-lg text-sm font-medium">
                        <BookMarked className="w-4 h-4" />
                        {currentCard.title}
                      </div>
                      <div className="px-4 py-2 bg-blue-100 text-blue-700 rounded-lg text-sm font-medium">
                        {currentCard.subject}
                      </div>
                    </div>

                    {currentCard.image_url && (
                      <div className="mb-8 rounded-xl overflow-hidden border border-cyan-200 bg-white">
                        <img
                          src={currentCard.image_url}
                          alt={currentCard.title}
                          className="w-full h-64 object-cover"
                        />
                      </div>
                    )}

                    <div className="flex-1 flex items-center justify-center">
                      <div className="text-3xl text-slate-800 text-center px-6">
                        {currentCard.answer}
                      </div>
                    </div>

                    {onRateCard && (
                      <div className="mt-8 space-y-4">
                        <p className="text-base text-slate-600 text-center font-medium">Como você avalia seu conhecimento?</p>
                        <div className="grid grid-cols-5 gap-3">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleRating('very-easy');
                            }}
                            className="flex flex-col items-center gap-2 p-4 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-all shadow-lg hover:shadow-xl"
                          >
                            <Smile className="w-6 h-6" />
                            <span className="text-sm font-medium">Muito Fácil</span>
                            <span className="text-xs opacity-90">15d</span>
                          </button>

                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleRating('easy');
                            }}
                            className="flex flex-col items-center gap-2 p-4 bg-green-500 hover:bg-green-600 text-white rounded-lg transition-all shadow-lg hover:shadow-xl"
                          >
                            <ThumbsUp className="w-6 h-6" />
                            <span className="text-sm font-medium">Fácil</span>
                            <span className="text-xs opacity-90">7d</span>
                          </button>

                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleRating('medium');
                            }}
                            className="flex flex-col items-center gap-2 p-4 bg-yellow-500 hover:bg-yellow-600 text-white rounded-lg transition-all shadow-lg hover:shadow-xl"
                          >
                            <Meh className="w-6 h-6" />
                            <span className="text-sm font-medium">Mais Ou Menos</span>
                            <span className="text-xs opacity-90">2d</span>
                          </button>

                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleRating('hard');
                            }}
                            className="flex flex-col items-center gap-2 p-4 bg-orange-500 hover:bg-orange-600 text-white rounded-lg transition-all shadow-lg hover:shadow-xl"
                          >
                            <ThumbsDown className="w-6 h-6" />
                            <span className="text-sm font-medium">Difícil</span>
                            <span className="text-xs opacity-90">1d</span>
                          </button>

                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleRating('dont-know');
                            }}
                            className="flex flex-col items-center gap-2 p-4 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-all shadow-lg hover:shadow-xl"
                          >
                            <X className="w-6 h-6" />
                            <span className="text-sm font-medium">Não Sei</span>
                            <span className="text-xs opacity-90">Repetir</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="absolute top-4 right-4 flex gap-2 opacity-0 hover:opacity-100 transition-opacity z-10">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onEditCard(currentCard);
                }}
                className="p-3 bg-white hover:bg-slate-100 rounded-lg transition-colors shadow-lg"
              >
                <Edit2 className="w-5 h-5 text-slate-600" />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onDeleteCard(currentCard.id);
                }}
                className="p-3 bg-white hover:bg-red-50 rounded-lg transition-colors shadow-lg"
              >
                <Trash2 className="w-5 h-5 text-red-600" />
              </button>
            </div>
          </div>
        </div>
      </main>

      <footer className="bg-white border-t border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 w-full">
          <div className="flex items-center justify-between">
            <button
              onClick={handlePrevious}
              disabled={cards.length <= 1}
              className="flex items-center gap-2 px-6 py-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
            >
              <ArrowLeft className="w-4 h-4" />
              Anterior
            </button>

            <div className="text-base font-bold text-slate-800">
              {currentIndex + 1} / {cards.length}
            </div>

            <button
              onClick={handleNext}
              disabled={cards.length <= 1}
              className="flex items-center gap-2 px-6 py-2 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-lg hover:from-blue-600 hover:to-cyan-600 transition-all shadow-lg shadow-blue-500/30 font-medium"
            >
              Próximo
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
