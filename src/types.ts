/**
 * Types declarations for PintarKidz educational app.
 */

export interface AlphabetCard {
  letter: string;
  word: string;
  emoji: string;
  color: string; // Tailwind background color class
  borderColor: string; // Tailwind border color class
}

export interface VocabItem {
  id: string;
  source: string; // Indonesian word
  target: string; // Translation word (English / Lampung)
  emoji: string;
  pronunciation?: string; // Lampung phonetic / helpful guide
}

export interface LanguageCategory {
  id: string;
  name: string; // e.g. "Hewan (Binatang)", "Angka"
  emoji: string;
  items: VocabItem[];
}

export interface ComicPanel {
  id: number;
  imageEmoji: string;
  secondaryEmojis: string[];
  backdropColor: string;
  speaker: string;
  speakerEmoji: string;
  dialog: string;
  narrative: string;
}

export interface ComicStory {
  id: string;
  title: string;
  genre: string;
  genreEmoji: string;
  description: string;
  coverEmoji: string;
  cardColor: string;
  badgeColor: string;
  ageGroup: string;
  panels: ComicPanel[];
}

export interface MiniLesson {
  id: string;
  title: string;
  emoji: string;
  description: string;
  color: string;
  badge: string;
}

export interface MathQuestion {
  num1: number;
  num2: number;
  emoji: string;
  options: number[];
  answer: number;
}
