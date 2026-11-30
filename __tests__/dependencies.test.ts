import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { findBannedCopy } from '../scripts/check-copy';
import { findBannedDependencies } from '../scripts/check-dependencies';

const root = join(__dirname, '..');

describe('package policy', () => {
  it('does not depend on ads, purchases, analytics, a backend, camera or microphone packages', () => {
    const text = readFileSync(join(root, 'package.json'), 'utf8');
    expect(findBannedDependencies(text)).toEqual([]);
    expect(text).not.toContain('posthog-react-native');
    expect(text).not.toContain('"expo-camera"');
    expect(text).not.toContain('"expo-av"');
  });

  it('keeps the bundle id and blocks camera, microphone and storage permissions', () => {
    const app = JSON.parse(readFileSync(join(root, 'app.json'), 'utf8')) as {
      expo: {
        name: string;
        ios: { bundleIdentifier: string; infoPlist?: Record<string, string> };
        android: { package: string; blockedPermissions: string[] };
      };
    };
    expect(app.expo.name).toBe('Tonguelock');
    expect(app.expo.ios.bundleIdentifier).toBe('com.biszaal.tonguelock');
    expect(app.expo.android.package).toBe('com.biszaal.tonguelock');
    const blocked = app.expo.android.blockedPermissions;
    expect(blocked).toEqual(expect.arrayContaining([
      'android.permission.CAMERA',
      'android.permission.RECORD_AUDIO',
      'android.permission.READ_EXTERNAL_STORAGE',
      'android.permission.WRITE_EXTERNAL_STORAGE',
    ]));
    const plist = JSON.stringify(app.expo.ios.infoPlist ?? {});
    expect(plist.toLowerCase()).not.toContain('camera');
    expect(plist.toLowerCase()).not.toContain('microphone');
  });

  it('keeps trademarked party-game names out of the product copy', () => {
    expect(findBannedCopy(root)).toEqual([]);
  });
});
