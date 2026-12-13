import { Accelerometer } from 'expo-sensors';
import { useKeepAwake } from 'expo-keep-awake';
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { AppState, PixelRatio, StyleSheet, Text, View } from 'react-native';

import { currentSide } from '@/game/game';
import { classifyTilt, initialTiltMemory } from '@/game/tilt';
import { formatTimer, isInWarning, remainingMs, warningSecond } from '@/game/timer';
import { canSkip, skipsLeft } from '@/game/turn';
import { useGame } from '@/session/GameSession';
import { Button, RecordedStage, Screen } from '@/ui/components';
import { haptic } from '@/ui/feedback';
import { fitWordSize, scaledFont } from '@/ui/layout';
import { colors, space } from '@/ui/theme';
import { useLayout } from '@/ui/useLayout';

export default function TurnScreen() {
  useKeepAwake('tonguelock-turn', { suppressDeactivateWarnings: true });
  const { game, got, skip, buzz, pause, resume, expire, playTick, cardById, settings } = useGame();
  const { size } = useLayout();
  const [now, setNow] = useState(() => performance.now());
  // Measured each layout so the card word fits the card's height (see fitWordSize).
  const [cardHeight, setCardHeight] = useState(0);
  const [extrasHeight, setExtrasHeight] = useState(0);
  const warned = useRef<number | null>(null);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (next) => {
      if (next !== 'active') pause();
    });
    return () => sub.remove();
  }, [pause]);

  const running = game?.phase === 'turn' && game.turn.phase === 'running';
  const timer = game?.phase === 'turn' ? game.turn.timer : null;
  const startedAt = timer?.segmentStartedAt ?? null;

  useEffect(() => {
    warned.current = null;
  }, [startedAt]);

  useEffect(() => {
    if (!running || !timer) return;
    const id = setInterval(() => {
      const clock = performance.now();
      setNow(clock);
      const left = remainingMs(timer, clock);
      const second = warningSecond(left);
      if (second !== null && second !== warned.current) {
        warned.current = second;
        void haptic('warning', settings.haptics);
        playTick();
      }
      if (left <= 0) expire(clock);
    }, 100);
    return () => clearInterval(id);
  }, [running, timer, expire, playTick, settings.haptics]);

  useEffect(() => {
    if (!running || game?.config.mode !== 'forehead') return;
    let memory = initialTiltMemory();
    Accelerometer.setUpdateInterval(50);
    const sub = Accelerometer.addListener((sample) => {
      const clock = typeof sample.timestamp === 'number' ? sample.timestamp * 1000 : performance.now();
      const result = classifyTilt(sample, memory, clock);
      memory = result.memory;
      if (result.verdict === 'correct') got();
      if (result.verdict === 'pass') skip();
    });
    return () => sub.remove();
  }, [running, game?.config.mode, got, skip]);

  useEffect(() => {
    if (game?.phase === 'summary') router.replace('/play/summary');
  }, [game?.phase]);

  if (!game || game.phase !== 'turn') return null;

  if (game.turn.phase === 'paused') {
    return (
      <Screen scroll={false} footer={<Button label="Resume" onPress={resume} />}>
        <Text style={[styles.pausedTitle, { fontSize: scaledFont(48, size) }]} maxFontSizeMultiplier={1.4}>
          Paused
        </Text>
        <Text style={styles.pausedBody} maxFontSizeMultiplier={1.8}>
          The card is hidden and the clock is stopped.
        </Text>
      </Screen>
    );
  }

  const left = remainingMs(game.turn.timer, now);
  const card = game.turn.currentCardId ? cardById(game.turn.currentCardId) : undefined;
  const side = currentSide(game);
  const warning = isInWarning(game.turn.timer, now);
  const forehead = game.config.mode === 'forehead';
  const skips = skipsLeft(game.turn);
  const skipText = settings.filming
    ? 'Skip'
    : skips === null
      ? 'Skip'
      : skips === 0
        ? 'No skips left'
        : `Skip · ${skips} left`;
  // One line per word at most, so a long single word shrinks instead of breaking mid-word.
  const wordCount = (card?.target ?? '').trim().split(/\s+/).length;
  const wordLines = Math.min(forehead ? 2 : 3, wordCount);
  const hasExtras = !forehead && ((game.config.mode === 'forbidden' && !!card) || !settings.filming);
  const fontScale = Math.min(PixelRatio.getFontScale(), 1.2);
  const wordSize = fitWordSize(
    scaledFont(forehead ? 120 : 72, size, settings.filming),
    cardHeight,
    hasExtras ? extrasHeight : 0,
    wordLines,
    fontScale,
  );
  const timerSize = scaledFont(forehead ? 40 : 64, size, settings.filming);

  return (
    <RecordedStage filming={settings.filming}>
      <View style={styles.turn}>
        <Text
          style={[styles.timer, { fontSize: timerSize }, warning && styles.timerWarning]}
          maxFontSizeMultiplier={1.15}
          accessibilityLabel={`${formatTimer(left)} remaining`}
        >
          {formatTimer(left)}
        </Text>
        <Text style={[styles.score, { fontSize: scaledFont(28, size, settings.filming) }]} maxFontSizeMultiplier={1.4}>
          {side.name} · {side.score}
        </Text>
        {!settings.filming && game.turn.reshuffleNotice ? (
          <Text style={styles.notice} maxFontSizeMultiplier={1.4}>
            Shuffled again. These words can come back.
          </Text>
        ) : null}

        {forehead ? (
          <View style={styles.forehead}>
            <View
              style={styles.wordWrap}
              accessibilityLabel={card ? `Word: ${card.target}` : 'Card hidden'}
              onLayout={(event) => setCardHeight(event.nativeEvent.layout.height)}
            >
              <Text
                style={[styles.word, { fontSize: wordSize }]}
                maxFontSizeMultiplier={1.2}
                adjustsFontSizeToFit
                minimumFontScale={0.35}
                numberOfLines={wordLines}
              >
                {card?.target ?? ''}
              </Text>
            </View>
            <View style={styles.actions}>
              <View style={styles.action}>
                <Button label="Pass" tone="quiet" disabled={!canSkip(game.turn)} onPress={skip} />
              </View>
              <View style={styles.action}>
                <Button label="Got it" tone="good" onPress={() => { void haptic('light', settings.haptics); got(); }} />
              </View>
            </View>
          </View>
        ) : (
          <View style={styles.play}>
            <View
              style={styles.card}
              accessibilityLabel={card ? `Word: ${card.target}` : 'Card hidden'}
              onLayout={(event) => setCardHeight(event.nativeEvent.layout.height)}
            >
              <Text
                style={[styles.word, { fontSize: wordSize }]}
                maxFontSizeMultiplier={1.2}
                adjustsFontSizeToFit
                minimumFontScale={0.4}
                numberOfLines={wordLines}
              >
                {card?.target ?? ''}
              </Text>
              {game.config.mode === 'forbidden' && card ? (
                <View style={styles.extras} onLayout={(event) => setExtrasHeight(event.nativeEvent.layout.height)}>
                  {settings.filming ? null : (
                    <Text style={styles.watching} maxFontSizeMultiplier={1.4}>
                      The other team is watching
                    </Text>
                  )}
                  <View style={styles.pills}>
                    {card.forbidden.map((word) => (
                      <Text key={word} style={[styles.pill, { fontSize: scaledFont(18, size) }]} maxFontSizeMultiplier={1.3}>
                        {word}
                      </Text>
                    ))}
                  </View>
                </View>
              ) : settings.filming ? null : (
                <View style={styles.extras} onLayout={(event) => setExtrasHeight(event.nativeEvent.layout.height)}>
                  <Text style={styles.hint} maxFontSizeMultiplier={1.5}>
                    Do not say this word.
                  </Text>
                </View>
              )}
            </View>
            <Button label="Got it" tone="good" onPress={() => { void haptic('light', settings.haptics); got(); }} />
            <Button label={skipText} tone="quiet" disabled={!canSkip(game.turn)} onPress={skip} />
            {game.config.mode === 'forbidden' ? (
              <Button
                label="Buzz · other team"
                tone="bad"
                hint="Marks a banned word. Scores minus one."
                onPress={() => {
                  void haptic('medium', settings.haptics);
                  buzz();
                }}
              />
            ) : null}
          </View>
        )}
      </View>
    </RecordedStage>
  );
}

const styles = StyleSheet.create({
  turn: { flex: 1, backgroundColor: colors.ground, gap: space.sm },
  actions: { flexDirection: 'row', gap: space.sm },
  action: { flex: 1 },
  timer: {
    color: colors.card,
    fontWeight: '800',
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
  timerWarning: { color: colors.warning },
  score: { color: colors.card, textAlign: 'center', fontWeight: '800' },
  notice: {
    color: colors.noticeInk,
    backgroundColor: colors.notice,
    borderRadius: 12,
    padding: 10,
    textAlign: 'center',
    overflow: 'hidden',
  },
  play: { flex: 1, gap: space.sm },
  forehead: { flex: 1, gap: space.md },
  card: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: 28,
    padding: space.lg,
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.md,
  },
  wordWrap: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    padding: space.lg,
  },
  word: { color: colors.cardInk, fontWeight: '800', textAlign: 'center' },
  hint: { color: colors.mutedInk, fontSize: 18, textAlign: 'center' },
  watching: { color: colors.forbidden, fontSize: 18, fontWeight: '800', textAlign: 'center' },
  extras: { gap: space.md, alignItems: 'center' },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' },
  pill: {
    color: colors.forbidden,
    backgroundColor: '#F4E4E6',
    overflow: 'hidden',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
    fontSize: 18,
    fontWeight: '700',
  },
  pausedTitle: { color: colors.card, fontSize: 48, fontWeight: '800' },
  pausedBody: { color: colors.muted, fontSize: 20, lineHeight: 28 },
});
