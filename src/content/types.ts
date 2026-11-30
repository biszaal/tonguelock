export const DIFFICULTIES = ['easy', 'medium', 'hard'] as const;

export type Difficulty = (typeof DIFFICULTIES)[number];

export type RawCard = {
  target: string;
  difficulty: Difficulty | string;
  forbidden: readonly string[];
};

export type RawDeck = {
  id: string;
  name: string;
  cards: readonly RawCard[];
};

export type Card = {
  id: string;
  deckId: string;
  target: string;
  difficulty: Difficulty;
  forbidden: [string, string, string, string, string];
};

export type Deck = {
  id: string;
  name: string;
  cards: Card[];
};

export const MIN_CARDS = 600;
export const MIN_DECKS = 10;
export const MIN_CARDS_PER_DECK = 40;
export const MAX_TEXT_LENGTH = 30;
export const FORBIDDEN_COUNT = 5;
