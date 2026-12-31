import { define, type V } from '../../../contracts/api';
import { clamp } from '../../../contracts/math';
import { plant, key, n } from './shared/motion';

export const animCastLeanToInspect = define(
  'animation',
  'anim.cast_lean_to_inspect',
  'Hinge at the hips, hold a close look and recover',
  'lean inspect peer look',
  'packs/animations/library/lean_to_inspect.ts',
  ({ u }) => {
    const q = key(u, [0, 0], [0.1, -0.05], [0.38, 1.04], [0.5, 1], [0.74, 1], [1, 0]),
      scan = Math.sin(2 * Math.PI * clamp((u - 0.4) / 0.34));
    const root: V = [0, -0.055 * q, -0.075 * q];
    return plant(
      {
        root,
        angles: {
          chest: n(0.55 * q),
          head: [-0.33 * q, 0.14 * scan, 0.07 * q],
          armL: [0.2 * q, 0, 0.16 * q],
          armR: [0.2 * q, 0, -0.16 * q],
          foreL: n(-0.35 * q),
          foreR: n(-0.35 * q),
        },
        gaze: [0.4 * scan, -0.35 * q, 0],
        face: 0.1 * q,
      },
      [0.04],
      [-0.04],
    );
  },
  { requires: ['rig.h1'], dependencies: ['rig.h1'] },
);
