/**
 * Forehead tilt, from expo-sensors accelerometer samples in g.
 *
 * Core Motion reports gravity in the device frame. At rest:
 * - flat, screen up:        { x: 0, y: 0,  z: -1 }
 * - portrait, top upward:   { x: 0, y: -1, z: 0 }
 *
 * Hold for Forehead: back of the phone on the forehead, screen facing the
 * room, top of the phone toward the ceiling. That is the portrait reading.
 * Tipping the screen to face the floor (a nod) makes z positive: got it.
 * Tipping the screen to face the ceiling makes z negative: pass.
 * Roll (x / y) is ignored, so a left- or right-handed sideways hold still
 * works as long as the screen starts facing the room.
 *
 * One tilt counts once. The classifier disarms until the phone returns to
 * the dead zone and the cooldown has elapsed.
 */

export type TiltSample = {
  x: number;
  y: number;
  z: number;
};

export type TiltVerdict = 'correct' | 'pass' | 'none';

export type TiltMemory = {
  armed: boolean;
  lastFiredAt: number | null;
};

/** |z| below this is "still upright". Crossing it re-arms after a cooldown. */
export const TILT_DEAD_ZONE = 0.42;
/** |z| above this, with gravity near 1g, is a deliberate tilt. */
export const TILT_THRESHOLD = 0.62;
export const TILT_COOLDOWN_MS = 650;
export const TILT_MIN_MAGNITUDE = 0.7;
export const TILT_MAX_MAGNITUDE = 1.45;

export function initialTiltMemory(): TiltMemory {
  return { armed: true, lastFiredAt: null };
}

function magnitude(sample: TiltSample): number {
  return Math.hypot(sample.x, sample.y, sample.z);
}

export function classifyTilt(
  sample: TiltSample,
  memory: TiltMemory,
  now: number,
): { verdict: TiltVerdict; memory: TiltMemory } {
  const mag = magnitude(sample);
  if (mag < TILT_MIN_MAGNITUDE || mag > TILT_MAX_MAGNITUDE) {
    return { verdict: 'none', memory };
  }

  const z = sample.z;
  const inDeadZone = Math.abs(z) <= TILT_DEAD_ZONE;

  if (inDeadZone) {
    const cooledDown =
      memory.lastFiredAt === null || now - memory.lastFiredAt >= TILT_COOLDOWN_MS;
    if (!memory.armed && cooledDown) {
      return { verdict: 'none', memory: { ...memory, armed: true } };
    }
    return { verdict: 'none', memory };
  }

  if (!memory.armed) {
    return { verdict: 'none', memory };
  }

  if (z >= TILT_THRESHOLD) {
    return {
      verdict: 'correct',
      memory: { armed: false, lastFiredAt: now },
    };
  }

  if (z <= -TILT_THRESHOLD) {
    return {
      verdict: 'pass',
      memory: { armed: false, lastFiredAt: now },
    };
  }

  return { verdict: 'none', memory };
}
