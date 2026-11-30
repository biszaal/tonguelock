/**
 * Fails when package.json pulls in ads, purchases, a network analytics SDK,
 * a backend, or camera / microphone packages.
 * "expo-av" is matched as its own package so "expo-audio" is allowed.
 */
const BANNED = [
  'google-mobile-ads',
  'react-native-google-mobile-ads',
  'react-native-iap',
  'expo-in-app-purchases',
  'expo-ads-admob',
  'react-native-purchases',
  'revenuecat',
  'posthog-react-native',
  'posthog-node',
  'firebase',
  'supabase',
  'expo-camera',
  'expo-av',
] as const;

export function findBannedDependencies(packageJsonText: string): string[] {
  const parsed = JSON.parse(packageJsonText) as {
    dependencies?: Record<string, string>;
    devDependencies?: Record<string, string>;
  };
  const names = [
    ...Object.keys(parsed.dependencies ?? {}),
    ...Object.keys(parsed.devDependencies ?? {}),
  ];

  return names.filter((name) => {
    const lower = name.toLowerCase();
    return BANNED.some((banned) => {
      if (banned === 'expo-av') return lower === 'expo-av' || lower.startsWith('expo-av/');
      return lower === banned || lower.startsWith(`${banned}/`) || lower.includes(banned);
    });
  });
}
