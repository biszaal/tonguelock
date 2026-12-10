import Constants from 'expo-constants';
import * as Linking from 'expo-linking';
import { router } from 'expo-router';

import { useGame } from '@/session/GameSession';
import { Body, Button, Chip, Muted, Screen, Title } from '@/ui/components';
import { PRIVACY_POLICY_URL } from '@/share/constants';

export default function SettingsScreen() {
  const { settings, setSound, setHaptics, setFilming } = useGame();
  const version = Constants.expoConfig?.version ?? '1.0.0';

  return (
    <Screen footer={<Button label="Back" tone="quiet" onPress={() => router.back()} />}>
      <Title>Settings</Title>
      <Muted>Sound</Muted>
      <Body>A short tick in the last five seconds.</Body>
      <Chip label={settings.sound ? 'Sound on' : 'Sound off'} selected={settings.sound} onPress={() => setSound(!settings.sound)} />
      <Muted>Haptics</Muted>
      <Body>A buzz for the tick, for a correct word, and for a slip.</Body>
      <Chip
        label={settings.haptics ? 'Haptics on' : 'Haptics off'}
        selected={settings.haptics}
        onPress={() => setHaptics(!settings.haptics)}
      />
      <Muted>Filming</Muted>
      <Body>Hides the extra labels, enlarges the word and the score, and frames the screen at 9:16. The app does not record video.</Body>
      <Chip
        label={settings.filming ? 'Filming on' : 'Filming off'}
        selected={settings.filming}
        onPress={() => setFilming(!settings.filming)}
      />
      <Muted>Privacy</Muted>
      <Body>There is no account. Team names stay on this phone. The game works with no network.</Body>
      <Button label="Privacy policy" tone="quiet" onPress={() => Linking.openURL(PRIVACY_POLICY_URL)} />
      <Muted>Version {version}</Muted>
    </Screen>
  );
}
