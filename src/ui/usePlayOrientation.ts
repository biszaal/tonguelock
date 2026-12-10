import * as ScreenOrientation from 'expo-screen-orientation';
import { useEffect, useState } from 'react';
import { Dimensions } from 'react-native';

import { isTabletSize, orientationChoice } from '@/ui/layout';

function shortestScreenSide(): number {
  const { width, height } = Dimensions.get('screen');
  return Math.min(width, height);
}

export function useTabletDevice(): boolean {
  const [tablet, setTablet] = useState(() => isTabletSize(shortestScreenSide()));
  useEffect(() => {
    const update = () => setTablet(isTabletSize(shortestScreenSide()));
    const subscription = Dimensions.addEventListener('change', update);
    return () => subscription.remove();
  }, []);
  return tablet;
}

/** Locks a phone to portrait, a tablet to free rotation, and a Forehead hold to landscape. */
export function usePlayOrientation(foreheadHold: boolean): void {
  const tablet = useTabletDevice();
  useEffect(() => {
    const choice = orientationChoice(tablet, foreheadHold);
    const lock =
      choice === 'landscape'
        ? ScreenOrientation.OrientationLock.LANDSCAPE
        : choice === 'portrait'
          ? ScreenOrientation.OrientationLock.PORTRAIT_UP
          : ScreenOrientation.OrientationLock.DEFAULT;
    ScreenOrientation.lockAsync(lock).catch(() => {
      // Web and some simulators cannot lock orientation.
    });
  }, [tablet, foreheadHold]);
}
