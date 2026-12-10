import { router } from 'expo-router';
import { View } from 'react-native';

import { DIFFICULTIES } from '@/game/types';
import type { Difficulty } from '@/game/types';
import { useGame } from '@/session/GameSession';
import { Body, Button, Chip, Column, Columns, Muted, Screen, Title } from '@/ui/components';

export default function DecksScreen() {
  const { catalog, setup, updateSetup, matchingCount } = useGame();
  const allIds = catalog.decks.map((deck) => deck.id);

  function toggleDeck(id: string) {
    const has = setup.deckIds.includes(id);
    updateSetup({ deckIds: has ? setup.deckIds.filter((deckId) => deckId !== id) : [...setup.deckIds, id] });
  }

  function toggleDifficulty(level: Difficulty) {
    const has = setup.difficulties.includes(level);
    updateSetup({
      difficulties: has
        ? setup.difficulties.filter((item) => item !== level)
        : [...setup.difficulties, level],
    });
  }

  return (
    <Screen footer={<Button label="Done" onPress={() => router.back()} />}>
      <Title>Decks</Title>
      <Body>{matchingCount} cards in this mix.</Body>
      <Columns>
      <Column>
      <Muted>Difficulty</Muted>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {DIFFICULTIES.map((level) => (
          <Chip
            key={level}
            label={level[0]!.toUpperCase() + level.slice(1)}
            selected={setup.difficulties.includes(level)}
            onPress={() => toggleDifficulty(level)}
          />
        ))}
      </View>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Chip label="All decks" selected={setup.deckIds.length === allIds.length} onPress={() => updateSetup({ deckIds: allIds })} />
        <Chip label="Clear" selected={false} onPress={() => updateSetup({ deckIds: [] })} />
      </View>
      </Column>
      <Column>
      {catalog.decks.map((deck) => {
        const count = deck.cards.filter((card) => setup.difficulties.includes(card.difficulty)).length;
        return (
          <Chip
            key={deck.id}
            label={`${deck.name} · ${count}`}
            selected={setup.deckIds.includes(deck.id)}
            onPress={() => toggleDeck(deck.id)}
          />
        );
      })}
      </Column>
      </Columns>
    </Screen>
  );
}
