import { define, type V } from '../../../contracts/api';
import { clamp } from '../../../contracts/math';
import { plant, key, n } from './shared/motion';

export const animCastRiseFromCrouch = define(
  'animation',
  'anim.cast_rise_from_crouch',
  'Lead with the chest and stand from a crouch',
  'crouch rise stand up',
  'packs/animations/library/rise_from_crouch.ts',
  ({ u }) => {
    const q = key(u, [0, 1], [0.14, 1.04], [0.78, -0.025], [1, 0]),
      lead = 0.2 * Math.sin(Math.PI * clamp(u / 0.7));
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
