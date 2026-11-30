import { Stack } from 'expo-router';
import * as ScreenOrientation from 'expo-screen-orientation';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { track } from '@/analytics';
import { GameSessionProvider } from '@/session/GameSession';
import { colors } from '@/ui/theme';

export default function RootLayout() {
  useEffect(() => {
    track('app_opened');
    ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP).catch(() => {
      // Web and some simulators cannot lock orientation.
    });
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: colors.ground }}>
      <StatusBar style="light" />
      <GameSessionProvider>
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
