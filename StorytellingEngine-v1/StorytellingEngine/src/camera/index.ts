import { Vector3 } from 'three';
import { add, clamp, sample, scalar, vec, zero, lerp } from '../../contracts/math';
import type { Scene, Clock, Lens } from '../../contracts/api';
import { position, type State } from '../animation';
import { get } from '../registry';
export function lens(scene: Scene, s: State, c: Clock): Lens {
  const k = scene.camera;
  const mount = k.mount ? s.ref(k.mount) : null;
  const path = sample(k.path, c.u, mount ? zero : [0, 1.46, 2.95], k.ease);
  const eye = mount ? position(mount, path) : path;
  const base = k.look ? s.target(k.look) : mount ? position(mount, [0, 0, 2]) : s.target('env.center');
  const aim = add(add(base, k.offset), sample(k.aim, c.u, zero, k.ease));
  const d = new Vector3(...eye)
    .sub(new Vector3(...aim))
    .applyAxisAngle(new Vector3(0, 1, 0), k.orbit * c.u);
  const next = get('camera', k.preset)(
    { ...c, params: k.params },
    {
      position: add(aim, d.toArray()),
      target: aim,
      fov: scalar(k.fov, c.u),
      rotation: k.rotation ? sample(k.rotation, c.u, zero, k.ease) : undefined,
    },
  );
  next.position = vec(
    (i) => next.position[i] + k.handheld * 0.016 * Math.sin(c.seed + i * 4 + c.t * (3 + i)),
  );
  if (k.bounds) {
    const v = position(s.room.clone().invert(), next.position);
    next.position = position(
      s.room,
      vec((i) => clamp(v[i], s.area.bounds[0][i], s.area.bounds[1][i])),
    );
  }
  return next;
}
export function join(a: Lens, b: Lens, u: number): Lens {
  return {
    position: lerp(a.position, b.position, u),
    target: lerp(a.target, b.target, u),
    fov: a.fov * (1 - u) + b.fov * u,
    rotation: lerp(a.rotation ?? zero, b.rotation ?? zero, u),
  };
}
