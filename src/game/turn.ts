import type { Mode, Outcome } from '@/game/types';
import {
  createTimer,
  isTimeUp,
  pauseTimer,
  resumeTimer,
  startTimer,
  type TimerState,
} from '@/game/timer';
import { countOutcomes, scoreDelta, type TurnRecord } from '@/game/score';

export type TurnPhase = 'ready' | 'running' | 'paused' | 'ended';

export type TurnState = {
  phase: TurnPhase;
  timer: TimerState;
  skipsUsed: number;
  /** Null means unlimited. */
  skipLimit: number | null;
  records: TurnRecord[];
  currentCardId: string | null;
  /** Ready, paused and ended turns keep the word hidden. */
  concealed: boolean;
  reshuffleNotice: boolean;
  mode: Mode;
};

export function createTurn(mode: Mode, durationMs: number, skipLimit: number | null): TurnState {
  return {
    phase: 'ready',
    timer: createTimer(durationMs),
    skipsUsed: 0,
    skipLimit,
    records: [],
    currentCardId: null,
    concealed: true,
    reshuffleNotice: false,
    mode,
  };
}

export function canSkip(turn: TurnState): boolean {
  if (turn.phase !== 'running' || turn.currentCardId === null) return false;
  if (turn.skipLimit === null) return true;
  return turn.skipsUsed < turn.skipLimit;
}

export function skipsLeft(turn: TurnState): number | null {
  if (turn.skipLimit === null) return null;
  return Math.max(0, turn.skipLimit - turn.skipsUsed);
}

export function beginTurn(
  turn: TurnState,
  now: number,
  cardId: string,
  reshuffled: boolean,
): TurnState {
  if (turn.phase !== 'ready') return turn;
  return {
    ...turn,
    phase: 'running',
    timer: startTimer(turn.timer, now),
    currentCardId: cardId,
    concealed: false,
    reshuffleNotice: reshuffled,
  };
}

export function pauseTurn(turn: TurnState, now: number): TurnState {
  if (turn.phase !== 'running') return turn;
  return {
    ...turn,
    phase: 'paused',
    concealed: true,
    timer: pauseTimer(turn.timer, now),
  };
}

export function resumeTurn(turn: TurnState, now: number): TurnState {
  if (turn.phase !== 'paused') return turn;
  return {
    ...turn,
    phase: 'running',
    concealed: false,
    timer: resumeTimer(turn.timer, now),
  };
}

export function expireTurn(
  turn: TurnState,
  now: number,
): { turn: TurnState; returnedCardId: string | null } {
  if (turn.phase === 'ended' || turn.phase === 'ready') {
    return { turn, returnedCardId: null };
  }
  return {
    returnedCardId: turn.currentCardId,
    turn: {
      ...turn,
      phase: 'ended',
      timer: pauseTimer(turn.timer, now),
      currentCardId: null,
      concealed: true,
      reshuffleNotice: false,
    },
  };
}

type NextCard = { cardId: string; reshuffled: boolean } | null;

/**
 * Score the current card and move on.
 * Returns the same state when the action is not allowed.
 */
export function playOutcome(
  turn: TurnState,
  now: number,
  outcome: Outcome,
  next: NextCard,
): TurnState {
  if (turn.phase !== 'running' || turn.currentCardId === null) return turn;
  if (isTimeUp(turn.timer, now)) return turn;
  if (outcome === 'skipped' && !canSkip(turn)) return turn;
  if (outcome === 'buzzed' && turn.mode !== 'forbidden') return turn;

  const records = [...turn.records, { cardId: turn.currentCardId, outcome }];
  const skipsUsed = outcome === 'skipped' ? turn.skipsUsed + 1 : turn.skipsUsed;

  if (!next) {
    return {
      ...turn,
      records,
      skipsUsed,
      phase: 'ended',
      timer: pauseTimer(turn.timer, now),
      currentCardId: null,
      concealed: true,
      reshuffleNotice: false,
    };
  }

  return {
    ...turn,
    records,
    skipsUsed,
    currentCardId: next.cardId,
    concealed: false,
    reshuffleNotice: next.reshuffled,
  };
}

export function correctOutcome(turn: TurnState, index: number, outcome: Outcome): TurnState {
  if (turn.phase !== 'ended') return turn;
  if (outcome === 'buzzed' && turn.mode !== 'forbidden') return turn;
  const current = turn.records[index];
  if (!current || current.outcome === outcome) return turn;
  const records = turn.records.slice();
  records[index] = { cardId: current.cardId, outcome };
  return { ...turn, records };
}

export function turnPoints(turn: TurnState): number {
  return scoreDelta(turn.records);
}

export function turnCounts(turn: TurnState): ReturnType<typeof countOutcomes> {
  return countOutcomes(turn.records);
}
