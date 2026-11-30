import { shuffle } from '@/game/random';

export type DrawResult = {
  cardId: string;
  pile: string[];
  reshuffled: boolean;
};

/**
 * Draw the next card without replacement.
 * When the pile is empty the whole pool is shuffled again.
 * `avoidId` is kept off the top of a fresh shuffle when the pool has another card,
 * so the word just played does not come straight back.
 */
export function drawFromPile(
  pile: readonly string[],
  pool: readonly string[],
  rng: () => number,
  avoidId?: string,
): DrawResult | null {
  if (pool.length === 0) return null;

  let nextPile = pile.slice();
  let reshuffled = false;

  if (nextPile.length === 0) {
    nextPile = shuffle(pool, rng);
    reshuffled = true;
    if (avoidId && nextPile.length > 1 && nextPile[0] === avoidId) {
      const swapIndex = 1 + Math.floor(rng() * (nextPile.length - 1));
      const first = nextPile[0] as string;
      nextPile[0] = nextPile[swapIndex] as string;
      nextPile[swapIndex] = first;
    }
  }

  const cardId = nextPile[0];
  if (!cardId) return null;
  return { cardId, pile: nextPile.slice(1), reshuffled };
}

/** An unanswered card goes to the bottom, and only if it is not already queued. */
export function returnCard(pile: readonly string[], cardId: string): string[] {
  if (pile.includes(cardId)) return pile.slice();
  return [...pile, cardId];
}

export function buildPile(pool: readonly string[], rng: () => number): string[] {
  return shuffle(pool, rng);
}
