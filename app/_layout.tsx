import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { track } from '@/analytics';
import { GameSessionProvider, useGame } from '@/session/GameSession';
import { colors } from '@/ui/theme';
import { usePlayOrientation } from '@/ui/usePlayOrientation';

function OrientationGate() {
  const { game } = useGame();
  const foreheadHold =
    game?.config.mode === 'forehead' && (game.phase === 'pass' || game.phase === 'turn');
  usePlayOrientation(foreheadHold);
  return null;
}

export default function RootLayout() {
  useEffect(() => {
    track('app_opened');
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: colors.ground }}>
      <StatusBar style="light" />
      <GameSessionProvider>
        <OrientationGate />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: colors.ground },
            animation: 'fade',
          }}
        >
          <Stack.Screen name="play" options={{ gestureEnabled: false }} />
        </Stack>
      </GameSessionProvider>
    </GestureHandlerRootView>
  );
}
