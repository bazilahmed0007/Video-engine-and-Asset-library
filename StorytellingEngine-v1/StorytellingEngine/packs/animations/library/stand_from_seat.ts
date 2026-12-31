import { define, type V } from '../../../contracts/api';
import { clamp } from '../../../contracts/math';
import { plant, key, n } from './shared/motion';

export const animCastStandFromSeat = define(
  'animation',
  'anim.cast_stand_from_seat',
  'Load forward over the feet and stand from a seat',
  'stand chair seat rise',
  'packs/animations/library/stand_from_seat.ts',
  ({ u }) => {
    const q = key(u, [0, 1], [0.24, 0.99], [0.8, -0.02], [1, 0]),
      lean = 0.62 * Math.sin(Math.PI * clamp(u / 0.86));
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
