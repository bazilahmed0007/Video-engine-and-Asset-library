import { z } from 'zod';
const num = z.number().min(-10000).max(10000),
  unit = z.number().min(0).max(1),
  scale = z.number().min(0.001).max(100),
  time = z.number().min(0).max(3600);
const label = z.string().regex(/^[a-z][a-z0-9_-]{0,60}$/),
  id = z.string().regex(/^[a-z][a-zA-Z0-9_.-]{0,99}$/);
const rgb = z.string().regex(/^#[0-9a-fA-F]{6}$/);
const vec = z.tuple([num, num, num]),
  target = z.union([vec, id]);
const params = z.record(label, z.union([num, rgb, z.boolean(), z.string().max(100), vec]));
const zero = (): [number, number, number] => [0, 0, 0];
const curve = z.enum(['smooth', 'linear', 'spline', 'hold']).default('smooth');
const path = z
  .array(z.tuple([unit, vec]))
  .min(1)
  .max(200);
const scalar = z.union([
  num,
  z
    .array(z.tuple([unit, num]))
    .min(1)
    .max(200),
]);
const motion = {
  at: target.default(zero),
  rot: vec.default(zero),
  scale: scale.default(1),
  move: path.optional(),
  rotate: path.optional(),
  ease: curve,
  params: params.default({}),
};
const track = z.strictObject({
  clip: id,
  from: unit.default(0),
  to: unit.default(1),
  speed: scale.default(1),
  weight: unit.default(1),
  loop: z.boolean().default(false),
  fade: unit.default(0),
  params: params.default({}),
});
const action = z.strictObject({
  op: z.enum(['lookAt', 'reach', 'hold', 'interact', 'attach', 'detach', 'move']),
  target,
  from: unit.default(0),
  to: unit.default(1),
  hand: z.enum(['L', 'R']).default('R'),
  weight: unit.default(1),
  offset: vec.default(zero),
  ramp: unit.default(0.2),
});
const actor = z.strictObject({
  ...motion,
  id: label,
  asset: id.default('actor.kai'),
  variant: id.optional(),
  rig: id.default('rig.h1'),
  tracks: z.array(track).max(32).default([]),
  actions: z.array(action).max(40).default([]),
  expression: scalar.default(0),
  gaze: vec.default(zero),
});
const prop = z.strictObject({
  ...motion,
  id: label,
  asset: id,
  attach: id.optional(),
  offset: vec.default(zero),
  value: scalar.default(0),
});
const camera = z.strictObject({
  preset: id.default('cam.dolly'),
  path: path.optional(),
  rotation: path.optional(),
  look: target.optional(),
  aim: path.optional(),
  offset: vec.default(zero),
  mount: id.optional(),
  fov: scalar.default(42),
  ease: curve,
  handheld: unit.default(0),
  orbit: num.default(0),
  bounds: z.boolean().default(true),
  params: params.default({}),
});
const light = z.strictObject({
  preset: id.default('light.night'),
  power: scalar.default(1),
  temperature: z.number().min(1000).max(12000).optional(),
  fog: z.tuple([rgb, z.number().min(0).max(2)]).optional(),
  params: params.default({}),
});
const scene = z.strictObject({
  id: label,
  seconds: time.positive().optional(),
  weight: scale.default(1),
  endWord: z.int().nonnegative().optional(),
  env: id.default('env.loft'),
  origin: vec.default(zero),
  yaw: num.default(0),
  size: z.tuple([scale, scale, scale]).default([1, 1, 1]),
  params: params.default({}),
  actors: z.array(actor).max(20).default([]),
  props: z.array(prop).max(150).default([]),
  camera: camera.prefault({}),
  light: light.prefault({}),
  effects: z
    .array(z.strictObject({ id, params: params.default({}) }))
    .max(10)
    .default([]),
  transition: z
    .strictObject({ id, seconds: time.positive().default(0.35), params: params.default({}) })
    .optional(),
});
const audio = z.strictObject({
  asset: id,
  at: time.default(0),
  volume: z.number().min(0).max(3).default(1),
  fade: time.default(0.04),
  kind: z.enum(['sfx', 'background', 'dialogue']).default('sfx'),
  speaker: label.optional(),
});
export const Words = z
  .array(
    z.strictObject({
      text: z.string().trim().min(1).max(40),
      startMs: z.int().nonnegative(),
      endMs: z.int().positive(),
      timestampMs: z.int().nullable().default(null),
      confidence: unit.nullable().default(null),
      pageBreakAfter: z.boolean().optional(),
      emphasis: z.boolean().optional(),
    }),
  )
  .min(1)
  .max(20000);
export const Story = z.strictObject({
  version: z.literal(1),
  id: label,
  width: z.int().min(180).max(3840).multipleOf(2).default(1080),
  height: z.int().min(320).max(3840).multipleOf(2).default(1920),
  fps: z.int().min(12).max(60).default(30),
  seed: z.int().default(17),
  narration: id.optional(),
  words: z.union([z.string().regex(/^audio\/[a-zA-Z0-9_-]+\.json$/), Words]).optional(),
  audio: z.array(audio).max(256).default([]),
  captions: z
    .strictObject({
      enabled: z.boolean().default(true),
      accent: rgb.default('#ffce54'),
      color: rgb.default('#ffffff'),
      size: z.number().min(0.045).max(0.11).default(0.084),
      y: z.number().min(0.15).max(0.77).default(0.708),
      font: z.enum(['Barlow Condensed', 'Arial', 'Georgia']).default('Barlow Condensed'),
      group: z.int().min(1).max(6).default(3),
    })
    .prefault({}),
  scenes: z.array(scene).min(1).max(200),
});
export type Film = z.output<typeof Story>;
export type Scene = Film['scenes'][number];
export type Actor = Scene['actors'][number];
export type Prop = Scene['props'][number];
export type V = z.infer<typeof vec>;
export type Path = z.infer<typeof path>;
export type Scalar = z.infer<typeof scalar>;
export type Params = z.infer<typeof params>;
export type Word = z.infer<typeof Words>[number];
