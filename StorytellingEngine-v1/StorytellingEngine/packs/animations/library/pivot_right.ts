import { define, type Pose, type V } from '../../../contracts/api';
import { smooth } from '../../../contracts/math';
import { plant, param, key, ANKLE } from './shared/motion';

export const animCastPivotRight = define(
  'animation',
  'anim.cast_pivot_right',
  'Quarter turn right around a planted right foot',
  'turn pivot right',
  'packs/animations/library/pivot_right.ts',
  (c) => {
    const { u } = c,
      turn = param(c, 'angle', Math.PI / 2, 0, Math.PI / 2),
      // Must match actor.rotate keys [.25, 0] to [.75, -angle], smooth ease.
      yaw = -1 * turn * smooth((u - 0.25) / 0.5),
      x = -1 * 0.105,
      air = u > 0.25 && u < 0.75 ? 0.06 * Math.sin((Math.PI * (u - 0.25)) / 0.5) ** 2 : 0;
    // Counter-translation keeps the right ankle on its floor point while the actor yaws.
    const root: V = [
      x * (Math.cos(yaw) - 1),
      key(u, [0, 0], [0.22, -0.05], [0.5, -0.035], [0.8, -0.045], [1, 0]),
      x * Math.sin(yaw),
    ];
    const ahead = -1 * key(u, [0, 0], [0.22, 0.55], [0.45, 0.42], [0.78, 0], [1, 0]);
    const pose: Pose = {
      root,
      angles: {
        head: [0, ahead, 0],
        chest: [0.05 * Math.sin(Math.PI * u), 0.35 * ahead, 0],
        armL: [0, 0, 0.16 * Math.sin(Math.PI * u)],
        armR: [0, 0, -0.16 * Math.sin(Math.PI * u)],
      },
      gaze: [ahead, 0, 0],
    };
    // Both legs solve in the hips frame, so ankle targets move with the root.
    plant(pose, [root[2], ANKLE + air], [root[2]]);
    return pose;
  },
  { requires: ['rig.h1'], dependencies: ['rig.h1'], parameters: { angle: 'number' } },
);
