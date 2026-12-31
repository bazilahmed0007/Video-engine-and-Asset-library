import { Euler, Matrix4, Quaternion, Vector3 } from 'three';
import type { Actor, Clock, Pose, Scene, V } from '../../contracts/api';
import { links, joints, type Joint } from '../../contracts/rig';
import { vec, add, clamp, lerp, sample, scalar, smooth, zero } from '../../contracts/math';
import { get } from '../registry';
const vector = (v: V) => new Vector3(...v);
const rotation = (r: V) => new Quaternion().setFromEuler(new Euler(...r));
export const matrix = (p: V, r: V, s: V = [1, 1, 1]) =>
  new Matrix4().compose(vector(p), rotation(r), vector(s));
export const position = (m: Matrix4, v: V = zero) => vector(v).applyMatrix4(m).toArray() as V;
const euler = (q: Quaternion) => new Euler().setFromQuaternion(q).toArray().slice(0, 3) as V;
export const angles = (m: Matrix4) =>
  euler(new Quaternion().setFromRotationMatrix(new Matrix4().extractRotation(m)));
export function animate(a: Actor, c: Clock): Pose {
  const p: Pose = { angles: {}, root: zero, face: scalar(a.expression, c.u), blink: 0, gaze: a.gaze };
  for (const k of a.tracks) {
    const f = (c.u - k.from) / (k.to - k.from);
    if (f < 0) continue;
    const x = clamp(f) * k.speed,
      cycle = k.loop ? Math.floor(x) : 0;
    const clip = get('animation', k.clip),
      ctx = { ...c, params: k.params, duration: (c.duration * (k.to - k.from)) / k.speed };
    const v = clip({ ...ctx, t: x * ctx.duration, u: k.loop ? x - cycle : clamp(x) });
    const w = k.weight * (k.fade ? smooth(Math.min(f, 1 - f) / k.fade) : 1);
    const accum = (left: V = zero, right: V = zero) => vec((i) => left[i] + right[i] * w);
    p.root = accum(p.root, v.root);
    if (cycle) {
      const end = clip({ ...ctx, u: 1, t: ctx.duration }).root,
        start = clip({ ...ctx, u: 0, t: 0 }).root;
      if (end)
        p.root = accum(
          p.root,
          vec((i) => (end[i] - (start?.[i] || 0)) * cycle),
        );
    }
    for (const j of Object.keys(v.angles) as Joint[]) p.angles[j] = accum(p.angles[j], v.angles[j]);
    p.face = clamp(p.face! + (v.face || 0) * w, -1, 1);
    p.blink = clamp(p.blink! + (v.blink || 0) * w);
    p.gaze = accum(p.gaze, v.gaze);
  }
  return p;
}
type Avatar = { actor: Actor; pose: Pose; world: Matrix4 };
function jointsOf({ actor, pose, world }: Avatar, refs: Map<string, Matrix4>) {
  for (const j of joints) {
    const [parent, offset] = links[j];
    const base = parent === 'root' ? world : refs.get(actor.id + '.' + parent)!;
    refs.set(actor.id + '.' + j, base.clone().multiply(matrix(offset, pose.angles[j] ?? zero)));
  }
}
export function evaluate(scene: Scene, clock: Clock) {
  const refs = new Map<string, Matrix4>(),
    actors: Avatar[] = [];
  const env = get('environment', scene.env),
    room = matrix(scene.origin, [0, scene.yaw, 0], scene.size);
  for (const [name, v] of Object.entries(env.area.anchors))
    refs.set('env.' + name, room.clone().multiply(matrix(v, zero)));
  const ref = (id: string) => {
    const m = refs.get(id);
    if (!m) throw Error('missing or circular target ' + id);
    return m;
  };
  const target = (v: V | string) => (typeof v === 'string' ? position(ref(v)) : v);
  function transform(o: Scene['props'][number] | Actor, delta: V = zero) {
    const at = sample(o.move, clock.u, target(o.at), o.ease),
      rot = sample(o.rotate, clock.u, o.rot, o.ease);
    const p = add(at, vector(delta).multiplyScalar(o.scale).applyQuaternion(rotation(rot)).toArray());
    return matrix(p, rot, [o.scale, o.scale, o.scale]);
  }
  for (const a of scene.actors) {
    const pose = animate(a, clock),
      av = { actor: a, pose, world: transform(a, pose.root) };
    actors.push(av);
    refs.set(a.id, av.world);
    jointsOf(av, refs);
  }
  const place = () => {
    for (const p of scene.props) {
      let mount = p.attach;
      let last = -1;
      for (const a of scene.actors)
        for (const k of a.actions)
          if (k.target === p.id && clock.u >= k.from && k.from >= last) {
            if (k.op === 'attach' || (k.op === 'hold' && clock.u < k.to)) {
              mount = a.id + '.hand' + k.hand;
              last = k.from;
            }
            if (k.op === 'detach' && k.from > last) {
              mount = undefined;
              last = k.from;
            }
          }
      const m = mount
        ? matrix(position(ref(mount), p.offset), sample(p.rotate, clock.u, p.rot, p.ease), [
            p.scale,
            p.scale,
            p.scale,
          ])
        : transform(p);
      refs.set(p.id, m);
      refs.set(p.id + '.origin', m);
      const points = get('prop', p.asset).sockets ?? {};
      for (const [key, v] of Object.entries(points))
        refs.set(p.id + '.' + key, m.clone().multiply(matrix(v, zero)));
    }
  };
  place();
  // Movement and IK use an explicit evaluation order, independent of frame history.
  for (const pass of ['move', 'arm', 'eyes']) {
    for (const av of actors) {
      const { actor: a, pose } = av;
      for (const k of a.actions) {
        const u = (clock.u - k.from) / (k.to - k.from);
        if (u < 0 || k.op === 'hold' || k.op === 'attach' || k.op === 'detach') continue;
        const point = add(target(k.target), k.offset);
        if (k.op === 'move') {
          if (pass === 'move') {
            av.world.setPosition(...lerp(position(av.world), point, smooth(u) * k.weight));
            jointsOf(av, refs);
          }
          continue;
        }
        if (u > 1) continue;
        const w = k.weight * (k.ramp ? smooth(Math.min(u, 1 - u) / k.ramp) : 1);
        const turn = (j: Joint, v: V) => {
          pose.angles[j] = lerp(pose.angles[j] ?? zero, v, w);
        };
        const joint = (j: string) => ref(a.id + '.' + j);
        if (k.op === 'lookAt' && pass === 'eyes') {
          const v = vector(point)
            .applyMatrix4(joint('chest').clone().invert())
            .sub(vector(links.head[1]));
          const yaw = Math.atan2(v.x, v.z),
            pitch = -Math.atan2(v.y, Math.hypot(v.x, v.z));
          turn('head', [clamp(pitch, -0.57, 0.63), clamp(yaw, -1.24, 1.24), 0]);
          pose.gaze = lerp(pose.gaze ?? zero, [clamp(yaw, -1, 1), clamp(-pitch, -1, 1), 0], w);
        }
        if ((k.op === 'reach' || k.op === 'interact') && pass === 'arm') {
          const arm: Joint = k.hand === 'L' ? 'armL' : 'armR',
            fore: Joint = k.hand === 'L' ? 'foreL' : 'foreR';
          const v = vector(point)
            .applyMatrix4(joint('chest').clone().invert())
            .sub(vector(links[arm][1]));
          const bend = Math.acos(clamp(v.length() / 0.58, 0.025, 1)),
            down = new Vector3(0, -1, 0);
          const side = new Vector3(k.hand === 'L' ? 1 : -1, -1, -0.25).projectOnPlane(v).normalize();
          const upper = v
            .clone()
            .normalize()
            .multiplyScalar(Math.cos(bend))
            .addScaledVector(side, Math.sin(bend));
          const q = new Quaternion().setFromUnitVectors(down, upper);
          const lower = v
            .normalize()
            .multiplyScalar(Math.cos(bend))
            .addScaledVector(side, -Math.sin(bend))
            .applyQuaternion(q.clone().invert());
          turn(arm, euler(q));
          turn(fore, euler(new Quaternion().setFromUnitVectors(down, lower)));
        }
        jointsOf(av, refs);
      }
    }
    place();
  }
  return { refs, actors, target, ref, room, area: env.area };
}
export type State = ReturnType<typeof evaluate>;
