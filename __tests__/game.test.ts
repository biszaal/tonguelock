import {
  confirmSummary,
  createGame,
  currentSide,
  expireIfNeeded,
  passHeadline,
  playCard,
  ranking,
  resultsTitle,
  mostCards,
  roundProgress,
  startTurn,
} from '@/game/game';
import { mulberry32 } from '@/game/random';
import type { GameConfig } from '@/game/types';

const pool = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];

function config(overrides: Partial<GameConfig> = {}): GameConfig {
  return {
    mode: 'describe',
    roundLength: 30,
    skips: 'unlimited',
    win: { kind: 'score', target: 10 },
    deckIds: ['everyday'],
    difficulties: ['easy'],
    noTeams: false,
    ...overrides,
  };
}

function playGot(names: string[], win: GameConfig['win'], gets: number[]) {
  let state = createGame({
    config: config({ win, skips: 0 }),
    sideNames: names,
    pool,
    deckNames: ['Everyday Things'],
    rng: mulberry32(11),
  });
  const rng = mulberry32(12);

  for (let round = 0; state.phase !== 'results' && round < 40; round += 1) {
    const side = state.sideIndex;
    const targetGets = gets[side] ?? 0;
    state = startTurn(state, round * 100_000, rng);
    for (let i = 0; i < targetGets; i += 1) {
      state = playCard(state, round * 100_000 + i + 1, 'got', rng);
    }
    state = expireIfNeeded(state, round * 100_000 + 30_000);
    if (state.phase === 'summary') state = confirmSummary(state);
  }
  return state;
}

describe('win conditions and rotation', () => {
  it('ends when a team reaches the target score', () => {
    const state = playGot(['Red', 'Blue', 'Green'], { kind: 'score', target: 10 }, [10]);
    expect(state.phase).toBe('results');
    expect(state.sides[0]!.score).toBe(10);
    expect(state.sides[1]!.score).toBe(0);
    expect(ranking(state)[0]!.side.name).toBe('Red');
    expect(resultsTitle(ranking(state))).toBe('Red wins');
  });

  it('plays a set number of rounds and then ranks the teams', () => {
    const state = playGot(['Red', 'Blue'], { kind: 'rounds', rounds: 3 }, [1, 2]);
    expect(state.phase).toBe('results');
    expect(state.roundsCompleted).toBe(3);
    expect(state.sides.map((side) => side.score)).toEqual([3, 6]);
    expect(ranking(state).map((entry) => entry.side.name)).toEqual(['Blue', 'Red']);
    expect(mostCards(state).map((side) => side.name)).toEqual(['Blue']);
  });

  it('shares first place when the scores match', () => {
    const state = playGot(['Red', 'Blue'], { kind: 'rounds', rounds: 3 }, [1, 1]);
    const ranked = ranking(state);
    expect(ranked[0]!.place).toBe(1);
    expect(ranked[1]!.place).toBe(1);
    expect(resultsTitle(ranked)).toBe('Tie: Red and Blue');
  });

  it('rotates every team and then starts the next round', () => {
    let state = createGame({
      config: config({ win: { kind: 'rounds', rounds: 5 }, roundLength: 30 }),
      sideNames: ['Red', 'Blue', 'Green'],
      pool,
      deckNames: ['Everyday Things'],
      rng: mulberry32(1),
    });
    const seen: string[] = [];
    for (let i = 0; i < 3; i += 1) {
      seen.push(currentSide(state).name);
      expect(roundProgress(state)).toEqual({ current: 1, total: 5 });
      state = startTurn(state, i * 1000, mulberry32(i + 1));
      state = expireIfNeeded(state, i * 1000 + 30_000);
      state = confirmSummary(state);
    }
    expect(seen).toEqual(['Red', 'Blue', 'Green']);
    expect(state.roundsCompleted).toBe(1);
    expect(currentSide(state).name).toBe('Red');
    expect(roundProgress(state).current).toBe(2);
    expect(state.phase).toBe('pass');
  });

  it('names a single forehead player without calling them a team', () => {
    const state = createGame({
      config: config({ mode: 'forehead', noTeams: true }),
      sideNames: ['Guesser'],
      pool,
      deckNames: ['Animals'],
      rng: mulberry32(1),
    });
    expect(passHeadline(state)).toBe('Hold the phone up');
  });

  it('allows a negative score after buzzes', () => {
    let state = createGame({
      config: config({ mode: 'forbidden', skips: 0, win: { kind: 'rounds', rounds: 3 } }),
      sideNames: ['Red', 'Blue'],
      pool,
      deckNames: ['Everyday Things'],
      rng: mulberry32(2),
    });
    state = startTurn(state, 0, mulberry32(2));
    state = playCard(state, 100, 'buzzed', mulberry32(2));
    state = expireIfNeeded(state, 30_000);
    state = confirmSummary(state);
    expect(state.sides[0]!.score).toBe(-1);
  });
});
