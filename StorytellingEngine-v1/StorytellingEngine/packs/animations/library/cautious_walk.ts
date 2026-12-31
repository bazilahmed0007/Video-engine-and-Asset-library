import { define, type V } from '../../../contracts/api';
import { plant, step, param, n } from './shared/motion';

export const animCastCautiousWalk = define(
  'animation',
  'anim.cast_cautious_walk',
  'Guarded looping walk with planted stance feet',
  'walk cautious locomotion loop root',
  'packs/animations/library/cautious_walk.ts',
  (c) => {
    const { u } = c,
      d = param(c, 'distance', 0.62, 0, 0.7),
      w = 2 * Math.PI * u;
    const [lz, ly] = step(u, d, 0.64, 0.055),
      [rz, ry] = step(u + 0.5, d, 0.64, 0.055);
    const root: V = [0, -0.075 + 0.012 * Math.cos(2 * w), d * u];
    // step() is relative to the travelling root, so shift into actor space.
    return plant(
      {
        root,
        angles: {
          chest: [0.17 + 0.015 * Math.cos(2 * w), 0.07 * Math.sin(w), 0],
          head: [-0.11, 0.2 * Math.sin(w), 0],
          armL: [-0.22 + 0.13 * Math.cos(w), 0, 0.14],
          armR: [-0.22 - 0.13 * Math.cos(w), 0, -0.14],
          foreL: n(-0.72),
          foreR: n(-0.72),
        },
        face: 0.25,
      },
      [root[2] + lz, ly],
      [root[2] + rz, ry],
    );
  },
  { requires: ['rig.h1'], dependencies: ['rig.h1'], parameters: { distance: 'number' } },
);
