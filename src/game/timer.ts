export const WARNING_MS = 5000;

export type TimerState = {
  durationMs: number;
  running: boolean;
  /** Time already spent, not including the current running segment. */
  elapsedMs: number;
  segmentStartedAt: number | null;
};

export function createTimer(durationMs: number): TimerState {
  return {
    durationMs,
    running: false,
    elapsedMs: 0,
    segmentStartedAt: null,
  };
}

export function elapsedMs(timer: TimerState, now: number): number {
  if (!timer.running || timer.segmentStartedAt === null) {
    return timer.elapsedMs;
  }
  return timer.elapsedMs + Math.max(0, now - timer.segmentStartedAt);
}

export function remainingMs(timer: TimerState, now: number): number {
  return Math.max(0, timer.durationMs - elapsedMs(timer, now));
}

export function isExpired(timer: TimerState, now: number): boolean {
  return remainingMs(timer, now) <= 0 && timer.elapsedMs + (timer.running ? 1 : 0) > 0;
}

/**
 * A fresh timer has not started, so it is not expired even though we only
 * treat expiry as "the clock has been running and has now hit zero".
 * Once start has been called, elapsed grows and remaining can hit zero.
 */
export function hasStarted(timer: TimerState): boolean {
  return timer.running || timer.elapsedMs > 0 || timer.segmentStartedAt !== null;
}

export function isTimeUp(timer: TimerState, now: number): boolean {
  return hasStarted(timer) && remainingMs(timer, now) <= 0;
}

export function isInWarning(timer: TimerState, now: number): boolean {
  const left = remainingMs(timer, now);
  return hasStarted(timer) && left > 0 && left <= WARNING_MS;
}

/** Whole seconds left during the last five, counting down 5, 4, 3, 2, 1. */
export function warningSecond(remaining: number): number | null {
  if (remaining <= 0 || remaining > WARNING_MS) return null;
  return Math.ceil(remaining / 1000);
}

export function startTimer(timer: TimerState, now: number): TimerState {
  if (timer.running) return timer;
  return { ...timer, running: true, segmentStartedAt: now };
}

export function pauseTimer(timer: TimerState, now: number): TimerState {
  if (!timer.running || timer.segmentStartedAt === null) return timer;
  return {
    ...timer,
    running: false,
    elapsedMs: timer.elapsedMs + Math.max(0, now - timer.segmentStartedAt),
    segmentStartedAt: null,
  };
}

export function resumeTimer(timer: TimerState, now: number): TimerState {
  return startTimer(timer, now);
}

/** Clock text. 60_000 ms is 1:00. Counts down by whole seconds, rounding up. */
export function formatTimer(remaining: number): string {
  const totalSeconds = Math.max(0, Math.ceil(remaining / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}
