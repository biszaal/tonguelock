import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { findBannedCopy } from '../scripts/check-copy';
import { findBannedDependencies } from '../scripts/check-dependencies';
import { PRIVACY_POLICY_URL } from '../src/share/constants';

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
        orientation: string;
        ios: { bundleIdentifier: string; supportsTablet?: boolean; infoPlist?: Record<string, string> };
        android: { package: string; blockedPermissions: string[] };
      };
    };
    expect(app.expo.name).toBe('Tonguelock');
    expect(app.expo.orientation).toBe('default');
    expect(app.expo.ios.supportsTablet).toBe(true);
    expect(app.expo.ios.bundleIdentifier).toBe('com.biszaal.tonguelock');
    expect(app.expo.android.package).toBe('com.biszaal.tonguelock');
    const blocked = app.expo.android.blockedPermissions;
    expect(blocked).toEqual(expect.arrayContaining([
      'android.permission.CAMERA',
      'android.permission.RECORD_AUDIO',
      'android.permission.READ_EXTERNAL_STORAGE',
      'android.permission.WRITE_EXTERNAL_STORAGE',
      'android.permission.FOREGROUND_SERVICE',
      'android.permission.FOREGROUND_SERVICE_MEDIA_PLAYBACK',
      'android.permission.MODIFY_AUDIO_SETTINGS',
      'android.permission.ACTIVITY_RECOGNITION',
      'android.permission.SYSTEM_ALERT_WINDOW',
      'android.permission.ACCESS_LOCAL_NETWORK',
    ]));
    const audio = (JSON.parse(readFileSync(join(root, 'app.json'), 'utf8')) as {
      expo: { plugins: unknown[] };
    }).expo.plugins.find(
      (plugin) => Array.isArray(plugin) && plugin[0] === 'expo-audio',
    ) as [string, { enableBackgroundPlayback?: boolean }] | undefined;
    expect(audio?.[1].enableBackgroundPlayback).toBe(false);
    const plist = JSON.stringify(app.expo.ios.infoPlist ?? {});
    expect(plist.toLowerCase()).not.toContain('camera');
    expect(plist.toLowerCase()).not.toContain('microphone');
  });

  it('keeps trademarked party-game names out of the product copy', () => {
    expect(findBannedCopy(root)).toEqual([]);
  });

  it('keeps the store subtitle and short description inside the store limits', () => {
    const listing = readFileSync(join(root, 'docs/STORE_LISTING.md'), 'utf8');
    const subtitle = section(listing, 'Subtitle');
    const short = section(listing, 'Short description');
    expect(subtitle.length).toBeLessThanOrEqual(30);
    expect(short.length).toBeLessThanOrEqual(80);
    expect(listing).toContain(`Privacy policy URL: ${PRIVACY_POLICY_URL}`);
    expect(listing).toContain('Support URL: https://biszaal.github.io/tonguelock/support.html');
    expect(listing).toContain('Marketing URL: https://biszaal.github.io/tonguelock/');
  });
});

function section(markdown: string, heading: string): string {
  const match = markdown.match(new RegExp(`## ${heading}\\n+([^\\n]+)`));
  if (!match?.[1]) throw new Error(`Missing section: ${heading}`);
  return match[1].trim();
}
