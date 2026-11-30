import type { Outcome } from '@/game/types';

export type TurnRecord = {
  cardId: string;
  outcome: Outcome;
};

export type OutcomeCounts = {
  got: number;
  skipped: number;
  buzzed: number;
};

export function countOutcomes(records: readonly TurnRecord[]): OutcomeCounts {
  const counts: OutcomeCounts = { got: 0, skipped: 0, buzzed: 0 };
  for (const record of records) {
    if (record.outcome === 'got') counts.got += 1;
    else if (record.outcome === 'skipped') counts.skipped += 1;
    else counts.buzzed += 1;
  }
  return counts;
}

/** Got it is +1, a buzz is −1, a skip is 0. The total may be negative. */
export function scoreDelta(records: readonly TurnRecord[]): number {
  const counts = countOutcomes(records);
  return counts.got - counts.buzzed;
}

export type SideStanding = {
  id: string;
  name: string;
  score: number;
  cardsGot: number;
};

export type RankedSide = {
  place: number;
  side: SideStanding;
};

/**
 * Highest score first. Equal scores share a place.
 * Cards got only orders the list when scores match; it does not split the place.
 */
export function rankSides(sides: readonly SideStanding[]): RankedSide[] {
  const sorted = sides
    .map((side, index) => ({ side, index }))
    .sort(
      (a, b) =>
        b.side.score - a.side.score ||
        b.side.cardsGot - a.side.cardsGot ||
        a.index - b.index,
    );

  let place = 1;
  return sorted.map((entry, index) => {
    const previous = sorted[index - 1];
    if (previous && previous.side.score !== entry.side.score) {
      place = index + 1;
    }
    return { place, side: entry.side };
  });
}

export function winnersOf(ranked: readonly RankedSide[]): RankedSide[] {
  return ranked.filter((entry) => entry.place === 1);
}

/** The side or sides with the most cards got. Independent of the score ranking. */
export function cardLeaders(sides: readonly SideStanding[]): SideStanding[] {
  if (sides.length === 0) return [];
  const best = Math.max(...sides.map((side) => side.cardsGot));
  return sides.filter((side) => side.cardsGot === best);
}
