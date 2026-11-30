import * as Haptics from 'expo-haptics';

export async function haptic(kind: 'light' | 'medium' | 'warning', enabled: boolean): Promise<void> {
  if (!enabled) return;
  try {
    if (kind === 'warning') {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    } else if (kind === 'medium') {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } else {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  } catch {
    // Simulators have no haptic motor.
  }
}
