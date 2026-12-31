import { define, type V } from '../../../contracts/api';
import { plant, step, param, n } from './shared/motion';

export const animCastSprint = define(
  'animation',
  'anim.cast_sprint',
  'Looping sprint with flight phase and forward travel',
  'run sprint locomotion loop root',
  'packs/animations/library/sprint.ts',
  (c) => {
    const { u } = c,
      d = param(c, 'distance', 1.6, 0, 1.7),
      w = 2 * Math.PI * u;
    const [lz, ly] = step(u, d, 0.32, 0.27),
      [rz, ry] = step(u + 0.5, d, 0.32, 0.27);
    const root: V = [0, -0.095 - 0.035 * Math.cos(2 * w - 2), d * u];
    return plant(
      {
        root,
        angles: {
          chest: [0.3, 0.17 * Math.sin(w - 0.2), 0],
          head: [-0.22, -0.1 * Math.sin(w - 0.2), 0],
          armL: [-0.15 + 0.95 * Math.cos(w), 0, 0.14],
          armR: [-0.15 - 0.95 * Math.cos(w), 0, -0.14],
          foreL: n(-1.45 + 0.35 * Math.cos(w)),
          foreR: n(-1.45 - 0.35 * Math.cos(w)),
        },
        face: 0.3,
      },
      [root[2] + lz, ly],
      [root[2] + rz, ry],
    );
  },
  { requires: ['rig.h1'], dependencies: ['rig.h1'], parameters: { distance: 'number' } },
);
