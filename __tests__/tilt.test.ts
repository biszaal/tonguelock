import {
  TILT_COOLDOWN_MS,
  classifyTilt,
  initialTiltMemory,
  type TiltMemory,
  type TiltSample,
} from '@/game/tilt';

const upright: TiltSample = { x: 0, y: -1, z: 0 };
const nod: TiltSample = { x: 0, y: -0.25, z: 0.9 };
const lookUp: TiltSample = { x: 0.1, y: -0.2, z: -0.9 };
const wobble: TiltSample = { x: 0.1, y: -0.92, z: 0.3 };
const landscapeRest: TiltSample = { x: -1, y: 0, z: 0 };
const landscapeNod: TiltSample = { x: -0.2, y: 0.1, z: 0.95 };
const shake: TiltSample = { x: 2.4, y: -1.8, z: 0.9 };

function repeat(
  sample: TiltSample,
  memory: TiltMemory,
  now: number,
): { verdict: ReturnType<typeof classifyTilt>['verdict']; memory: TiltMemory } {
  return classifyTilt(sample, memory, now);
}

describe('tilt classifier', () => {
  it('stays quiet in the dead zone, including a sideways hold', () => {
    let memory = initialTiltMemory();
    for (const sample of [upright, wobble, landscapeRest]) {
      const result = classifyTilt(sample, memory, 1_000);
      expect(result.verdict).toBe('none');
      expect(result.memory.armed).toBe(true);
      memory = result.memory;
    }
  });

  it('reads a nod as correct and a tip back as a pass', () => {
    expect(classifyTilt(nod, initialTiltMemory(), 0).verdict).toBe('correct');
    expect(classifyTilt(lookUp, initialTiltMemory(), 0).verdict).toBe('pass');
    expect(classifyTilt(landscapeNod, initialTiltMemory(), 0).verdict).toBe('correct');
  });

  it('does not count one held tilt twice', () => {
    const first = classifyTilt(nod, initialTiltMemory(), 1_000);
    expect(first.verdict).toBe('correct');
    const held = classifyTilt(nod, first.memory, 1_200);
    expect(held.verdict).toBe('none');
    expect(held.memory.armed).toBe(false);
  });

  it('re-arms only after the dead zone and the cooldown', () => {
    const fired = classifyTilt(nod, initialTiltMemory(), 1_000);
    const tooSoon = classifyTilt(upright, fired.memory, 1_000 + TILT_COOLDOWN_MS - 1);
    expect(tooSoon.verdict).toBe('none');
    expect(tooSoon.memory.armed).toBe(false);

    const ready = classifyTilt(upright, tooSoon.memory, 1_000 + TILT_COOLDOWN_MS);
    expect(ready.memory.armed).toBe(true);

    const again = repeat(lookUp, ready.memory, 3_000);
    expect(again.verdict).toBe('pass');
  });

  it('ignores a shake that is not a steady tilt', () => {
    expect(classifyTilt(shake, initialTiltMemory(), 0).verdict).toBe('none');
  });
});
