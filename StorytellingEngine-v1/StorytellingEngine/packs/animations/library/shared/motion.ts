import type { Clock, Pose, V } from '../../../../contracts/api';
import { clamp, sample, smooth } from '../../../../contracts/math';
import type { Joint } from '../../../../contracts/rig';
import type { Path } from '../../../../contracts/schema';

const LEG = 0.39;
const HIP = 0.86;
export const ANKLE = 0.08;
export const n = (v: number): V => [v, 0, 0];

/**
 * Sagittal two-bone leg solve. Ankle target is given in actor space (z forward,
 * y height); the hips displacement is root. The sole stays level with the floor.
 */
export function leg(root: V, z: number, y = ANKLE) {
  const dz = z - root[2],
    dy = y - HIP - root[1],
    d = clamp(Math.hypot(dz, dy), 0.12, LEG * 2),
    bend = 2 * Math.acos(clamp(d / (LEG * 2))),
    thigh = Math.atan2(-dz, -dy) - bend / 2;
  return { thigh: n(thigh), shin: n(bend), foot: n(-(thigh + bend)) };
}

/** Adds both legs to a pose from ankle targets [z, y]. */
export function plant(pose: Pose, left: [number, number?], right: [number, number?]) {
  const root = pose.root ?? [0, 0, 0];
  for (const [side, [z, y]] of [
    ['L', left],
    ['R', right],
  ] as const) {
    const s = leg(root, z, y);
    pose.angles[`thigh${side}`] = s.thigh;
    pose.angles[`shin${side}`] = s.shin;
    pose.angles[`foot${side}`] = s.foot;
  }
  return pose;
}

/** Monotone keyed scalar: smooth between keys, never overshoots a contact. */
export function key(u: number, ...keys: [number, number][]) {
  return sample(keys.map(([t, v]) => [t, [v, 0, 0]]) as Path, u)[0];
}

export function joints(u: number, tracks: Partial<Record<Joint, Path>>): Pose['angles'] {
  const angles: Pose['angles'] = {};
  for (const j of Object.keys(tracks) as Joint[]) angles[j] = sample(tracks[j], u);
  return angles;
}

/** Bounded numeric parameter. */
export function param(c: Clock, name: string, fallback: number, lo: number, hi: number) {
  const v = c.params[name];
  return typeof v === 'number' && Number.isFinite(v) ? clamp(v, lo, hi) : fallback;
}

/** One swing/stance foot for a seamless cycle. Stance is fixed in actor+travel space. */
export function step(phase: number, distance: number, duty: number, lift: number): [number, number] {
  const p = ((phase % 1) + 1) % 1;
  if (p < duty) return [distance * (duty / 2 - p), ANKLE];
  const s = (p - duty) / (1 - duty);
  return [distance * (duty / 2 - p + smooth(s)), ANKLE + lift * Math.sin(Math.PI * s) ** 2];
}
