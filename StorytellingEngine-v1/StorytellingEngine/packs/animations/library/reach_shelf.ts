import { define, type Pose } from '../../../contracts/api';
import { plant, key, n } from './shared/motion';

export const animCastReachShelf = define(
  'animation',
  'anim.cast_reach_shelf',
  'Look up and raise one hand to a high shelf, then lower it',
  'reach shelf high arm',
  'packs/animations/library/reach_shelf.ts',
  (c) => {
    const { u } = c,
      left = c.params.hand === 'L',
      d = left ? 1 : -1,
      q = key(u, [0, 0], [0.12, -0.035], [0.45, 1.03], [0.56, 1], [0.7, 1], [1, 0]);
    const arm = left ? 'armL' : 'armR',
      fore = left ? 'foreL' : 'foreR',
      palm = left ? 'handL' : 'handR';
    const pose: Pose = {
      root: [0, 0.008 * q, 0],
      angles: {
        chest: [-0.07 * q, 0, 0.09 * d * q],
        head: [-0.32 * q, 0.12 * d * q, 0],
        [arm]: [-2.42 * q, 0, 0.34 * d * q],
        [fore]: n(-0.34 * Math.abs(q)),
        [palm]: n(0.3 * q),
      },
      gaze: [0.25 * d * q, 0.7 * q, 0],
    };
    return plant(pose, [0], [0]);
  },
  { requires: ['rig.h1'], dependencies: ['rig.h1'], parameters: { hand: 'string' } },
);
