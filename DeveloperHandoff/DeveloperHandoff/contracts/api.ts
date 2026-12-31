import type { ComponentType, CSSProperties } from 'react';
import type { Actor, Params, Scene, V } from './schema';
import type { Pose } from './rig';
export type { Actor, Params, Scene, V, Pose };
export const api = 1;
export type Clock = {
  u: number;
  t: number;
  duration: number;
  seed: number;
  params: Params;
  quality: 'preview' | 'final';
};
export type Bounds = [V, V];
export type Area = { anchors: Record<string, V>; walk: Bounds[]; bounds: Bounds };
export type CharacterProps = Clock & { pose: Pose; actor: Actor };
export type Lens = { position: V; target: V; rotation?: V; fov: number };
export type Transition = { cover?: CSSProperties; continuity?: number };
export type Driver = {
  environment: { area: Area; View: ComponentType<Clock> } | { area: Area; model: string };
  character: { View: ComponentType<CharacterProps> } | { model: string };
  variant: Params;
  rig: { joints: string[] };
  animation: (clock: Clock) => Pose;
  camera: (clock: Clock, lens: Lens) => Lens;
  light: ComponentType<Clock & { power: number; temperature?: number }>;
  transition: (clock: Clock) => Transition;
  prop: ({ View: ComponentType<Clock & { value: number }> } | { model: string }) & {
    sockets?: Record<string, V>;
  };
  effect: ComponentType<Clock>;
  material: { color: string; roughness: number };
  texture: { type: 'generated' | 'file'; url?: string };
  audio: { file: string };
};
export type Category = keyof Driver;
export type ParamSpec = 'color' | 'number' | 'string' | 'boolean' | 'vector';
export type Manifest<C extends Category = Category> = {
  api: 1;
  id: string;
  category: C;
  description: string;
  tags: string[];
  location: string;
  parameters: Record<string, ParamSpec>;
  requires: string[];
  anchors: string[];
  dependencies: string[];
  version: string;
  source: string;
  license: string;
  validated: boolean;
};
export type Asset<C extends Category = Category> = { meta: Manifest<C>; driver: Driver[C] };
export function define<C extends Category>(
  category: C,
  id: string,
  description: string,
  tags: string,
  location: string,
  driver: Driver[C],
  extra: Partial<Omit<Manifest, 'api' | 'category' | 'id' | 'location' | 'description' | 'tags'>> = {},
): Asset<C> {
  return {
    meta: {
      api,
      id,
      category,
      description,
      tags: tags.split(' '),
      location,
      parameters: {},
      requires: [],
      anchors: [],
      dependencies: [],
      version: '1.0.0',
      license: 'Project use',
      source: 'Original project asset',
      validated: false,
      ...extra,
    },
    driver,
  };
}
