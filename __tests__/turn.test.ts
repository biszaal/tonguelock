import type { GameConfig } from '@/game/types';
import { correctOutcome, createTurn, skipsLeft } from '@/game/turn';
import {
  confirmSummary,
  correctRecord,
  createGame,
  expireIfNeeded,
  pauseForBackground,
  playCard,
  resumeFromPause,
  startTurn,
} from '@/game/game';
import { mulberry32 } from '@/game/random';

const config: GameConfig = {
  mode: 'forbidden',
  roundLength: 60,
  skips: 3,
  win: { kind: 'score', target: 10 },
  deckIds: ['everyday'],
  difficulties: ['easy', 'medium', 'hard'],
  noTeams: false,
};

function newMatch(pool: string[] = ['c1', 'c2', 'c3', 'c4', 'c5', 'c6']) {
  return createGame({
    config,
    sideNames: ['Red', 'Blue'],
    pool,
    deckNames: ['Everyday Things'],
    rng: mulberry32(4),
  });
}

describe('turn state machine', () => {
  it('walks ready → running → paused → running → ended', () => {
    let state = newMatch();
    expect(state.phase).toBe('pass');
    expect(state.turn.phase).toBe('ready');
    expect(state.turn.currentCardId).toBeNull();
    expect(state.turn.concealed).toBe(true);

    state = startTurn(state, 0, mulberry32(1));
    expect(state.phase).toBe('turn');
    expect(state.turn.phase).toBe('running');
    expect(state.turn.concealed).toBe(false);
    expect(state.turn.currentCardId).not.toBeNull();
    const shown = state.turn.currentCardId;

    state = pauseForBackground(state, 5_000);
    expect(state.turn.phase).toBe('paused');
    expect(state.turn.concealed).toBe(true);
    expect(state.turn.currentCardId).toBe(shown);

    state = resumeFromPause(state, 20_000);
    expect(state.turn.phase).toBe('running');
    expect(state.turn.concealed).toBe(false);

    state = expireIfNeeded(state, 75_000);
    expect(state.phase).toBe('summary');
    expect(state.turn.phase).toBe('ended');
    expect(state.turn.currentCardId).toBeNull();
    expect(state.turn.concealed).toBe(true);
    expect(state.pile).toContain(shown);
  });

  it('does not reveal a card before the turn starts', () => {
    const state = newMatch();
    expect(state.turn.currentCardId).toBeNull();
    expect(state.turn.concealed).toBe(true);
    expect(pauseForBackground(state, 0)).toBe(state);
  });
});

describe('scoring', () => {
  it('scores got it, skip and buzz, and stops at the skip limit', () => {
    let state = startTurn(newMatch(), 0, mulberry32(9));
    const rng = mulberry32(9);

    state = playCard(state, 1_000, 'got', rng);
    state = playCard(state, 2_000, 'skipped', rng);
    state = playCard(state, 3_000, 'buzzed', rng);

    expect(state.turn.records.map((record) => record.outcome)).toEqual(['got', 'skipped', 'buzzed']);
    expect(state.sides[0]!.score).toBe(0);

    const limited = createGame({
      config: { ...config, skips: 1 },
      sideNames: ['Red', 'Blue'],
      pool: ['c1', 'c2', 'c3', 'c4'],
      deckNames: ['Everyday Things'],
      rng: mulberry32(2),
    });
    let tight = startTurn(limited, 0, mulberry32(2));
    tight = playCard(tight, 100, 'skipped', mulberry32(2));
    const rejected = playCard(tight, 200, 'skipped', mulberry32(2));
    expect(rejected).toBe(tight);
    expect(skipsLeft(rejected.turn)).toBe(0);
    expect(rejected.turn.records).toHaveLength(1);
  });

  it('rejects a skip when none are allowed and a buzz outside Forbidden', () => {
    const noSkips = startTurn(
      createGame({
        config: { ...config, mode: 'describe', skips: 0 },
        sideNames: ['Red', 'Blue'],
        pool: ['c1', 'c2', 'c3'],
        deckNames: ['Everyday Things'],
        rng: mulberry32(1),
      }),
      0,
      mulberry32(1),
    );
    expect(playCard(noSkips, 100, 'skipped', mulberry32(1))).toBe(noSkips);
    expect(playCard(noSkips, 100, 'buzzed', mulberry32(1))).toBe(noSkips);

    const got = playCard(noSkips, 100, 'got', mulberry32(1));
    expect(got.turn.records[0]!.outcome).toBe('got');
  });

  it('lets the summary correct a call before the score is committed', () => {
    let state = startTurn(newMatch(), 0, mulberry32(5));
    state = playCard(state, 1_000, 'got', mulberry32(5));
    state = playCard(state, 2_000, 'buzzed', mulberry32(5));
    state = expireIfNeeded(state, 60_000);

    state = correctRecord(state, 1, 'got');
    expect(state.turn.records[1]!.outcome).toBe('got');
    state = confirmSummary(state);
    expect(state.sides[0]!.score).toBe(2);
    expect(state.sides[0]!.cardsGot).toBe(2);
    expect(state.phase).toBe('pass');
    expect(state.sideIndex).toBe(1);
    expect(state.turn.phase).toBe('ready');
    expect(state.turn.currentCardId).toBeNull();
  });

  it('does not let a describe game correct a word into a buzz', () => {
    const ended = {
      ...createTurn('describe', 60_000, 3),
      phase: 'ended' as const,
      records: [{ cardId: 'c1', outcome: 'got' as const }],
    };
    expect(correctOutcome(ended, 0, 'buzzed')).toBe(ended);
    const forbidden = {
      ...createTurn('forbidden', 60_000, 3),
      phase: 'ended' as const,
      records: [{ cardId: 'c1', outcome: 'got' as const }],
    };
    expect(correctOutcome(forbidden, 0, 'buzzed').records[0]!.outcome).toBe('buzzed');
  });
});
