import { define, type V } from '../../../contracts/api';
import { clamp } from '../../../contracts/math';
import { plant, key, n } from './shared/motion';

export const animCastCrouchDown = define(
  'animation',
  'anim.cast_crouch_down',
  'Anticipate, drop into a guarded crouch and settle',
  'crouch duck hide down',
  'packs/animations/library/crouch_down.ts',
  ({ u }) => {
    const q = key(u, [0, 0], [0.12, -0.035], [0.68, 1.06], [0.86, 0.985], [1, 1]),
      lead = 0.16 * Math.sin(Math.PI * clamp(u / 0.65));
    const root: V = [0, -0.33 * q, -0.09 * q];
    return plant(
      {
        root,
        angles: {
          chest: n(0.48 * q + lead),
          head: n(-0.34 * q - 0.5 * lead),
          armL: [-0.58 * q, 0, 0.2 * q],
          armR: [-0.58 * q, 0, -0.2 * q],
          foreL: n(-0.82 * q),
          foreR: n(-0.82 * q),
        },
      },
      [0.035],
      [-0.035],
    );
  },
  { requires: ['rig.h1'], dependencies: ['rig.h1'] },
);
