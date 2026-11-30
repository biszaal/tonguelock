export const ROUND_LENGTHS = [30, 45, 60, 90, 120] as const;
export const SKIP_OPTIONS = [0, 1, 3, 'unlimited'] as const;
export const SCORE_TARGETS = [10, 20, 30] as const;
export const ROUND_TARGETS = [3, 5, 7] as const;
export const DIFFICULTIES = ['easy', 'medium', 'hard'] as const;
export const MODES = ['describe', 'forbidden', 'forehead'] as const;

export type RoundLength = (typeof ROUND_LENGTHS)[number];
export type SkipSetting = (typeof SKIP_OPTIONS)[number];
export type ScoreTarget = (typeof SCORE_TARGETS)[number];
export type RoundTarget = (typeof ROUND_TARGETS)[number];
export type Difficulty = (typeof DIFFICULTIES)[number];
export type Mode = (typeof MODES)[number];

export type WinCondition =
  | { kind: 'score'; target: ScoreTarget }
  | { kind: 'rounds'; rounds: RoundTarget };

export type Outcome = 'got' | 'skipped' | 'buzzed';

export type GameConfig = {
  mode: Mode;
  roundLength: RoundLength;
  skips: SkipSetting;
  win: WinCondition;
  deckIds: string[];
  difficulties: Difficulty[];
  /** Forehead only. Players score for themselves and are not called teams. */
  noTeams: boolean;
};

export const DEFAULT_ROUND_LENGTH: RoundLength = 60;
export const DEFAULT_SKIPS: SkipSetting = 3;
export const DEFAULT_WIN: WinCondition = { kind: 'score', target: 10 };

export function skipLimitOf(skips: SkipSetting): number | null {
  return skips === 'unlimited' ? null : skips;
}

export function modeLabel(mode: Mode): string {
  switch (mode) {
    case 'describe':
      return 'Describe';
    case 'forbidden':
      return 'Forbidden';
    case 'forehead':
      return 'Forehead';
  }
}
