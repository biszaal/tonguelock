import { BLOCKED_PHRASES, BLOCKED_TERMS } from '@/content/blocklist';
import { compact, normalise } from '@/content/normalise';
import {
  DIFFICULTIES,
  FORBIDDEN_COUNT,
  MAX_TEXT_LENGTH,
  MIN_CARDS,
  MIN_CARDS_PER_DECK,
  MIN_DECKS,
  type Card,
  type Deck,
  type Difficulty,
  type RawDeck,
} from '@/content/types';

export type ContentIssue = {
  deckId: string;
  target: string;
  message: string;
};

const BLOCKED_WORDS = new Set(BLOCKED_TERMS);

export function isBlockedText(value: string): boolean {
  const normalised = normalise(value);
  if (!normalised) return false;
  if (BLOCKED_WORDS.has(normalised)) return true;
  for (const token of normalised.split(' ')) {
    if (BLOCKED_WORDS.has(token)) return true;
  }
  return BLOCKED_PHRASES.some((phrase) => normalised.includes(phrase));
}

function isDifficulty(value: string): value is Difficulty {
  return (DIFFICULTIES as readonly string[]).includes(value);
}

function overlaps(target: string, word: string): boolean {
  const left = compact(target);
  const right = compact(word);
  if (!left || !right) return true;
  return left === right || left.includes(right) || right.includes(left);
}

export function validateDecks(rawDecks: readonly RawDeck[]): {
  ok: boolean;
  issues: ContentIssue[];
  decks: Deck[];
  cards: Card[];
} {
  const issues: ContentIssue[] = [];
  const decks: Deck[] = [];
  const seenTargets = new Map<string, string>();
  const seenIds = new Set<string>();

  rawDecks.forEach((raw, deckIndex) => {
    const deckId = typeof raw.id === 'string' ? raw.id.trim() : '';
    const deckName = typeof raw.name === 'string' ? raw.name.trim() : '';
    if (!deckId) issues.push({ deckId: `deck-${deckIndex}`, target: '', message: 'Deck id is empty.' });
    if (!deckName) {
      issues.push({ deckId: deckId || `deck-${deckIndex}`, target: '', message: 'Deck name is empty.' });
    }
    if (seenIds.has(deckId)) {
      issues.push({ deckId, target: '', message: 'Duplicate deck id.' });
    }
    seenIds.add(deckId);

    const cards: Card[] = [];
    raw.cards.forEach((rawCard, cardIndex) => {
      const target = typeof rawCard.target === 'string' ? rawCard.target.trim() : '';
      const where = { deckId: deckId || `deck-${deckIndex}`, target };
      if (!target) {
        issues.push({ ...where, message: 'Target is empty.' });
        return;
      }
      if ([...target].length > MAX_TEXT_LENGTH) {
        issues.push({ ...where, message: `Target is longer than ${MAX_TEXT_LENGTH} characters.` });
      }
      const difficulty = String(rawCard.difficulty);
      if (!isDifficulty(difficulty)) {
        issues.push({ ...where, message: 'Difficulty must be easy, medium or hard.' });
      }
      if (isBlockedText(target)) {
        issues.push({ ...where, message: 'Target is on the blocklist.' });
      }

      const key = compact(target);
      const previous = seenTargets.get(key);
      if (previous) {
        issues.push({ ...where, message: `Duplicate target (also in ${previous}).` });
      } else {
        seenTargets.set(key, deckId);
      }

      const forbidden = Array.isArray(rawCard.forbidden) ? rawCard.forbidden.map((word) => word.trim()) : [];
      if (forbidden.length !== FORBIDDEN_COUNT) {
        issues.push({ ...where, message: `Needs exactly ${FORBIDDEN_COUNT} forbidden words.` });
      }
      const seenForbidden = new Set<string>();
      forbidden.forEach((word) => {
        if (!word) {
          issues.push({ ...where, message: 'A forbidden word is empty.' });
          return;
        }
        if ([...word].length > MAX_TEXT_LENGTH) {
          issues.push({ ...where, message: `Forbidden word "${word}" is longer than ${MAX_TEXT_LENGTH} characters.` });
        }
        if (isBlockedText(word)) {
          issues.push({ ...where, message: `Forbidden word "${word}" is on the blocklist.` });
        }
        if (overlaps(target, word)) {
          issues.push({
            ...where,
            message: `Forbidden word "${word}" overlaps the target.`,
          });
        }
        const forbiddenKey = compact(word);
        if (seenForbidden.has(forbiddenKey)) {
          issues.push({ ...where, message: `Forbidden word "${word}" is repeated on this card.` });
        }
        seenForbidden.add(forbiddenKey);
      });

      if (forbidden.length === FORBIDDEN_COUNT && isDifficulty(difficulty) && target) {
        cards.push({
          id: `${deckId}-${cardIndex + 1}`,
          deckId,
          target,
          difficulty,
          forbidden: forbidden as Card['forbidden'],
        });
      }
    });

    if (cards.length < MIN_CARDS_PER_DECK) {
      issues.push({
        deckId,
        target: '',
        message: `Deck has ${cards.length} valid cards; needs at least ${MIN_CARDS_PER_DECK}.`,
      });
    }
    decks.push({ id: deckId, name: deckName, cards });
  });

  const total = decks.reduce((sum, deck) => sum + deck.cards.length, 0);
  if (decks.length < MIN_DECKS) {
    issues.push({ deckId: '', target: '', message: `Needs at least ${MIN_DECKS} decks.` });
  }
  if (total < MIN_CARDS) {
    issues.push({ deckId: '', target: '', message: `Needs at least ${MIN_CARDS} cards; found ${total}.` });
  }

  return { ok: issues.length === 0, issues, decks, cards: decks.flatMap((deck) => deck.cards) };
}
