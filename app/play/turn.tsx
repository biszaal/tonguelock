import { Accelerometer } from 'expo-sensors';
import { useKeepAwake } from 'expo-keep-awake';
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { AppState, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { currentSide } from '@/game/game';
import { classifyTilt, initialTiltMemory } from '@/game/tilt';
import { formatTimer, isInWarning, remainingMs, warningSecond } from '@/game/timer';
import { canSkip, skipsLeft } from '@/game/turn';
import { useGame } from '@/session/GameSession';
import { Button, Screen } from '@/ui/components';
import { haptic } from '@/ui/feedback';
import { colors, space } from '@/ui/theme';

export default function TurnScreen() {
  useKeepAwake('tonguelock-turn', { suppressDeactivateWarnings: true });
  const { game, got, skip, buzz, pause, resume, expire, playTick, cardById, settings } = useGame();
  const [now, setNow] = useState(() => performance.now());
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
        <Text style={styles.pausedTitle} maxFontSizeMultiplier={1.4}>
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
  const skipText = skips === null ? 'Skip' : skips === 0 ? 'No skips left' : `Skip · ${skips} left`;

  return (
    <SafeAreaView style={styles.turn}>
      <Text
        style={[styles.timer, warning && styles.timerWarning]}
        maxFontSizeMultiplier={1.15}
        accessibilityLabel={`${formatTimer(left)} remaining`}
      >
        {formatTimer(left)}
      </Text>
      <Text style={styles.score} maxFontSizeMultiplier={1.4}>
        {side.name} · {side.score}
      </Text>
      {game.turn.reshuffleNotice ? (
        <Text style={styles.notice} maxFontSizeMultiplier={1.4}>
          Shuffled again. These words can come back.
        </Text>
      ) : null}

      {forehead ? (
        <View style={styles.forehead}>
          <Button label="Pass" tone="quiet" disabled={!canSkip(game.turn)} onPress={skip} />
          <View style={styles.wordWrap} accessibilityLabel={card ? `Word: ${card.target}` : 'Card hidden'}>
            <Text style={styles.word} maxFontSizeMultiplier={1.3} adjustsFontSizeToFit numberOfLines={3}>
              {card?.target ?? ''}
            </Text>
          </View>
          <Button label="Got it" tone="good" onPress={() => { void haptic('light', settings.haptics); got(); }} />
        </View>
      ) : (
        <View style={styles.play}>
          <View style={styles.card} accessibilityLabel={card ? `Word: ${card.target}` : 'Card hidden'}>
            <Text style={styles.word} maxFontSizeMultiplier={1.35} adjustsFontSizeToFit numberOfLines={3}>
              {card?.target ?? ''}
            </Text>
            {game.config.mode === 'forbidden' && card ? (
              <>
                <Text style={styles.watching} maxFontSizeMultiplier={1.4}>
                  The other team is watching
                </Text>
                <View style={styles.pills}>
                  {card.forbidden.map((word) => (
                    <Text key={word} style={styles.pill} maxFontSizeMultiplier={1.3}>
                      {word}
                    </Text>
                  ))}
                </View>
              </>
            ) : (
              <Text style={styles.hint} maxFontSizeMultiplier={1.5}>
                Do not say this word.
              </Text>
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
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  turn: { flex: 1, backgroundColor: colors.ground, padding: space.lg, gap: space.sm },
  timer: {
    color: colors.card,
    fontSize: 72,
    fontWeight: '800',
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
  timerWarning: { color: colors.warning },
  score: { color: colors.muted, fontSize: 18, textAlign: 'center', fontWeight: '700' },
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
  word: { color: colors.cardInk, fontSize: 64, fontWeight: '800', textAlign: 'center' },
  hint: { color: colors.mutedInk, fontSize: 18, textAlign: 'center' },
  watching: { color: colors.forbidden, fontSize: 18, fontWeight: '800', textAlign: 'center' },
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
