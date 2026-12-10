import { Redirect, Stack } from 'expo-router';

import { useGame } from '@/session/GameSession';
import { colors } from '@/ui/theme';

export default function PlayLayout() {
  const { game, booted } = useGame();
  if (!booted) return null;
  if (!game) return <Redirect href="/" />;

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        gestureEnabled: false,
        animation: 'fade',
        contentStyle: { backgroundColor: colors.ground },
      }}
    />
  );
}
