import { router } from 'expo-router';

import { passHeadline, roundProgress } from '@/game/game';
import { useGame } from '@/session/GameSession';
import { Body, Button, Muted, Screen, Title } from '@/ui/components';

export default function PassScreen() {
  const { game, beginTurn } = useGame();
  if (!game || game.phase !== 'pass') return null;
  const progress = roundProgress(game);
  const round =
    progress.total === null ? `Round ${progress.current}` : `Round ${progress.current} of ${progress.total}`;

  return (
    <Screen
      scroll={false}
      footer={
        <Button
          label="Ready"
          hint="Shows the card and starts the clock"
          onPress={() => {
            beginTurn();
            router.replace('/play/turn');
          }}
        />
      }
    >
      <Muted>{round}</Muted>
      <Title>{passHeadline(game)}</Title>
      {game.config.mode === 'forehead' ? (
        <Body>When you are ready, hold the phone so the screen faces the room. Tip it down for got it, and up to pass. The large buttons do the same.</Body>
      ) : (
        <Body>The card stays hidden until you press Ready. Do not peek.</Body>
      )}
      {game.config.mode === 'forbidden' ? <Muted>The other team should be ready to listen.</Muted> : null}
    </Screen>
  );
}
