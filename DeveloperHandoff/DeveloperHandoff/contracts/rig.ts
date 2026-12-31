import type { V } from './schema';
// Parent-first order is part of H1. Right and left are the wearer's.
export const links = {
  hips: ['root', [0, 0.86, 0]],
  chest: ['hips', [0, 0.39, 0]],
  head: ['chest', [0, 0.3, 0]],
  eyes: ['head', [0, 0.007, 0.196]],
  armL: ['chest', [0.215, 0.043, 0]],
  foreL: ['armL', [0, -0.29, 0]],
  handL: ['foreL', [0, -0.29, 0]],
  armR: ['chest', [-0.215, 0.043, 0]],
  foreR: ['armR', [0, -0.29, 0]],
  handR: ['foreR', [0, -0.29, 0]],
  thighL: ['hips', [0.105, 0, 0]],
  shinL: ['thighL', [0, -0.39, 0]],
  footL: ['shinL', [0, -0.39, 0]],
  thighR: ['hips', [-0.105, 0, 0]],
  shinR: ['thighR', [0, -0.39, 0]],
  footR: ['shinR', [0, -0.39, 0]],
} satisfies Record<string, [string, V]>;
export type Joint = keyof typeof links;
export type Pose = {
  angles: Partial<Record<Joint, V>>;
  root?: V;
  face?: number;
  blink?: number;
  gaze?: V;
};
export const joints = Object.keys(links) as Joint[];
