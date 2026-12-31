import { useMemo, useLayoutEffect } from 'react';
import { BoxGeometry, InstancedMesh, MeshBasicMaterial, Object3D, SphereGeometry } from 'three';
import { define, type Clock } from '../../contracts/api';
import { clamp, rand } from '../../contracts/math';
const file = 'packs/effects/index.tsx';
const drop = new BoxGeometry(0.006, 0.165, 0.005),
  mote = new SphereGeometry(0.009, 5, 4);
function particles(rain: boolean) {
  return function Air({ t, params, seed }: Clock) {
    const count = Math.floor(clamp(Number(params.count ?? (rain ? 210 : 84)), 0, 480)),
      color = String(params.color ?? (rain ? '#a8ecff' : '#ffec9a'));
    const cloud = useMemo(() => {
      const m = new InstancedMesh(
        rain ? drop : mote,
        new MeshBasicMaterial({
          color,
          transparent: true,
          opacity: rain ? 0.48 : 0.9,
          depthWrite: false,
          toneMapped: false,
        }),
        count,
      );
      m.frustumCulled = false;
      return m;
    }, [count, color]);
    useLayoutEffect(() => {
      const a = new Object3D();
      for (let i = 0; i < count; i++) {
        const r = (n: number) => rand(seed, i * 5 + n),
          v = r(1),
          x = r(0) * 5 - 2.5;
        if (rain) {
          a.position.set(x, 4 - ((v * 4 + t * (2.5 + r(2) * 3)) % 4), -2.25 - r(3) * 0.8);
          a.rotation.z = -0.17;
          a.scale.setScalar(0.42 + r(4));
        } else {
          a.position.set(
            x + 0.29 * Math.cos(i + t * 0.71),
            (v * 3.6 + t * 0.11) % 3.6,
            r(2) * 3.7 - 2.65,
          );
          a.scale.setScalar(0.47 + 0.43 * Math.sin(t * 2 + i));
        }
        a.updateMatrix();
        cloud.setMatrixAt(i, a.matrix);
      }
      cloud.instanceMatrix.needsUpdate = true;
    }, [t, seed, count, cloud]);
    return <primitive object={cloud} />;
  };
}
const options = { parameters: { count: 'number' as const, color: 'color' as const }, validated: true };
export const effects = [
  define(
    'effect',
    'fx.rain',
    'Rain curtain behind loft glass',
    'weather rain',
    file,
    particles(true),
    options,
  ),
  define(
    'effect',
    'fx.pollen',
    'Drifting warm airborne motes',
    'dust light particles',
    file,
    particles(false),
    options,
  ),
];
