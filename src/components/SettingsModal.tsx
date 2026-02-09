import { useState, useRef } from 'react';
import { X, Download, Upload, AlertCircle } from 'lucide-react';
import { Deck, Card } from '../lib/supabase';
import { exportDecksToCSV, parseCSVToDecks, downloadCSV } from '../lib/csvImportExport';

type SettingsModalProps = {
  decks: (Deck & { cards: Card[] })[];
  onClose: () => void;
  onImport: (decks: Array<{ title: string; description: string; cards: Array<{ title: string; subject: string; question: string; answer: string; image_url?: string }> }>) => void;
};

export function SettingsModal({ decks, onClose, onImport }: SettingsModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleExport = () => {
    try {
      setError('');
      const decksWithCards = decks.map(deck => ({
        ...deck,
        cards: deck.cards || [],
      }));

      const csv = exportDecksToCSV(decksWithCards);
      const timestamp = new Date().toISOString().split('T')[0];
      downloadCSV(csv, `flashcards-export-${timestamp}.csv`);
      setSuccess('Decks exportados com sucesso!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Erro ao exportar decks');
    }
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const text = await file.text();
      const parsedDecks = parseCSVToDecks(text);

      if (parsedDecks.length === 0) {
        throw new Error('Nenhum deck encontrado no arquivo CSV');
      }

      onImport(parsedDecks);
      setSuccess(`${parsedDecks.length} deck(s) importado(s) com sucesso!`);
      setTimeout(() => {
        setSuccess('');
        onClose();
      }, 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao importar CSV');
    } finally {
      setLoading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-slate-200 sticky top-0 bg-white">
          <h2 className="text-2xl font-bold text-slate-800">Configurações</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-slate-600" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div>
            <h3 className="text-lg font-semibold text-slate-800 mb-4">Importar/Exportar Decks</h3>

            {error && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex gap-2">
                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-red-700">{error}</p>
              </div>
            )}

            {success && (
              <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg flex gap-2">
                <AlertCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-green-700">{success}</p>
              </div>
            )}

            <div className="space-y-3">
              <button
                onClick={handleExport}
                disabled={decks.length === 0}
                className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-lg hover:from-blue-600 hover:to-cyan-600 transition-all shadow-lg shadow-blue-500/30 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Download className="w-5 h-5" />
                Exportar Decks
              </button>

              <button
                onClick={handleImportClick}
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-white text-slate-700 border-2 border-slate-200 rounded-lg hover:bg-slate-50 transition-all font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Upload className="w-5 h-5" />
                {loading ? 'Importando...' : 'Importar Decks (CSV)'}
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept=".csv"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>
          </div>

          <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
            <h4 className="font-semibold text-slate-800 mb-3">Formato do CSV</h4>
            <div className="space-y-2 text-sm text-slate-600">
              <p>O arquivo CSV deve ter o seguinte formato:</p>
              <div className="bg-white p-3 rounded border border-slate-200 font-mono text-xs overflow-x-auto">
                <pre>{`Deck: Nome do Deck
Descrição: Descrição do deck

Título do Card,Assunto,Pergunta,Resposta,URL da Imagem
Card 1,Tema,Qual é...?,A resposta é...
Card 2,Tema,Próxima pergunta,Próxima resposta`}</pre>
              </div>
              <p className="mt-2">Separe múltiplos decks com uma linha em branco.</p>
            </div>
          </div>

          <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
            <h4 className="font-semibold text-blue-900 mb-2">Dicas</h4>
            <ul className="text-sm text-blue-800 space-y-1 list-disc list-inside">
              <li>Use a exportação para fazer backup dos seus decks</li>
              <li>Edite o CSV em um editor de texto ou planilha</li>
              <li>Importe para criar novos decks a partir de um arquivo</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
