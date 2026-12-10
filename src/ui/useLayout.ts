import { useWindowDimensions } from 'react-native';

import { MIN_TOUCH_PT, contentMaxWidth, controlHeight, sizeClass, typeScale, usesTwoColumns } from '@/ui/layout';

/** Recomputes when the window changes: rotation, Split View, Slide Over. */
export function useLayout() {
  const { width, height } = useWindowDimensions();
  const size = sizeClass(width);
  return {
    width,
    height,
    size,
    maxWidth: contentMaxWidth(size),
    scale: typeScale(size),
    control: Math.max(MIN_TOUCH_PT, controlHeight(size)),
    twoColumns: usesTwoColumns(size),
  };
}
