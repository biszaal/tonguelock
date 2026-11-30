import { router } from 'expo-router';
import { Text, View } from 'react-native';

import { currentSide } from '@/game/game';
import { turnCounts, turnPoints } from '@/game/turn';
import type { Outcome } from '@/game/types';
import { useGame } from '@/session/GameSession';
import { Button, Screen } from '@/ui/components';
import { colors, space } from '@/ui/theme';

const NEXT: Record<Outcome, Outcome> = {
  got: 'skipped',
  skipped: 'buzzed',
  buzzed: 'got',
};

export default function SummaryScreen() {
  const { game, correct, confirm, cardById } = useGame();
  if (!game || (game.phase !== 'summary' && game.phase !== 'results')) return null;

  const counts = turnCounts(game.turn);
  const points = turnPoints(game.turn);
  const side = currentSide(game);
  const forbidden = game.config.mode === 'forbidden';
  const projected = side.score + points;
  const lastSide = game.sideIndex === game.sides.length - 1;
  const finishes =
    game.config.win.kind === 'score'
      ? projected >= game.config.win.target
      : lastSide && game.roundsCompleted + 1 >= game.config.win.rounds;

  return (
    <Screen
      footer={
        <Button
          label={finishes ? 'See results' : 'Next · pass the phone'}
          onPress={() => {
            const where = confirm();
            router.replace(where === 'results' ? '/play/results' : '/play/pass');
          }}
        />
      }
    >
      <Text style={styles.title} maxFontSizeMultiplier={1.4}>
        {side.name}
      </Text>
      <Text style={styles.points} maxFontSizeMultiplier={1.3}>
        {points > 0 ? `+${points}` : String(points)} this turn
      </Text>
      <Text style={styles.meta} maxFontSizeMultiplier={1.5}>
        {counts.got} got · {counts.skipped} skipped
        {forbidden ? ` · ${counts.buzzed} buzzed` : ''}
      </Text>
      <Text style={styles.help} maxFontSizeMultiplier={1.6}>
        Tap a word if the call was wrong. Then pass the phone.
      </Text>
      {game.turn.records.map((record, index) => {
        const card = cardById(record.cardId);
        return (
          <View key={`${record.cardId}-${index}`} style={styles.row}>
            <Text style={styles.word} maxFontSizeMultiplier={1.4}>
              {card?.target ?? 'Word'}
            </Text>
            <Button
              label={labelFor(record.outcome)}
              tone={record.outcome === 'got' ? 'good' : record.outcome === 'buzzed' ? 'bad' : 'quiet'}
              onPress={() => {
                const outcome = forbidden ? NEXT[record.outcome] : record.outcome === 'got' ? 'skipped' : 'got';
                correct(index, outcome);
              }}
            />
          </View>
        );
      })}
      {game.turn.records.length === 0 ? (
        <Text style={styles.help}>No words were scored. The last card goes back in the pile.</Text>
      ) : null}
    </Screen>
  );
}

function labelFor(outcome: Outcome): string {
  if (outcome === 'got') return 'Got it';
  if (outcome === 'buzzed') return 'Buzzed';
  return 'Skipped';
}

const styles = {
  title: { color: colors.card, fontSize: 36, fontWeight: '800' as const },
  points: { color: colors.card, fontSize: 28, fontWeight: '700' as const },
  meta: { color: colors.muted, fontSize: 16 },
  help: { color: colors.muted, fontSize: 16, lineHeight: 22 },
  row: { gap: space.sm, marginBottom: space.sm },
  word: { color: colors.card, fontSize: 22, fontWeight: '700' as const },
};
