import { StyleSheet, Text, View } from 'react-native';

import type { ResultsCardModel } from '@/share/model';
import { colors } from '@/ui/theme';

export const RESULTS_CARD_WIDTH = 1080;
export const RESULTS_CARD_HEIGHT = 1920;

export function ResultsCard({ model }: { model: ResultsCardModel }) {
  return (
    <View accessibilityLabel="Results card" style={styles.card}>
      <Text style={styles.kicker}>{model.appName}</Text>
      <Text style={styles.title}>{model.title}</Text>
      <Text style={styles.meta}>
        {model.modeLabel} · {model.decksLabel}
      </Text>
      <View style={styles.list}>
        {model.rows.map((row) => (
          <View key={`${row.place}-${row.name}`} style={styles.row}>
            <Text style={styles.place}>{row.place}</Text>
            <Text style={styles.name}>{row.name}</Text>
            <Text style={styles.score}>{row.score}</Text>
          </View>
        ))}
      </View>
      <Text style={styles.got}>
        {`${model.cardsGot} ${model.cardsGot === 1 ? 'card' : 'cards'} got${model.tie ? ' between the leaders' : ''}`}
      </Text>
      <Text style={styles.mvp}>{`Most cards: ${model.mvp} (${model.mvpCount})`}</Text>
      <Text style={styles.total}>{`${model.totalCardsGot} got in the game`}</Text>
      <View style={styles.footer}>
        <Text style={styles.brand}>{model.appName}</Text>
        <Text style={styles.link}>{model.storeLink}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: RESULTS_CARD_WIDTH,
    height: RESULTS_CARD_HEIGHT,
    backgroundColor: colors.ground,
    paddingHorizontal: 80,
    paddingTop: 140,
    paddingBottom: 100,
  },
  kicker: {
    color: colors.accent,
    fontSize: 36,
    fontWeight: '800',
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  title: {
    color: colors.card,
    fontSize: 84,
    fontWeight: '800',
    lineHeight: 92,
    marginTop: 24,
  },
  meta: { color: colors.muted, fontSize: 32, marginTop: 20 },
  list: { marginTop: 64, gap: 18 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.groundRaised,
    borderRadius: 24,
    paddingHorizontal: 28,
    paddingVertical: 22,
    gap: 20,
  },
  place: { color: colors.accent, fontSize: 36, fontWeight: '800', width: 48 },
  name: { color: colors.card, fontSize: 36, fontWeight: '700', flex: 1 },
  score: { color: colors.card, fontSize: 48, fontWeight: '800', fontVariant: ['tabular-nums'] },
  got: { color: colors.card, fontSize: 40, fontWeight: '700', marginTop: 56 },
  mvp: { color: colors.muted, fontSize: 30, marginTop: 12 },
  total: { color: colors.muted, fontSize: 28, marginTop: 8 },
  footer: { marginTop: 'auto' },
  brand: { color: colors.card, fontSize: 42, fontWeight: '800' },
  link: { color: colors.muted, fontSize: 28, marginTop: 8 },
});
