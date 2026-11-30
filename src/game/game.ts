import { buildPile, drawFromPile, returnCard } from '@/game/deck';
import { cardLeaders, rankSides, scoreDelta, type RankedSide, type SideStanding } from '@/game/score';
import { isTimeUp } from '@/game/timer';
import {
  beginTurn,
  canSkip,
  correctOutcome,
  createTurn,
  expireTurn,
  pauseTurn,
  playOutcome,
  resumeTurn,
  type TurnState,
} from '@/game/turn';
import { modeLabel, skipLimitOf, type GameConfig, type Outcome } from '@/game/types';

export type GamePhase = 'pass' | 'turn' | 'summary' | 'results';

export type GameState = {
  config: GameConfig;
  phase: GamePhase;
  sides: SideStanding[];
  sideIndex: number;
  /** Full cycles finished. A cycle is one turn for every side. */
  roundsCompleted: number;
  pile: string[];
  pool: string[];
  turn: TurnState;
  deckNames: string[];
};

export type NewGameInput = {
  config: GameConfig;
  sideNames: string[];
  pool: readonly string[];
  deckNames: readonly string[];
  rng: () => number;
};

function freshTurn(config: GameConfig): TurnState {
  return createTurn(config.mode, config.roundLength * 1000, skipLimitOf(config.skips));
}

export function createGame(input: NewGameInput): GameState {
  const names = input.sideNames.length > 0 ? input.sideNames : ['Team 1'];
  return {
    config: input.config,
    phase: 'pass',
    sides: names.map((name, index) => ({
      id: `side-${index + 1}`,
      name,
      score: 0,
      cardsGot: 0,
    })),
    sideIndex: 0,
    roundsCompleted: 0,
    pool: input.pool.slice(),
    pile: buildPile(input.pool, input.rng),
    turn: freshTurn(input.config),
    deckNames: input.deckNames.slice(),
  };
}

export function currentSide(state: GameState): SideStanding {
  return state.sides[state.sideIndex] ?? state.sides[0]!;
}

export function startTurn(state: GameState, now: number, rng: () => number): GameState {
  if (state.phase !== 'pass') return state;
  const drawn = drawFromPile(state.pile, state.pool, rng);
  if (!drawn) return state;
  return {
    ...state,
    phase: 'turn',
    pile: drawn.pile,
    turn: beginTurn(state.turn, now, drawn.cardId, drawn.reshuffled),
  };
}

export function pauseForBackground(state: GameState, now: number): GameState {
  if (state.phase !== 'turn') return state;
  return { ...state, turn: pauseTurn(state.turn, now) };
}

export function resumeFromPause(state: GameState, now: number): GameState {
  if (state.phase !== 'turn') return state;
  return { ...state, turn: resumeTurn(state.turn, now) };
}

function endFromClock(state: GameState, now: number): GameState {
  const expired = expireTurn(state.turn, now);
  const pile = expired.returnedCardId
    ? returnCard(state.pile, expired.returnedCardId)
    : state.pile;
  return { ...state, phase: 'summary', pile, turn: expired.turn };
}

export function playCard(
  state: GameState,
  now: number,
  outcome: Outcome,
  rng: () => number,
): GameState {
  if (state.phase !== 'turn' || state.turn.phase !== 'running') return state;
  if (isTimeUp(state.turn.timer, now)) return endFromClock(state, now);
  if (outcome === 'skipped' && !canSkip(state.turn)) return state;
  if (outcome === 'buzzed' && state.config.mode !== 'forbidden') return state;

  const drawn = drawFromPile(state.pile, state.pool, rng, state.turn.currentCardId ?? undefined);
  const next = drawn ? { cardId: drawn.cardId, reshuffled: drawn.reshuffled } : null;
  const turn = playOutcome(state.turn, now, outcome, next);
  if (turn === state.turn) return state;

  return {
    ...state,
    turn,
    pile: next && turn.phase !== 'ended' ? drawn!.pile : state.pile,
    phase: turn.phase === 'ended' ? 'summary' : 'turn',
  };
}

export function expireIfNeeded(state: GameState, now: number): GameState {
  if (state.phase !== 'turn' || state.turn.phase !== 'running') return state;
  if (!isTimeUp(state.turn.timer, now)) return state;
  return endFromClock(state, now);
}

export function correctRecord(state: GameState, index: number, outcome: Outcome): GameState {
  if (state.phase !== 'summary') return state;
  return { ...state, turn: correctOutcome(state.turn, index, outcome) };
}

function reachedScore(state: GameState, sides: SideStanding[]): boolean {
  const win = state.config.win;
  if (win.kind !== 'score') return false;
  return sides.some((side) => side.score >= win.target);
}

function finishedRounds(state: GameState, roundsCompleted: number): boolean {
  const win = state.config.win;
  if (win.kind !== 'rounds') return false;
  return roundsCompleted >= win.rounds;
}

export function confirmSummary(state: GameState): GameState {
  if (state.phase !== 'summary') return state;

  const got = state.turn.records.filter((record) => record.outcome === 'got').length;
  const delta = scoreDelta(state.turn.records);

  const sides = state.sides.map((side, index) =>
    index === state.sideIndex
      ? { ...side, score: side.score + delta, cardsGot: side.cardsGot + got }
      : side,
  );
  const nextIndex = (state.sideIndex + 1) % sides.length;
  const roundsCompleted = nextIndex === 0 ? state.roundsCompleted + 1 : state.roundsCompleted;
  const done = reachedScore(state, sides) || finishedRounds(state, roundsCompleted);

  if (done) {
    return {
      ...state,
      sides,
      roundsCompleted,
      phase: 'results',
      turn: { ...state.turn, currentCardId: null, concealed: true },
    };
  }

  return {
    ...state,
    sides,
    sideIndex: nextIndex,
    roundsCompleted,
    phase: 'pass',
    turn: freshTurn(state.config),
  };
}

export function ranking(state: GameState): RankedSide[] {
  return rankSides(state.sides);
}

export function mostCards(state: GameState): SideStanding[] {
  return cardLeaders(state.sides);
}

export function passHeadline(state: GameState): string {
  const side = currentSide(state);
  if (state.config.noTeams && state.sides.length === 1) {
    return 'Hold the phone up';
  }
  return `Pass to ${side.name}`;
}

/** 1-based round the phone is on. `total` is set only for a fixed number of rounds. */
export function roundProgress(state: GameState): { current: number; total: number | null } {
  const current =
    state.phase === 'results' ? Math.max(1, state.roundsCompleted) : state.roundsCompleted + 1;
  const total = state.config.win.kind === 'rounds' ? state.config.win.rounds : null;
  return { current, total };
}

export function resultsTitle(ranked: readonly RankedSide[]): string {
  const winners = ranked.filter((entry) => entry.place === 1);
  if (winners.length === 0) return 'Finished';
  if (winners.length === 1) return `${winners[0]!.side.name} wins`;
  return `Tie: ${winners.map((entry) => entry.side.name).join(' and ')}`;
}

export function decksLabel(names: readonly string[]): string {
  if (names.length === 0) return 'No deck';
  if (names.length === 1) return names[0]!;
  if (names.length === 2) return `${names[0]} and ${names[1]}`;
  return `${names[0]} and ${names.length - 1} more`;
}

export function gameModeLabel(state: GameState): string {
  return modeLabel(state.config.mode);
}
