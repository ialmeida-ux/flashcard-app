import { Deck, Card } from './supabase';

export interface DeckCSV {
  title: string;
  description: string;
  cards: CardCSV[];
}

export interface CardCSV {
  title: string;
  subject: string;
  question: string;
  answer: string;
  image_url?: string;
}

export function exportDecksToCSV(decks: (Deck & { cards: Card[] })[]): string {
  const rows: string[][] = [];

  decks.forEach((deck, deckIndex) => {
    if (deckIndex > 0) {
      rows.push([]);
    }

    rows.push(['Deck: ' + deck.title]);
    rows.push(['Descrição: ' + (deck.description || '')]);
    rows.push([]);
    rows.push(['Título do Card', 'Assunto', 'Pergunta', 'Resposta', 'URL da Imagem']);

    deck.cards.forEach((card) => {
      rows.push([
        card.title,
        card.subject,
        card.question,
        card.answer,
        card.image_url || '',
      ]);
    });
  });

  return rows.map(row =>
    row.map(cell =>
      typeof cell === 'string' && (cell.includes(',') || cell.includes('"') || cell.includes('\n'))
        ? `"${cell.replace(/"/g, '""')}"`
        : cell
    ).join(',')
  ).join('\n');
}

export function parseCSVToDecks(csvContent: string): DeckCSV[] {
  const lines = csvContent.split('\n');
  const decks: DeckCSV[] = [];
  let currentDeck: DeckCSV | null = null;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();

    if (!line) continue;

    if (line.startsWith('Deck: ')) {
      if (currentDeck) {
        decks.push(currentDeck);
      }
      const deckTitle = line.substring(6).trim();
      currentDeck = {
        title: deckTitle,
        description: '',
        cards: [],
      };
    } else if (line.startsWith('Descrição: ') && currentDeck) {
      currentDeck.description = line.substring(11).trim();
    } else if (line.includes(',') && currentDeck && !line.startsWith('Título')) {
      const card = parseCSVLine(line);
      if (card.title) {
        currentDeck.cards.push(card);
      }
    }
  }

  if (currentDeck) {
    decks.push(currentDeck);
  }

  return decks;
}

function parseCSVLine(line: string): CardCSV {
  const cells: string[] = [];
  let current = '';
  let insideQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    const nextChar = line[i + 1];

    if (char === '"') {
      if (insideQuotes && nextChar === '"') {
        current += '"';
        i++;
      } else {
        insideQuotes = !insideQuotes;
      }
    } else if (char === ',' && !insideQuotes) {
      cells.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }

  cells.push(current.trim());

  return {
    title: cells[0] || '',
    subject: cells[1] || '',
    question: cells[2] || '',
    answer: cells[3] || '',
    image_url: cells[4] || undefined,
  };
}

export function downloadCSV(content: string, filename: string): void {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);

  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
