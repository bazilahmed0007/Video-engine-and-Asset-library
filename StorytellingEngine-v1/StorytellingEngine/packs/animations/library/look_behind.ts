import { define } from '../../../contracts/api';
import { key } from './shared/motion';

export const animCastLookBehind = define(
  'animation',
  'anim.cast_look_behind',
  'Head leads a wary look over either shoulder',
  'look behind turn suspense gaze',
  'packs/animations/library/look_behind.ts',
  (c) => {
    const d = c.params.side === 'R' ? -1 : 1,
      { u } = c;
    const head = d * key(u, [0, 0], [0.08, -0.07], [0.34, 1.16], [0.7, 1.2], [1, 0]),
      chest = d * key(u, [0, 0], [0.18, 0], [0.46, 0.58], [0.72, 0.55], [1, 0]);
    return {
      angles: {
        head: [-0.03 * Math.sin(Math.PI * u), head, -0.05 * head],
        chest: [0, chest, 0],
        armL: [0.1 * Math.abs(chest), 0, 0.12 * Math.abs(chest)],
        armR: [0.1 * Math.abs(chest), 0, -0.12 * Math.abs(chest)],
      },
      gaze: [d * key(u, [0, 0], [0.16, 1], [0.7, 0.8], [1, 0]), 0, 0],
      face: key(u, [0, 0], [0.35, 0.45], [0.75, 0.35], [1, 0]),
      blink: key(u, [0, 0], [0.82, 0], [0.86, 1], [0.91, 0], [1, 0]),
    };
  },
  { requires: ['rig.h1'], dependencies: ['rig.h1'], parameters: { side: 'string' } },
);
