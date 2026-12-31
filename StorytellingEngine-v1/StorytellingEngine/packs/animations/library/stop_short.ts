import { define, type V } from '../../../contracts/api';
import { plant, joints, key, n, ANKLE } from './shared/motion';

export const animCastStopShort = define(
  'animation',
  'anim.cast_stop_short',
  'Brake from a hurried step into a staggered stance',
  'stop brake halt root',
  'packs/animations/library/stop_short.ts',
  ({ u }) => {
    const root: V = [
      0,
      key(u, [0, -0.04], [0.26, -0.11], [0.55, -0.075], [1, -0.035]),
      key(u, [0, 0], [0.24, 0.23], [0.45, 0.33], [0.65, 0.3], [1, 0.3]),
    ];
    const air = (a: number, b: number, h: number) =>
      u > a && u < b ? h * Math.sin((Math.PI * (u - a)) / (b - a)) ** 2 : 0;
    return plant(
      {
        root,
        angles: joints(u, {
          chest: [
            [0, n(0.14)],
            [0.27, n(-0.17)],
            [0.55, n(0.09)],
            [1, n(0.03)],
          ],
          head: [
            [0, n(-0.08)],
            [0.3, n(0.13)],
            [0.65, n(-0.07)],
            [1, n(0)],
          ],
          armL: [
            [0, [0.2, 0, 0.08]],
            [0.3, [-0.75, 0, 0.45]],
            [1, [-0.04, 0, 0.1]],
          ],
          armR: [
            [0, [-0.2, 0, -0.08]],
            [0.3, [-0.55, 0, -0.5]],
            [1, [-0.04, 0, -0.1]],
          ],
          foreL: [
            [0, n(-0.6)],
            [0.3, n(-0.55)],
            [1, n(-0.18)],
          ],
          foreR: [
            [0, n(-0.6)],
            [0.3, n(-0.75)],
            [1, n(-0.18)],
          ],
        }),
        face: key(u, [0, 0], [0.28, 0.65], [1, 0.3]),
      },
      [key(u, [0, 0], [0.24, 0.43]), ANKLE + air(0, 0.24, 0.07)],
      [key(u, [0.36, 0], [0.62, 0.21]), ANKLE + air(0.36, 0.62, 0.055)],
    );
  },
  { requires: ['rig.h1'], dependencies: ['rig.h1'] },
);
