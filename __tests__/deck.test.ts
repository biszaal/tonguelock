import { buildPile, drawFromPile, returnCard } from '@/game/deck';
import { mulberry32 } from '@/game/random';

describe('deck drawing', () => {
  const pool = ['a', 'b', 'c', 'd'];

  it('builds a pile that contains each card once', () => {
    const pile = buildPile(pool, mulberry32(1));
    expect(pile.slice().sort()).toEqual([...pool].sort());
  });

  it('does not repeat a card until the pile runs out, then reshuffles', () => {
    const rng = mulberry32(7);
    let pile = buildPile(pool, rng);
    const seen: string[] = [];
    let reshuffles = 0;

    for (let i = 0; i < pool.length; i += 1) {
      const drawn = drawFromPile(pile, pool, rng);
      expect(drawn).not.toBeNull();
      expect(drawn!.reshuffled).toBe(false);
      seen.push(drawn!.cardId);
      pile = drawn!.pile;
    }

    expect(new Set(seen).size).toBe(pool.length);
    expect(pile).toHaveLength(0);

    const again = drawFromPile(pile, pool, rng);
    expect(again!.reshuffled).toBe(true);
    expect(pool).toContain(again!.cardId);
    reshuffles += 1;
    expect(reshuffles).toBe(1);
  });

  it('keeps the card just played off the top of a reshuffle when it can', () => {
    const rng = mulberry32(3);
    const drawn = drawFromPile([], ['keep', 'other', 'third'], rng, 'keep');
    expect(drawn!.reshuffled).toBe(true);
    expect(drawn!.cardId).not.toBe('keep');
  });

  it('returns an unanswered card to the bottom without duplicating it', () => {
    expect(returnCard(['a', 'b'], 'c')).toEqual(['a', 'b', 'c']);
    expect(returnCard(['c', 'a'], 'c')).toEqual(['c', 'a']);
  });

  it('returns null when nothing was selected', () => {
    expect(drawFromPile([], [], mulberry32(1))).toBeNull();
  });
});
