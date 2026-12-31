import { define, type Clock, type Pose, type V } from '../../contracts/api';
import { sample, scalar, zero } from '../../contracts/math';
import type { Joint } from '../../contracts/rig';
import type { Path } from '../../contracts/schema';
import { castAnimations } from './library';
const location = 'packs/animations/index.ts';
const compatible = { requires: ['rig.h1'], dependencies: ['rig.h1'], validated: true };
export function skeletal(keys: Partial<Record<Joint | 'root', Path>>) {
  return ({ u }: Clock): Pose => {
    const pose: Pose = { angles: {} };
    for (const k of Object.keys(keys) as (Joint | 'root')[]) {
      const v = sample(keys[k], u, zero, 'spline');
      if (k === 'root') pose.root = v;
      else pose.angles[k] = v;
    }
    return pose;
  };
}
export const animations = [
  define(
    'animation',
    'anim.breathe',
    'Breath, weight shift and blink',
    'idle blink subtle',
    location,
    ({ t }) => ({
      angles: {
        chest: [0.026 * Math.sin(3 * t), 0.022 * Math.cos(1.8 * t), 0],
        head: [-0.015 * Math.sin(3 * t), 0, 0.016 * Math.sin(2.4 * t)],
      },
      root: [0.009 * Math.sin(t * 2), 0.006 * Math.sin(3 * t), 0],
      blink: Math.pow(Math.max(0, Math.cos((t - 0.64) * 2)), 150),
    }),
    compatible,
  ),
  define(
    'animation',
    'anim.startle',
    'Recoiling shoulders then a wary turn',
    'fear flinch turn suspense',
    location,
    skeletal({
      root: [
        [0, zero],
        [0.08, [0, -0.032, 0.03]],
        [0.31, [-0.03, 0.025, -0.12]],
        [0.52, [-0.02, -0.013, -0.08]],
        [1, [-0.06, 0, -0.05]],
      ],
      chest: [
        [0, zero],
        [0.12, [0.09, 0, 0]],
        [0.35, [-0.18, 0.1, 0.06]],
        [1, [0.025, 0.53, 0.03]],
      ],
      head: [
        [0, zero],
        [0.12, [0.08, -0.07, 0]],
        [0.32, [-0.21, 0.18, -0.06]],
        [0.56, [-0.04, 0.11, 0]],
        [1, [-0.19, 0.82, -0.09]],
      ],
      armL: [
        [0, zero],
        [0.36, [-0.42, 0, 0.27]],
        [1, [-0.16, 0, 0.09]],
      ],
      foreL: [
        [0, zero],
        [0.42, [-0.86, 0, 0]],
        [1, [-0.68, 0, 0]],
      ],
      armR: [
        [0, zero],
        [0.3, [-0.46, 0, -0.18]],
        [1, [-0.12, 0, -0.04]],
      ],
      foreR: [
        [0, zero],
        [0.45, [-0.66, 0, 0]],
        [1, [-0.36, 0, 0]],
      ],
    }),
    compatible,
  ),
  define(
    'animation',
    'anim.offer',
    'Raise open left palm and settle',
    'hand offer catch gesture',
    location,
    ({ u }) => {
      const q = scalar(
        [
          [0, 0],
          [0.09, -0.055],
          [0.67, 1.034],
          [0.86, 0.988],
          [1, 1],
        ],
        u,
      );
      return {
        angles: {
          armL: [-0.87 * q, 0, 0.16 * q],
          foreL: [-1.25 * q, 0, 0],
          handL: [0.55 * q, 0, 0],
          chest: [0.055 * q, -0.17 * q, 0.025 * q],
          armR: [0.18 * q, 0, -0.08],
        },
      };
    },
    compatible,
  ),
  define(
    'animation',
    'anim.stride',
    'One planted walking cycle with forward travel',
    'walk locomotion root',
    location,
    ({ u, params }) => {
      const s = Math.sin(2 * Math.PI * u),
        leg = (d: number): V => [d * 0.49 * s, 0, 0];
      return {
        angles: {
          thighL: leg(1),
          thighR: leg(-1),
          shinL: [0.65 * Math.max(0, -s), 0, 0],
          shinR: [0.65 * Math.max(0, s), 0, 0],
          armL: leg(-1),
          armR: leg(1),
          chest: [0.045, 0.1 * s, 0],
        },
        root: [0.026 * s, 0.03 * Math.cos(4 * Math.PI * u), Number(params.distance ?? 1.28) * u],
      };
    },
    { ...compatible, parameters: { distance: 'number' } },
  ),
  ...castAnimations,
];
