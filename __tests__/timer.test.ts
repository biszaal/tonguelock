import {
  createTimer,
  formatTimer,
  isInWarning,
  isTimeUp,
  pauseTimer,
  remainingMs,
  resumeTimer,
  startTimer,
  warningSecond,
} from '@/game/timer';

describe('timer', () => {
  it('counts only the time the clock is running', () => {
    let timer = startTimer(createTimer(60_000), 1_000);
    expect(remainingMs(timer, 11_000)).toBe(50_000);

    timer = pauseTimer(timer, 11_000);
    expect(remainingMs(timer, 80_000)).toBe(50_000);
    expect(isTimeUp(timer, 80_000)).toBe(false);

    timer = resumeTimer(timer, 80_000);
    expect(remainingMs(timer, 90_000)).toBe(40_000);
    expect(isTimeUp(timer, 130_000)).toBe(true);
    expect(remainingMs(timer, 140_000)).toBe(0);
  });

  it('does not move before it has started', () => {
    const timer = createTimer(30_000);
    expect(remainingMs(timer, 10_000)).toBe(30_000);
    expect(isTimeUp(timer, 10_000)).toBe(false);
    expect(isInWarning(timer, 10_000)).toBe(false);
  });

  it('enters the warning window for the last five seconds', () => {
    const timer = startTimer(createTimer(10_000), 0);
    expect(isInWarning(timer, 4_999)).toBe(false);
    expect(isInWarning(timer, 5_000)).toBe(true);
    expect(warningSecond(remainingMs(timer, 5_000))).toBe(5);
    expect(warningSecond(remainingMs(timer, 9_000))).toBe(1);
    expect(warningSecond(remainingMs(timer, 10_000))).toBe(null);
    expect(isInWarning(timer, 10_000)).toBe(false);
  });

  it('pauses and resumes without double-counting', () => {
    const started = startTimer(createTimer(45_000), 0);
    const paused = pauseTimer(started, 5_000);
    expect(pauseTimer(paused, 9_000)).toBe(paused);
    const running = resumeTimer(paused, 20_000);
    expect(remainingMs(running, 20_000)).toBe(40_000);
  });

  it('formats the clock by rounding up to the next second', () => {
    expect(formatTimer(60_000)).toBe('1:00');
    expect(formatTimer(59_001)).toBe('1:00');
    expect(formatTimer(59_000)).toBe('0:59');
    expect(formatTimer(1)).toBe('0:01');
    expect(formatTimer(0)).toBe('0:00');
    expect(formatTimer(90_000)).toBe('1:30');
  });
});
