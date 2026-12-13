/**
 * Window size classes. Width is the current window, so Split View and
 * rotation move a tablet between classes without a reload.
 *
 * compact  — phones, and a narrow iPad Split View
 * regular  — large phones in landscape are still under 600; iPad portrait
 * expanded — iPad landscape and the 13-inch class
 */
export type SizeClass = 'compact' | 'regular' | 'expanded';

export const COMPACT_MAX_WIDTH = 600;
export const REGULAR_MAX_WIDTH = 1024;

/** A tablet's shorter screen side. iPad mini is 744pt; the largest phone is under 500. */
export const TABLET_SHORTEST_SIDE = 600;

/** TikTok covers these fractions of a 9:16 frame. Key UI stays outside them. */
export const TIKTOK_TOP = 0.08;
export const TIKTOK_BOTTOM = 0.2;
export const TIKTOK_RIGHT = 0.15;

export const MIN_TOUCH_PT = 44;

export type OrientationChoice = 'portrait' | 'landscape' | 'free';

export function sizeClass(width: number): SizeClass {
  if (width < COMPACT_MAX_WIDTH) return 'compact';
  if (width < REGULAR_MAX_WIDTH) return 'regular';
  return 'expanded';
}

export function isTabletSize(shortestSide: number): boolean {
  return shortestSide >= TABLET_SHORTEST_SIDE;
}

/**
 * Phones stay portrait so the pass-the-phone screens do not spin.
 * Tablets rotate, because a 13-inch iPad in portrait and landscape are
 * different layouts, and Split View needs both.
 * Forehead locks to landscape on both: the filmed shot is the guesser's
 * face beside a wide word, and a landscape phone reads across the room.
 */
export function orientationChoice(tablet: boolean, foreheadHold: boolean): OrientationChoice {
  if (foreheadHold) return 'landscape';
  if (tablet) return 'free';
  return 'portrait';
}

/** Centred column. Compact is the phone width; wider classes do not stretch one column edge to edge. */
export function contentMaxWidth(size: SizeClass): number {
  if (size === 'compact') return 480;
  if (size === 'regular') return 840;
  return 1120;
}

export function usesTwoColumns(size: SizeClass): boolean {
  return size !== 'compact';
}

export function typeScale(size: SizeClass): number {
  if (size === 'compact') return 1;
  if (size === 'regular') return 1.2;
  return 1.4;
}

export function controlHeight(size: SizeClass): number {
  if (size === 'expanded') return 72;
  if (size === 'regular') return 64;
  return 56;
}

export function scaledFont(base: number, size: SizeClass, filming = false): number {
  const filmed = filming ? 1.35 : 1;
  return Math.round(base * typeScale(size) * filmed);
}

export type Frame = { width: number; height: number; left: number; top: number };

/** Largest 9:16 rectangle centred in the window. */
export function letterbox916(windowWidth: number, windowHeight: number): Frame {
  const target = 9 / 16;
  const ratio = windowWidth / Math.max(windowHeight, 1);
  if (ratio > target) {
    const height = windowHeight;
    const width = height * target;
    return { width, height, left: (windowWidth - width) / 2, top: 0 };
  }
  const width = windowWidth;
  const height = width / target;
  return { width, height, left: 0, top: (windowHeight - height) / 2 };
}

export type Insets = { top: number; right: number; bottom: number; left: number };

export function tiktokInsets(width: number, height: number): Insets {
  return {
    top: height * TIKTOK_TOP,
    bottom: height * TIKTOK_BOTTOM,
    right: width * TIKTOK_RIGHT,
    left: Math.max(16, width * 0.06),
  };
}

/** Card padding (space.lg each side) and the gap between the word and the rest. */
const CARD_PADDING = 48;
const CARD_GAP = 16;
const WORD_LINE_HEIGHT = 1.25;
const WORD_MIN = 24;

/**
 * Font size for the card word so it fits the card's height as well as its
 * width. extrasHeight is the measured block under the word (banned words or
 * hint); fontScale is the system text scale after maxFontSizeMultiplier.
 */
export function fitWordSize(
  base: number,
  cardHeight: number,
  extrasHeight: number,
  lines: number,
  fontScale: number,
): number {
  if (cardHeight <= 0) return base;
  const room = cardHeight - CARD_PADDING - (extrasHeight > 0 ? extrasHeight + CARD_GAP : 0);
  const fit = room / (Math.max(1, lines) * WORD_LINE_HEIGHT * Math.max(1, fontScale));
  return Math.max(WORD_MIN, Math.min(base, Math.floor(fit)));
}

/**
 * Padding for play screens. Filming mode keeps TikTok's overlay zones clear.
 * Otherwise the screen only needs even side margins, so short phones keep
 * room for the card.
 */
export function stageInsets(width: number, height: number, filming: boolean): Insets {
  if (filming) return tiktokInsets(width, height);
  const side = Math.max(16, width * 0.06);
  return { top: 16, bottom: 16, right: side, left: side };
}

export function playFrame(windowWidth: number, windowHeight: number, filming: boolean): Frame {
  if (!filming) return { width: windowWidth, height: windowHeight, left: 0, top: 0 };
  return letterbox916(windowWidth, windowHeight);
}
