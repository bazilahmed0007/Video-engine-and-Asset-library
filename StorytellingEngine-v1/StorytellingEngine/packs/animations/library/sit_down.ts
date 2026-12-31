import { define, type V } from '../../../contracts/api';
import { clamp } from '../../../contracts/math';
import { plant, key, n } from './shared/motion';

export const animCastSitDown = define(
  'animation',
  'anim.cast_sit_down',
  'Reach the hips back and settle onto a seat',
  'sit chair seat down',
  'packs/animations/library/sit_down.ts',
  ({ u }) => {
    const q = key(u, [0, 0], [0.16, 0.02], [0.72, 1.035], [0.86, 0.99], [1, 1]),
      lean = 0.52 * Math.sin(Math.PI * clamp((u - 0.05) / 0.82));
    const root: V = [0, -0.31 * q, -0.27 * q];
    return plant(
      {
        root,
        angles: {
          chest: n(0.08 * q + lean),
          head: n(-0.04 * q - 0.55 * lean),
          armL: [-0.34 * q - 0.3 * lean, 0, 0.11 * q],
          armR: [-0.34 * q - 0.3 * lean, 0, -0.11 * q],
          foreL: n(-0.95 * q),
          foreR: n(-0.95 * q),
        },
      },
      [0.035],
      [-0.035],
    );
  },
  { requires: ['rig.h1'], dependencies: ['rig.h1'] },
);
