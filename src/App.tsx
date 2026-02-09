import { useEffect, useState } from 'react';
import { supabase, Deck, Card, Folder, ReviewRating } from './lib/supabase';
import { AuthForm } from './components/AuthForm';
import { FolderList } from './components/FolderList';
import { DeckList } from './components/DeckList';
import { DeckDetail } from './components/DeckDetail';
import { FlashcardViewer } from './components/FlashcardViewer';
import { DeckModal } from './components/DeckModal';
import { CardModal } from './components/CardModal';
import { FolderModal } from './components/FolderModal';
import { SettingsModal } from './components/SettingsModal';
import { LogOut, Settings } from 'lucide-react';
import type { User } from '@supabase/supabase-js';

type ViewMode = 'folders' | 'decks' | 'deck-detail' | 'cards' | 'review-all';

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [folders, setFolders] = useState<Folder[]>([]);
  const [decks, setDecks] = useState<Deck[]>([]);
  const [selectedFolder, setSelectedFolder] = useState<Folder | null>(null);
  const [selectedDeck, setSelectedDeck] = useState<Deck | null>(null);
  const [cards, setCards] = useState<Card[]>([]);
  const [allCards, setAllCards] = useState<Card[]>([]);
  const [viewMode, setViewMode] = useState<ViewMode>('folders');
  const [showDeckModal, setShowDeckModal] = useState(false);
  const [showCardModal, setShowCardModal] = useState(false);
  const [showFolderModal, setShowFolderModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [editingDeck, setEditingDeck] = useState<Deck | undefined>();
  const [editingCard, setEditingCard] = useState<Card | undefined>();
  const [editingFolder, setEditingFolder] = useState<Folder | undefined>();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (user) {
      loadFolders();
      loadDecks();
    }
  }, [user]);

  useEffect(() => {
    if (selectedDeck && (viewMode === 'cards' || viewMode === 'deck-detail')) {
      loadCards(selectedDeck.id);
    }
  }, [selectedDeck, viewMode]);

  const loadFolders = async () => {
    const { data, error } = await supabase
      .from('folders')
      .select('*')
      .order('order_index', { ascending: true });

    if (!error && data) {
      setFolders(data);
    }
  };

  const loadDecks = async () => {
    const { data, error } = await supabase
      .from('decks')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data) {
      setDecks(data);
    }
  };

  const loadCards = async (deckId: string) => {
    const now = new Date().toISOString();
    const { data, error } = await supabase
      .from('cards')
      .select('*')
      .eq('deck_id', deckId)
      .lte('next_review_date', now)
      .order('order_index', { ascending: true });

    if (!error && data) {
      setCards(data);
    }
  };

  const loadAllCards = async () => {
    const deckIds = selectedFolder
      ? decks.filter((d) => d.folder_id === selectedFolder.id).map((d) => d.id)
      : decks.map((d) => d.id);

    if (deckIds.length === 0) {
      setAllCards([]);
      return;
    }

    const now = new Date().toISOString();
    const { data, error } = await supabase
      .from('cards')
      .select('*')
      .in('deck_id', deckIds)
      .lte('next_review_date', now)
      .order('created_at', { ascending: true });

    if (!error && data) {
      setAllCards(data);
    }
  };

  const handleCreateFolder = async (name: string) => {
    if (!user) return;

    const maxOrder = folders.length > 0 ? Math.max(...folders.map((f) => f.order_index)) : -1;

    const { error } = await supabase
      .from('folders')
      .insert([{ user_id: user.id, name, order_index: maxOrder + 1 }]);

    if (!error) {
      await loadFolders();
      setShowFolderModal(false);
      setEditingFolder(undefined);
    }
  };

  const handleUpdateFolder = async (name: string) => {
    if (!editingFolder) return;

    const { error } = await supabase
      .from('folders')
      .update({ name })
      .eq('id', editingFolder.id);

    if (!error) {
      await loadFolders();
      if (selectedFolder?.id === editingFolder.id) {
        setSelectedFolder({ ...editingFolder, name });
      }
      setShowFolderModal(false);
      setEditingFolder(undefined);
    }
  };

  const handleDeleteFolder = async (id: string) => {
    if (!confirm('Tem certeza que deseja excluir esta pasta? Os decks serão mantidos.')) return;

    const { error } = await supabase.from('folders').delete().eq('id', id);

    if (!error) {
      await loadFolders();
      await loadDecks();
      if (selectedFolder?.id === id) {
        setSelectedFolder(null);
        setViewMode('folders');
      }
    }
  };

  const handleCreateDeck = async (title: string, description: string, folderId?: string) => {
    if (!user) return;

    const { error } = await supabase
      .from('decks')
      .insert([{
        user_id: user.id,
        title,
        description,
        folder_id: folderId || null,
        updated_at: new Date().toISOString()
      }]);

    if (!error) {
      await loadDecks();
      setShowDeckModal(false);
      setEditingDeck(undefined);
    }
  };

  const handleUpdateDeck = async (title: string, description: string, folderId?: string) => {
    if (!editingDeck) return;

    const { error } = await supabase
      .from('decks')
      .update({ title, description, folder_id: folderId || null, updated_at: new Date().toISOString() })
      .eq('id', editingDeck.id);

    if (!error) {
      await loadDecks();
      if (selectedDeck?.id === editingDeck.id) {
        setSelectedDeck({ ...editingDeck, title, description, folder_id: folderId });
      }
      setShowDeckModal(false);
      setEditingDeck(undefined);
    }
  };

  const handleDeleteDeck = async (id: string) => {
    if (!confirm('Tem certeza que deseja excluir este deck?')) return;

    const { error } = await supabase.from('decks').delete().eq('id', id);

    if (!error) {
      await loadDecks();
      if (selectedDeck?.id === id) {
        setSelectedDeck(null);
        setViewMode(selectedFolder ? 'decks' : 'folders');
      }
    }
  };

  const handleCreateCard = async (title: string, subject: string, question: string, answer: string, imageUrl?: string) => {
    if (!selectedDeck) return;

    const maxOrder = cards.length > 0 ? Math.max(...cards.map((c) => c.order_index)) : -1;

    const { error } = await supabase
      .from('cards')
      .insert([{ deck_id: selectedDeck.id, title, subject, question, answer, image_url: imageUrl, order_index: maxOrder + 1 }]);

    if (!error) {
      await loadCards(selectedDeck.id);
      setShowCardModal(false);
      setEditingCard(undefined);
    }
  };

  const handleUpdateCard = async (title: string, subject: string, question: string, answer: string, imageUrl?: string) => {
    if (!editingCard) return;

    const { error } = await supabase
      .from('cards')
      .update({ title, subject, question, answer, image_url: imageUrl })
      .eq('id', editingCard.id);

    if (!error) {
      await loadCards(selectedDeck!.id);
      setShowCardModal(false);
      setEditingCard(undefined);
    }
  };

  const handleRateCard = async (cardId: string, rating: ReviewRating) => {
    const now = new Date();
    let daysToAdd = 0;

    switch (rating) {
      case 'very-easy':
        daysToAdd = 15;
        break;
      case 'easy':
        daysToAdd = 7;
        break;
      case 'medium':
        daysToAdd = 2;
        break;
      case 'hard':
        daysToAdd = 1;
        break;
      case 'dont-know':
        daysToAdd = 0;
        break;
    }

    const nextReviewDate = new Date(now);
    nextReviewDate.setDate(nextReviewDate.getDate() + daysToAdd);

    const { error } = await supabase
      .from('cards')
      .update({
        next_review_date: nextReviewDate.toISOString(),
        review_count: supabase.sql`review_count + 1`,
        last_reviewed_at: now.toISOString(),
        difficulty_level: rating === 'very-easy' ? 1 : rating === 'easy' ? 2 : rating === 'medium' ? 3 : rating === 'hard' ? 4 : 5,
      })
      .eq('id', cardId);

    if (!error) {
      if (viewMode === 'review-all') {
        await loadAllCards();
      } else {
        await loadCards(selectedDeck!.id);
      }
    }
  };

  const handleDeleteCard = async (id: string) => {
    if (!confirm('Tem certeza que deseja excluir este card?')) return;

    const { error } = await supabase.from('cards').delete().eq('id', id);

    if (!error) {
      if (viewMode === 'review-all') {
        await loadAllCards();
      } else {
        await loadCards(selectedDeck!.id);
      }
    }
  };

  const handleSelectFolder = (folder: Folder) => {
    setSelectedFolder(folder);
    setViewMode('decks');
  };

  const handleSelectDeck = (deck: Deck) => {
    setSelectedDeck(deck);
    setViewMode('deck-detail');
  };

  const handleReviewDeck = () => {
    if (selectedDeck) {
      setViewMode('cards');
    }
  };

  const handleReviewAll = async () => {
    await loadAllCards();
    setViewMode('review-all');
  };

  const handleReviewFolderDecks = async () => {
    await loadAllCards();
    setViewMode('review-all');
  };

  const handleBackFromReview = () => {
    setAllCards([]);
    if (selectedFolder) {
      setViewMode('decks');
    } else {
      setViewMode('folders');
    }
  };

  const handleBackFromCards = () => {
    setCards([]);
    setViewMode('deck-detail');
  };

  const handleBackFromDecks = () => {
    setSelectedFolder(null);
    setViewMode('folders');
  };

  const handleImportDecks = async (importedDecks: Array<{ title: string; description: string; cards: Array<{ title: string; subject: string; question: string; answer: string; image_url?: string }> }>) => {
    if (!user) return;

    try {
      for (const deckData of importedDecks) {
        const { data: newDeck, error: deckError } = await supabase
          .from('decks')
          .insert([{
            user_id: user.id,
            title: deckData.title,
            description: deckData.description,
            updated_at: new Date().toISOString()
          }])
          .select()
          .maybeSingle();

        if (deckError || !newDeck) continue;

        if (deckData.cards.length > 0) {
          const cardsToInsert = deckData.cards.map((card, index) => ({
            deck_id: newDeck.id,
            title: card.title,
            subject: card.subject,
            question: card.question,
            answer: card.answer,
            image_url: card.image_url || null,
            order_index: index,
          }));

          await supabase.from('cards').insert(cardsToInsert);
        }
      }

      await loadDecks();
    } catch (err) {
      console.error('Erro ao importar decks:', err);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setFolders([]);
    setDecks([]);
    setSelectedFolder(null);
    setSelectedDeck(null);
    setCards([]);
    setAllCards([]);
    setViewMode('folders');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
        <div className="text-slate-600">Carregando...</div>
      </div>
    );
  }

  if (!user) {
    return <AuthForm />;
  }

  const filteredDecks = selectedFolder
    ? decks.filter((d) => d.folder_id === selectedFolder.id)
    : decks;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <header className="bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-slate-800">Flashcards</h1>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowSettingsModal(true)}
                className="flex items-center gap-2 px-4 py-2 text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <Settings className="w-4 h-4" />
                Configurações
              </button>
              <button
                onClick={handleSignOut}
                className="flex items-center gap-2 px-4 py-2 text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <LogOut className="w-4 h-4" />
                Sair
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {viewMode === 'folders' && (
          <FolderList
            folders={folders}
            decks={decks}
            onSelectFolder={handleSelectFolder}
            onCreateFolder={() => {
              setEditingFolder(undefined);
              setShowFolderModal(true);
            }}
            onEditFolder={(folder) => {
              setEditingFolder(folder);
              setShowFolderModal(true);
            }}
            onDeleteFolder={handleDeleteFolder}
            onReviewAll={handleReviewAll}
          />
        )}

        {viewMode === 'decks' && (
          <DeckList
            folder={selectedFolder || undefined}
            decks={filteredDecks}
            onSelectDeck={handleSelectDeck}
            onCreateDeck={() => {
              setEditingDeck(undefined);
              setShowDeckModal(true);
            }}
            onEditDeck={(deck) => {
              setEditingDeck(deck);
              setShowDeckModal(true);
            }}
            onDeleteDeck={handleDeleteDeck}
            onBack={handleBackFromDecks}
            onReviewAll={handleReviewFolderDecks}
          />
        )}

        {viewMode === 'deck-detail' && selectedDeck && (
          <DeckDetail
            deck={selectedDeck}
            cards={cards}
            onBack={() => {
              setSelectedDeck(null);
              setCards([]);
              if (selectedFolder) {
                setViewMode('decks');
              } else {
                setViewMode('folders');
              }
            }}
            onReview={handleReviewDeck}
            onAddCard={() => {
              setEditingCard(undefined);
              setShowCardModal(true);
            }}
            onEditDeck={() => {
              setEditingDeck(selectedDeck);
              setShowDeckModal(true);
            }}
          />
        )}

        {viewMode === 'cards' && selectedDeck && (
          <FlashcardViewer
            deck={selectedDeck}
            cards={cards}
            onBack={handleBackFromCards}
            onAddCard={() => {
              setEditingCard(undefined);
              setShowCardModal(true);
            }}
            onEditCard={(card) => {
              setEditingCard(card);
              setShowCardModal(true);
            }}
            onDeleteCard={handleDeleteCard}
            onRateCard={handleRateCard}
            onRefresh={() => loadCards(selectedDeck.id)}
          />
        )}

        {viewMode === 'review-all' && (
          <FlashcardViewer
            deck={{
              id: 'review-all',
              user_id: user.id,
              title: selectedFolder ? `Revisar: ${selectedFolder.name}` : 'Revisar Todos',
              description: `${allCards.length} card${allCards.length !== 1 ? 's' : ''} no total`,
              created_at: '',
              updated_at: '',
            }}
            cards={allCards}
            onBack={handleBackFromReview}
            onAddCard={() => {}}
            onEditCard={(card) => {
              setEditingCard(card);
              setShowCardModal(true);
            }}
            onDeleteCard={handleDeleteCard}
            onRateCard={handleRateCard}
            onRefresh={handleReviewFolderDecks}
          />
        )}
      </main>

      {showFolderModal && (
        <FolderModal
          folder={editingFolder}
          onClose={() => {
            setShowFolderModal(false);
            setEditingFolder(undefined);
          }}
          onSave={editingFolder ? handleUpdateFolder : handleCreateFolder}
        />
      )}

      {showDeckModal && (
        <DeckModal
          deck={editingDeck}
          folders={folders}
          currentFolderId={selectedFolder?.id}
          onClose={() => {
            setShowDeckModal(false);
            setEditingDeck(undefined);
          }}
          onSave={editingDeck ? handleUpdateDeck : handleCreateDeck}
        />
      )}

      {showCardModal && (
        <CardModal
          card={editingCard}
          onClose={() => {
            setShowCardModal(false);
            setEditingCard(undefined);
          }}
          onSave={editingCard ? handleUpdateCard : handleCreateCard}
        />
      )}

      {showSettingsModal && (
        <SettingsModal
          decks={decks.map(deck => ({
            ...deck,
            cards: cards.filter(c => c.deck_id === deck.id),
          }))}
          onClose={() => setShowSettingsModal(false)}
          onImport={handleImportDecks}
        />
      )}
    </div>
  );
}

export default App;
