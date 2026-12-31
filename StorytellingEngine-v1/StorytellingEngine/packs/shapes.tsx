import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type { V } from '../contracts/api';
import { zero } from '../contracts/math';
const geos = {
  ball: new T.SphereGeometry(1, 24, 16),
  box: new T.BoxGeometry(),
  round: new RoundedBoxGeometry(1, 1, 1, 3, 0.19),
  pill: new T.CapsuleGeometry(0.5, 1, 6, 16),
  ring: new T.TorusGeometry(1, 0.12, 10, 40),
  cone: new T.CylinderGeometry(0.66, 1, 1, 24),
  disc: new T.CylinderGeometry(1, 1, 1, 24),
};
const cache = new Map<string, T.Material>();
export function paint(color: string, lit = true) {
  const key = color + lit;
  if (!cache.has(key))
    cache.set(
      key,
      lit
        ? new T.MeshStandardMaterial({ color, roughness: 0.69 })
        : new T.MeshBasicMaterial({ color, toneMapped: false }),
    );
  return cache.get(key)!;
}
type Part = { p?: V; r?: V; s: V; c: string; shape?: keyof typeof geos; flat?: boolean; cast?: boolean };
export function M({ p = zero, r = zero, s, c, shape = 'ball', flat = false, cast = true }: Part) {
  return (
    <mesh
      dispose={null}
      position={p}
      rotation={r}
      scale={s}
      castShadow={cast && !flat}
      receiveShadow={!flat}
      geometry={geos[shape]}
      material={paint(c, !flat)}
    />
  );
}
export const box = (props: Part) => <M shape="box" {...props} />;
const halos = new Map<string, T.SpriteMaterial>();
function haloMaterial(color: string) {
  if (!halos.has(color)) {
    const n = 96,
      buf = new Uint8Array(n * n * 4);
    for (let i = 0; i < n * n; i++) {
      const d = Math.hypot((i % n) / n - 0.5, Math.floor(i / n) / n - 0.5) * 2;
      buf.set([255, 255, 255, Math.round(205 * Math.max(0, 1 - d) ** 3)], i * 4);
    }
    const map = new T.DataTexture(buf, n, n);
    map.magFilter = T.LinearFilter;
    map.needsUpdate = true;
    halos.set(
      color,
      new T.SpriteMaterial({
        map,
        color,
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        toneMapped: false,
      }),
    );
  }
  return halos.get(color)!;
}
export const Halo = ({ p, s, c }: { p: V; s: number; c: string }) => (
  <sprite position={p} scale={[s, s, 1]} material={haloMaterial(c)} dispose={null} />
);
