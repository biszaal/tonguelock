import { router } from 'expo-router';
import { useRef, useState, type ElementRef } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { track } from '@/analytics';
import { ranking, resultsTitle } from '@/game/game';
import { useGame } from '@/session/GameSession';
import { buildResultsModel } from '@/share/model';
import { ResultsCard } from '@/share/ResultsCard';
import { shareResultsCard } from '@/share/shareResults';
import { Button, Muted, Screen, Title } from '@/ui/components';
import { colors } from '@/ui/theme';

export default function ResultsScreen() {
  const { game, rematch, most } = useResults();
  const shot = useRef<ElementRef<typeof View> | null>(null);
  const [note, setNote] = useState<string | null>(null);
  if (!game) return null;
  const model = buildResultsModel(game);
  const ranked = ranking(game);

  return (
    <View style={styles.screen}>
    <Screen
      footer={
        <>
          {note ? <Muted>{note}</Muted> : null}
          <Button
            label="Share"
            onPress={() => {
              track('share_opened', { card: 'results' });
              void shareResultsCard(shot).then((outcome) => {
                if (outcome === 'unavailable') setNote('Sharing is not available on this device.');
                else if (outcome === 'failed') setNote('The share sheet did not open. You can try again.');
                else setNote(null);
              });
            }}
          />
          <Button
            label="Rematch"
            tone="quiet"
            onPress={() => {
              rematch();
              router.replace('/play/pass');
            }}
          />
          <Button label="Home" tone="quiet" onPress={() => router.dismissAll()} />
        </>
      }
    >
      <Title>{resultsTitle(ranked)}</Title>
      <Muted>
        {model.modeLabel} · {model.decksLabel}
      </Muted>
      {ranked.map((entry) => (
        <View key={entry.side.id} style={styles.row}>
          <Text style={styles.place}>{entry.place}</Text>
          <View style={{ flex: 1 }}>
            <Text style={styles.name}>{entry.side.name}</Text>
            <Text style={styles.meta}>{entry.side.cardsGot} cards got</Text>
          </View>
          <Text style={styles.score}>{entry.side.score}</Text>
        </View>
      ))}
      <Muted>
        Most cards: {most} ({model.mvpCount})
      </Muted>
    </Screen>
      <View style={styles.offscreen} pointerEvents="none">
        <View ref={shot} collapsable={false}>
          <ResultsCard model={model} />
        </View>
      </View>
    </View>
  );
}

function useResults() {
  const session = useGame();
  const game = session.game;
  const best = game ? Math.max(...game.sides.map((side) => side.cardsGot)) : 0;
  const leaders = game ? game.sides.filter((side) => side.cardsGot === best) : [];
  return {
    game,
    rematch: session.rematch,
    most: leaders.map((side) => side.name).join(', '),
  };
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.ground },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.groundRaised,
    borderRadius: 18,
    padding: 16,
  },
  place: { color: colors.accent, fontSize: 22, fontWeight: '800', width: 28 },
  name: { color: colors.card, fontSize: 22, fontWeight: '700' },
  meta: { color: colors.muted, fontSize: 14 },
  score: { color: colors.card, fontSize: 32, fontWeight: '800', fontVariant: ['tabular-nums'] },
  offscreen: { position: 'absolute', left: -4000, top: 0 },
});
