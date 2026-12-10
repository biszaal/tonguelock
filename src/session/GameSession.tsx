import { useAudioPlayer } from 'expo-audio';

import tickSound from '../../assets/sounds/tick.wav';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { track } from '@/analytics';
import { CATALOG, selectCards, type Catalog } from '@/content/load';
import type { Card } from '@/content/types';
import {
  confirmSummary,
  correctRecord,
  createGame,
  expireIfNeeded,
  pauseForBackground,
  playCard,
  resumeFromPause,
  startTurn,
  type GameState,
} from '@/game/game';
import { countOutcomes } from '@/game/score';
import { mulberry32 } from '@/game/random';
import type { Outcome } from '@/game/types';
import {
  loadSettings,
  loadSetup,
  saveSettings,
  saveSetup,
  sideNamesFor,
  type Settings,
  type SetupDraft,
  defaultSetup,
} from '@/storage/settings';

type Session = {
  booted: boolean;
  settings: Settings;
  setSound: (on: boolean) => void;
  setHaptics: (on: boolean) => void;
  setFilming: (on: boolean) => void;
  catalog: Catalog;
  setup: SetupDraft;
  updateSetup: (patch: Partial<SetupDraft>) => void;
  game: GameState | null;
  startGame: () => string | null;
  rematch: () => void;
  beginTurn: () => void;
  got: () => void;
  skip: () => void;
  buzz: () => void;
  pause: () => void;
  resume: () => void;
  expire: (now: number) => void;
  correct: (index: number, outcome: Outcome) => void;
  confirm: () => 'pass' | 'results';
  cardById: (id: string) => Card | undefined;
  playTick: () => void;
  matchingCount: number;
};

const GameContext = createContext<Session | null>(null);

type LastDeal = {
  draft: SetupDraft;
  names: string[];
  pool: string[];
  deckNames: string[];
};

function deal(draft: SetupDraft, names: string[], pool: string[], deckNames: string[], seed: number): GameState {
  return createGame({
    config: {
      mode: draft.mode,
      roundLength: draft.roundLength,
      skips: draft.skips,
      win:
        draft.winKind === 'rounds'
          ? { kind: 'rounds', rounds: draft.roundTarget }
          : { kind: 'score', target: draft.scoreTarget },
      deckIds: draft.deckIds,
      difficulties: draft.difficulties,
      noTeams: draft.mode === 'forehead' && draft.noTeams,
    },
    sideNames: names,
    pool,
    deckNames,
    rng: mulberry32(seed),
  });
}

export function GameSessionProvider({ children }: { children: ReactNode }) {
  const catalog = CATALOG;
  const [booted, setBooted] = useState(false);
  const [settings, setSettings] = useState<Settings>({ sound: true, haptics: true, filming: false });
  const [setup, setSetup] = useState<SetupDraft>(() => defaultSetup(catalog.decks.map((deck) => deck.id)));
  const [game, setGame] = useState<GameState | null>(null);
  const gameRef = useRef<GameState | null>(null);
  const lastDeal = useRef<LastDeal | null>(null);
  const actionLock = useRef(0);
  const player = useAudioPlayer(tickSound);
  const settingsRef = useRef(settings);

  useEffect(() => {
    let cancelled = false;
    const ids = catalog.decks.map((deck) => deck.id);
    Promise.all([loadSettings(), loadSetup(ids)])
      .then(([storedSettings, storedSetup]) => {
        if (cancelled) return;
        settingsRef.current = storedSettings;
        setSettings(storedSettings);
        setSetup(storedSetup);
        setBooted(true);
      })
      .catch(() => {
        if (!cancelled) setBooted(true);
      });
    return () => {
      cancelled = true;
    };
  }, [catalog]);

  const commit = useCallback((next: GameState) => {
    const previous = gameRef.current;
    if (previous && previous.phase === 'turn' && next.phase === 'summary') {
      const counts = countOutcomes(next.turn.records);
      track('turn_finished', {
        mode: next.config.mode,
        got: counts.got,
        skipped: counts.skipped,
        buzzed: counts.buzzed,
      });
    }
    if (previous && previous.phase !== 'results' && next.phase === 'results') {
      const rounds =
        next.config.win.kind === 'rounds' ? next.roundsCompleted : Math.max(1, next.roundsCompleted);
      track('game_finished', { mode: next.config.mode, rounds });
    }
    gameRef.current = next;
    setGame(next);
  }, []);

  const updateSetup = useCallback((patch: Partial<SetupDraft>) => {
    setSetup((current) => {
      const next = { ...current, ...patch };
      void saveSetup(next);
      return next;
    });
  }, []);

  const setSound = useCallback((on: boolean) => {
    settingsRef.current = { ...settingsRef.current, sound: on };
    setSettings(settingsRef.current);
    void saveSettings(settingsRef.current);
    track('settings_changed', { setting: 'sound' });
  }, []);

  const setHaptics = useCallback((on: boolean) => {
    settingsRef.current = { ...settingsRef.current, haptics: on };
    setSettings(settingsRef.current);
    void saveSettings(settingsRef.current);
    track('settings_changed', { setting: 'haptics' });
  }, []);

  const setFilming = useCallback((on: boolean) => {
    settingsRef.current = { ...settingsRef.current, filming: on };
    setSettings(settingsRef.current);
    void saveSettings(settingsRef.current);
    track('filming_mode_toggled', { enabled: on });
  }, []);

  const matchingCount = useMemo(
    () => selectCards(catalog, setup.deckIds, setup.difficulties).length,
    [catalog, setup.deckIds, setup.difficulties],
  );

  const startFrom = useCallback(
    (draft: SetupDraft, names: string[], pool: string[], deckNames: string[]) => {
      const next = deal(draft, names, pool, deckNames, Date.now() >>> 0);
      lastDeal.current = { draft, names, pool, deckNames };
      gameRef.current = next;
      setGame(next);
      track('game_started', {
        mode: draft.mode,
        team_count: names.length,
        round_length: draft.roundLength,
        deck_count: draft.deckIds.length,
      });
    },
    [],
  );

  const startGame = useCallback(() => {
    const names = sideNamesFor(setup);
    const cards = selectCards(catalog, setup.deckIds, setup.difficulties);
    if (setup.deckIds.length === 0 || cards.length === 0) {
      return 'Choose at least one deck that still has cards for this difficulty.';
    }
    const minimum = setup.mode === 'forehead' && setup.noTeams ? 1 : 2;
    if (names.length < minimum) return 'Add another team before you start.';
    const deckNames = catalog.decks
      .filter((deck) => setup.deckIds.includes(deck.id))
      .map((deck) => deck.name);
    void saveSetup(setup);
    startFrom(setup, names, cards.map((card) => card.id), deckNames);
    return null;
  }, [catalog, setup, startFrom]);

  const rematch = useCallback(() => {
    const last = lastDeal.current;
    if (!last) return;
    startFrom(last.draft, last.names, last.pool, last.deckNames);
  }, [startFrom]);

  const withLock = useCallback((action: (current: GameState, now: number) => GameState) => {
    const now = performance.now();
    if (now - actionLock.current < 400) return;
    const current = gameRef.current;
    if (!current) return;
    actionLock.current = now;
    commit(action(current, now));
  }, [commit]);

  const beginTurn = useCallback(() => {
    const current = gameRef.current;
    if (!current) return;
    commit(startTurn(current, performance.now(), mulberry32((Date.now() ^ current.pile.length) >>> 0)));
  }, [commit]);

  const got = useCallback(() => {
    withLock((current, now) => playCard(current, now, 'got', mulberry32(now >>> 0)));
  }, [withLock]);

  const skip = useCallback(() => {
    withLock((current, now) => playCard(current, now, 'skipped', mulberry32((now + 1) >>> 0)));
  }, [withLock]);

  const buzz = useCallback(() => {
    withLock((current, now) => playCard(current, now, 'buzzed', mulberry32((now + 2) >>> 0)));
  }, [withLock]);

  const pause = useCallback(() => {
    const current = gameRef.current;
    if (!current) return;
    commit(pauseForBackground(current, performance.now()));
  }, [commit]);

  const resume = useCallback(() => {
    const current = gameRef.current;
    if (!current) return;
    commit(resumeFromPause(current, performance.now()));
  }, [commit]);

  const expire = useCallback(
    (now: number) => {
      const current = gameRef.current;
      if (!current) return;
      const next = expireIfNeeded(current, now);
      if (next !== current) commit(next);
    },
    [commit],
  );

  const correct = useCallback(
    (index: number, outcome: Outcome) => {
      const current = gameRef.current;
      if (!current) return;
      commit(correctRecord(current, index, outcome));
    },
    [commit],
  );

  const confirm = useCallback(() => {
    const current = gameRef.current;
    if (!current) return 'pass';
    const next = confirmSummary(current);
    commit(next);
    return next.phase === 'results' ? 'results' : 'pass';
  }, [commit]);

  const cardById = useCallback((id: string) => catalog.byId.get(id), [catalog]);

  const playTick = useCallback(() => {
    if (!settingsRef.current.sound) return;
    try {
      void player.seekTo(0);
      player.play();
    } catch {
      // Playback can fail before the file has loaded. The haptic tick still runs.
    }
  }, [player]);

  const value = useMemo<Session>(
    () => ({
      booted,
      settings,
      setSound,
      setHaptics,
      setFilming,
      catalog,
      setup,
      updateSetup,
      game,
      startGame,
      rematch,
      beginTurn,
      got,
      skip,
      buzz,
      pause,
      resume,
      expire,
      correct,
      confirm,
      cardById,
      playTick,
      matchingCount,
    }),
    [
      booted,
      settings,
      setSound,
      setHaptics,
      setFilming,
      catalog,
      setup,
      updateSetup,
      game,
      startGame,
      rematch,
      beginTurn,
      got,
      skip,
      buzz,
      pause,
      resume,
      expire,
      correct,
      confirm,
      cardById,
      playTick,
      matchingCount,
    ],
  );

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGame(): Session {
  const value = useContext(GameContext);
  if (!value) throw new Error('useGame must be used inside GameSessionProvider');
  return value;
}
