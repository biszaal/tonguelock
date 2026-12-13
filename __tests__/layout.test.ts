import { resultsPlainText } from '@/share/text';
import type { ResultsCardModel } from '@/share/model';
import {
  MIN_TOUCH_PT,
  TIKTOK_BOTTOM,
  TIKTOK_RIGHT,
  TIKTOK_TOP,
  contentMaxWidth,
  controlHeight,
  fitWordSize,
  isTabletSize,
  letterbox916,
  orientationChoice,
  playFrame,
  scaledFont,
  sizeClass,
  stageInsets,
  tiktokInsets,
  typeScale,
  usesTwoColumns,
} from '@/ui/layout';

describe('layout helpers', () => {
  it('classifies compact, regular and expanded widths', () => {
    expect(sizeClass(390)).toBe('compact');
    expect(sizeClass(599)).toBe('compact');
    expect(sizeClass(600)).toBe('regular');
    expect(sizeClass(1023)).toBe('regular');
    expect(sizeClass(1024)).toBe('expanded');
    expect(sizeClass(1366)).toBe('expanded');
  });

  it('centres a column that does not stretch with the window', () => {
    expect(contentMaxWidth('compact')).toBeLessThan(contentMaxWidth('regular'));
    expect(contentMaxWidth('regular')).toBeLessThan(contentMaxWidth('expanded'));
    expect(contentMaxWidth('expanded')).toBeLessThan(1366);
  });

  it('uses two columns only when there is room', () => {
    expect(usesTwoColumns('compact')).toBe(false);
    expect(usesTwoColumns('regular')).toBe(true);
    expect(usesTwoColumns('expanded')).toBe(true);
  });

  it('scales type and keeps every control at least 44 points', () => {
    expect(typeScale('compact')).toBe(1);
    expect(typeScale('regular')).toBeGreaterThan(1);
    expect(typeScale('expanded')).toBeGreaterThan(typeScale('regular'));
    for (const size of ['compact', 'regular', 'expanded'] as const) {
      expect(controlHeight(size)).toBeGreaterThanOrEqual(MIN_TOUCH_PT);
      expect(scaledFont(20, size)).toBeGreaterThanOrEqual(20);
    }
    expect(scaledFont(72, 'expanded', true)).toBeGreaterThan(scaledFont(72, 'expanded'));
  });

  it('treats a 600 point shorter side as a tablet', () => {
    expect(isTabletSize(430)).toBe(false);
    expect(isTabletSize(599)).toBe(false);
    expect(isTabletSize(600)).toBe(true);
    expect(isTabletSize(744)).toBe(true);
  });

  it('locks phones to portrait, tablets to free, and a forehead hold to landscape', () => {
    expect(orientationChoice(false, false)).toBe('portrait');
    expect(orientationChoice(true, false)).toBe('free');
    expect(orientationChoice(false, true)).toBe('landscape');
    expect(orientationChoice(true, true)).toBe('landscape');
  });

  it('letterboxes to 9:16 and keeps the TikTok overlay zones clear', () => {
    const wide = letterbox916(1000, 1000);
    expect(wide.height).toBe(1000);
    expect(wide.width).toBeCloseTo(1000 * (9 / 16));
    expect(wide.left).toBeGreaterThan(0);

    const phone = letterbox916(390, 844);
    expect(phone.width).toBe(390);
    expect(phone.height).toBeCloseTo(390 / (9 / 16));
    expect(playFrame(390, 844, false)).toEqual({ width: 390, height: 844, left: 0, top: 0 });
    expect(playFrame(390, 844, true)).toEqual(phone);

    const insets = tiktokInsets(390, 844);
    expect(insets.top).toBeCloseTo(844 * TIKTOK_TOP);
    expect(insets.bottom).toBeCloseTo(844 * TIKTOK_BOTTOM);
    expect(insets.right).toBeCloseTo(390 * TIKTOK_RIGHT);
    expect(insets.top).toBeCloseTo(844 * 0.08);
    expect(insets.bottom).toBeCloseTo(844 * 0.2);
    expect(insets.right).toBeCloseTo(390 * 0.15);
  });

  it('shrinks the card word to the height the card has left', () => {
    // Plenty of room: keep the design size.
    expect(fitWordSize(72, 400, 90, 1, 1)).toBe(72);
    // Not measured yet: keep the design size.
    expect(fitWordSize(72, 0, 0, 2, 1)).toBe(72);
    // A short card with two lines and the banned words: the word must fit what is left.
    const size = fitWordSize(72, 220, 90, 2, 1);
    expect(size).toBeLessThan(72);
    expect(size * 1.25 * 2 + 90 + 16 + 48).toBeLessThanOrEqual(220);
    // Larger accessibility text needs a smaller base size for the same room.
    expect(fitWordSize(72, 220, 90, 2, 1.2)).toBeLessThan(size);
    // Never below a readable floor.
    expect(fitWordSize(72, 60, 90, 3, 1)).toBe(24);
  });

  it('keeps the TikTok zones clear only in Filming mode', () => {
    expect(stageInsets(390, 844, true)).toEqual(tiktokInsets(390, 844));

    const plain = stageInsets(411, 731, false);
    expect(plain.left).toBe(plain.right);
    expect(plain.top).toBeLessThan(731 * TIKTOK_TOP);
    expect(plain.bottom).toBeLessThan(731 * TIKTOK_BOTTOM);
    expect(plain.left).toBeGreaterThanOrEqual(16);
  });
});

describe('plain-text share', () => {
  const model: ResultsCardModel = {
    appName: 'Tonguelock',
    title: 'Red wins',
    tie: false,
    winners: ['Red'],
    rows: [
      { place: 1, name: 'Red', score: 4, cardsGot: 4 },
      { place: 2, name: 'Blue', score: 2, cardsGot: 3 },
    ],
    modeLabel: 'Describe',
    decksLabel: 'Everyday Things',
    cardsGot: 4,
    totalCardsGot: 7,
    mvp: 'Red',
    mvpCount: 4,
    storeLink: 'biszaal.github.io/tonguelock',
  };

  it('includes the result without a picture', () => {
    const text = resultsPlainText(model);
    expect(text).toContain('Red wins');
    expect(text).toContain('1. Red: 4');
    expect(text).toContain('Describe. Everyday Things.');
    expect(text).toContain('4 cards got.');
    expect(text).toContain('Tonguelock');
    expect(text).not.toContain('http');
  });
});
