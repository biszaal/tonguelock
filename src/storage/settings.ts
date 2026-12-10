import AsyncStorage from '@react-native-async-storage/async-storage';

import type { Difficulty, Mode, RoundLength, RoundTarget, ScoreTarget, SkipSetting } from '@/game/types';
import {
  DIFFICULTIES,
  MODES,
  ROUND_LENGTHS,
  ROUND_TARGETS,
  SCORE_TARGETS,
  SKIP_OPTIONS,
} from '@/game/types';

const SETTINGS_KEY = 'tonguelock.settings.v1';
const SETUP_KEY = 'tonguelock.setup.v1';

export type Settings = {
  sound: boolean;
  haptics: boolean;
  /** Hides extra labels, enlarges the word and the score, and frames the play screens at 9:16. */
  filming: boolean;
};

export const DEFAULT_SETTINGS: Settings = {
  sound: true,
  haptics: true,
  filming: false,
};

export type SetupDraft = {
  mode: Mode;
  roundLength: RoundLength;
  skips: SkipSetting;
  winKind: 'score' | 'rounds';
  scoreTarget: ScoreTarget;
  roundTarget: RoundTarget;
  deckIds: string[];
  difficulties: Difficulty[];
  noTeams: boolean;
  teamCount: 2 | 3 | 4;
  teamNames: [string, string, string, string];
  playerCount: number;
  playerNames: string[];
};

export function defaultSetup(deckIds: string[]): SetupDraft {
  return {
    mode: 'describe',
    roundLength: 30,
    skips: 3,
    winKind: 'score',
    scoreTarget: 10,
    roundTarget: 3,
    deckIds,
    difficulties: [...DIFFICULTIES],
    noTeams: false,
    teamCount: 2,
    teamNames: ['Team 1', 'Team 2', 'Team 3', 'Team 4'],
    playerCount: 2,
    playerNames: ['Player 1', 'Player 2', 'Player 3', 'Player 4', 'Player 5', 'Player 6'],
  };
}

function isOneOf<T extends string | number>(value: unknown, options: readonly T[]): value is T {
  return options.some((option) => option === value);
}

export function normaliseSetup(value: unknown, knownDeckIds: readonly string[]): SetupDraft {
  const base = defaultSetup([...knownDeckIds]);
  if (!value || typeof value !== 'object') return base;
  const raw = value as Partial<SetupDraft>;

  const deckIds = Array.isArray(raw.deckIds)
    ? raw.deckIds.filter((id): id is string => typeof id === 'string' && knownDeckIds.includes(id))
    : base.deckIds;
  const difficulties = Array.isArray(raw.difficulties)
    ? raw.difficulties.filter((level): level is Difficulty => isOneOf(level, DIFFICULTIES))
    : base.difficulties;

  const teamNames = base.teamNames.map((fallback, index) => {
    const name = raw.teamNames?.[index];
    return typeof name === 'string' ? name : fallback;
  }) as SetupDraft['teamNames'];

  const playerNames = base.playerNames.map((fallback, index) => {
    const name = raw.playerNames?.[index];
    return typeof name === 'string' ? name : fallback;
  });

  const playerCount =
    typeof raw.playerCount === 'number'
      ? Math.min(6, Math.max(1, Math.round(raw.playerCount)))
      : base.playerCount;

  return {
    mode: isOneOf(raw.mode, MODES) ? raw.mode : base.mode,
    roundLength: isOneOf(raw.roundLength, ROUND_LENGTHS) ? raw.roundLength : base.roundLength,
    skips: isOneOf(raw.skips, SKIP_OPTIONS) ? raw.skips : base.skips,
    winKind: raw.winKind === 'rounds' ? 'rounds' : 'score',
    scoreTarget: isOneOf(raw.scoreTarget, SCORE_TARGETS) ? raw.scoreTarget : base.scoreTarget,
    roundTarget: isOneOf(raw.roundTarget, ROUND_TARGETS) ? raw.roundTarget : base.roundTarget,
    deckIds: deckIds.length > 0 ? deckIds : base.deckIds,
    difficulties,
    noTeams: raw.noTeams === true,
    teamCount: raw.teamCount === 3 || raw.teamCount === 4 ? raw.teamCount : 2,
    teamNames,
    playerCount,
    playerNames,
  };
}

export function cleanSideName(name: string, fallback: string): string {
  const trimmed = name.trim().replace(/\s+/g, ' ').slice(0, 18);
  return trimmed.length > 0 ? trimmed : fallback;
}

/** Identical names get a number so the pass screen can tell them apart. */
export function uniqueSideNames(names: string[]): string[] {
  const seen = new Map<string, number>();
  return names.map((name) => {
    const key = name.toLocaleLowerCase();
    const count = seen.get(key) ?? 0;
    seen.set(key, count + 1);
    if (count === 0) return name;
    const suffix = ` ${count + 1}`;
    return `${name.slice(0, Math.max(0, 18 - suffix.length))}${suffix}`;
  });
}

export function sideNamesFor(draft: SetupDraft): string[] {
  if (draft.mode === 'forehead' && draft.noTeams) {
    const count = Math.min(6, Math.max(1, draft.playerCount));
    return uniqueSideNames(
      draft.playerNames.slice(0, count).map((name, index) => cleanSideName(name, `Player ${index + 1}`)),
    );
  }
  return uniqueSideNames(
    draft.teamNames
      .slice(0, draft.teamCount)
      .map((name, index) => cleanSideName(name, `Team ${index + 1}`)),
  );
}

export async function loadSettings(): Promise<Settings> {
  try {
    const raw = await AsyncStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<Settings>;
    return {
      sound: parsed.sound !== false,
      haptics: parsed.haptics !== false,
      filming: parsed.filming === true,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function saveSettings(settings: Settings): Promise<void> {
  await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

export async function loadSetup(knownDeckIds: readonly string[]): Promise<SetupDraft> {
  try {
    const raw = await AsyncStorage.getItem(SETUP_KEY);
    if (!raw) return defaultSetup([...knownDeckIds]);
    return normaliseSetup(JSON.parse(raw) as unknown, knownDeckIds);
  } catch {
    return defaultSetup([...knownDeckIds]);
  }
}

export async function saveSetup(draft: SetupDraft): Promise<void> {
  await AsyncStorage.setItem(SETUP_KEY, JSON.stringify(draft));
}
