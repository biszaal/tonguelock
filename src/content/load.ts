import actions from '@/content/decks/actions.json';
import animals from '@/content/decks/animals.json';
import everyday from '@/content/decks/everyday.json';
import feelings from '@/content/decks/feelings.json';
import food from '@/content/decks/food.json';
import holidays from '@/content/decks/holidays.json';
import home from '@/content/decks/home.json';
import jobs from '@/content/decks/jobs.json';
import nature from '@/content/decks/nature.json';
import science from '@/content/decks/science.json';
import sports from '@/content/decks/sports.json';
import world from '@/content/decks/world.json';
import type { Card, Deck, Difficulty, RawDeck } from '@/content/types';
import { validateDecks } from '@/content/validate';

/** Display order. JSON files stay easy to edit one deck at a time. */
export const RAW_DECKS: readonly RawDeck[] = [
  everyday,
  food,
  animals,
  world,
  jobs,
  sports,
  home,
  nature,
  actions,
  feelings,
  science,
  holidays,
] as unknown as RawDeck[];

export type Catalog = {
  decks: Deck[];
  cards: Card[];
  byId: Map<string, Card>;
};

export function loadCatalog(raw: readonly RawDeck[] = RAW_DECKS): Catalog {
  const result = validateDecks(raw);
  if (!result.ok) {
    throw new Error(result.issues.map((issue) => `${issue.deckId} ${issue.target}: ${issue.message}`).join('\n'));
  }
  return {
    decks: result.decks,
    cards: result.cards,
    byId: new Map(result.cards.map((card) => [card.id, card])),
  };
}

export function selectCards(
  catalog: Catalog,
  deckIds: readonly string[],
  difficulties: readonly Difficulty[],
): Card[] {
  const decks = new Set(deckIds);
  const levels = new Set(difficulties);
  return catalog.cards.filter((card) => decks.has(card.deckId) && levels.has(card.difficulty));
}

export const CATALOG = loadCatalog();
