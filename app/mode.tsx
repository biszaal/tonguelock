import { router } from 'expo-router';
import { View } from 'react-native';

import { useGame } from '@/session/GameSession';
import { Body, Button, Muted, Screen, Title } from '@/ui/components';

const MODES = [
  {
    id: 'describe' as const,
    label: 'Describe',
    detail: 'Talk around the word. Your team guesses. Do not say the word itself.',
  },
  {
    id: 'forbidden' as const,
    label: 'Forbidden',
    detail: 'Five words are banned. The other team listens, and a slip costs a point.',
  },
  {
    id: 'forehead' as const,
    label: 'Forehead',
    detail: 'Hold the phone up. The room gives the clues. Tilt, or tap the big buttons.',
  },
];

export default function ModeScreen() {
  const { updateSetup, setup } = useGame();

  return (
    <Screen>
      <Title>How do you want to play?</Title>
      <Muted>You can change the timer and the teams on the next screen.</Muted>
      <View style={{ gap: 16 }}>
        {MODES.map((mode) => (
          <View key={mode.id} style={{ gap: 8 }}>
            <Button
              label={mode.label}
              tone={setup.mode === mode.id ? 'accent' : 'quiet'}
              onPress={() => {
                updateSetup({ mode: mode.id, noTeams: mode.id === 'forehead' ? setup.noTeams : false });
                router.push('/setup');
              }}
            />
            <Body>{mode.detail}</Body>
          </View>
        ))}
      </View>
    </Screen>
  );
}
