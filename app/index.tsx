import { router } from 'expo-router';

import { Body, Button, Muted, Screen, Title } from '@/ui/components';

export default function HomeScreen() {
  return (
    <Screen
      footer={
        <>
          <Button label="Play" onPress={() => router.push('/mode')} />
          <Button label="Decks" tone="quiet" onPress={() => router.push('/decks')} />
          <Button label="How to play" tone="quiet" onPress={() => router.push('/how-to')} />
          <Button label="Settings" tone="quiet" onPress={() => router.push('/settings')} />
        </>
      }
    >
      <Title>Tonguelock</Title>
      <Body>Pass the phone. Describe the word before the clock runs out.</Body>
      <Muted>Every deck is included. Nothing to unlock.</Muted>
    </Screen>
  );
}
