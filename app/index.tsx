import { router } from 'expo-router';

import { CHALLENGE_HOOK } from '@/ui/copy';
import { Body, Button, Column, Columns, Muted, Screen, Title } from '@/ui/components';
import { useLayout } from '@/ui/useLayout';

export default function HomeScreen() {
  const { twoColumns } = useLayout();
  const actions = (
    <>
      <Button label="Play" onPress={() => router.push('/mode')} />
      <Button label="Decks" tone="quiet" onPress={() => router.push('/decks')} />
      <Button label="How to play" tone="quiet" onPress={() => router.push('/how-to')} />
      <Button label="Settings" tone="quiet" onPress={() => router.push('/settings')} />
    </>
  );

  return (
    <Screen footer={twoColumns ? undefined : actions}>
      <Columns>
        <Column>
          <Title>Tonguelock</Title>
          <Body>{CHALLENGE_HOOK}</Body>
          <Muted>Every deck is included. Nothing to unlock. Rounds start at 30 seconds.</Muted>
        </Column>
        {twoColumns ? <Column>{actions}</Column> : null}
      </Columns>
    </Screen>
  );
}
