import fs from 'node:fs';
import { checkModel } from '../../harness/check';
import { Story, Words, type Scene } from '../../contracts/schema';
import type { Category, Params } from '../../contracts/api';
import { compile, clock } from '../timeline';
import { get, registry } from '../registry';
import { local, source, probe } from '../audio';
import { evaluate } from '../animation';
import { lens } from '../camera';
export function read(file: string) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (e) {
    throw Error(file + ' ' + String(e));
  }
}
function asset(cat: Category, id: string, params: Params = {}, supports: string[] = []) {
  get(cat, id);
  const m = registry.byId.get(id)!;
  for (const req of m.requires) if (!supports.includes(req)) throw Error(id + ' requires ' + req);
  for (const [k, v] of Object.entries(params)) {
    const type = m.parameters[k];
    if (
      !type ||
      (type === 'color'
        ? !/^#[a-f0-9]{6}$/i.test(String(v))
        : type === 'vector'
          ? !Array.isArray(v)
          : typeof v !== type)
    )
      throw Error(id + ' invalid parameter ' + k + ' expected ' + (type ?? 'registered option'));
  }
  const d = get(cat, id);
  if (typeof d === 'object' && 'model' in d && typeof d.model === 'string') {
    local(d.model);
    checkModel(d.model, cat === 'character');
  }
}
function sceneCheck(s: Scene) {
  const keys = new Set<string>(['env']);
  const cap = [s.env, s.light.preset];
  asset('environment', s.env, s.params, cap);
  asset('camera', s.camera.preset, s.camera.params, cap);
  asset('light', s.light.preset, s.light.params, cap);
  if (s.transition) asset('transition', s.transition.id, s.transition.params, cap);
  for (const e of s.effects) asset('effect', e.id, e.params, cap);
  for (const p of [...s.actors, ...s.props]) {
    if (keys.has(p.id)) throw Error('duplicate object ' + p.id);
    keys.add(p.id);
  }
  for (const a of s.actors) {
    asset('rig', a.rig);
    asset('character', a.asset, a.params, [a.rig]);
    if (a.variant) asset('variant', a.variant, {}, [a.asset]);
    for (const k of a.tracks) {
      asset('animation', k.clip, k.params, [a.rig]);
      if (k.fade > 0.5) throw Error('fade > 0.5 for ' + k.clip);
    }
    for (const k of [...a.tracks, ...a.actions])
      if (k.to <= k.from) throw Error(a.id + ' reversed action or clip interval');
    for (const [i, k] of a.actions.entries()) {
      if (['hold', 'detach', 'attach'].includes(k.op) && !s.props.some((p) => p.id === k.target))
        throw Error(a.id + ' expected prop for ' + k.op);
      const channel = (o: typeof k) =>
        ['reach', 'interact'].includes(o.op)
          ? 'arm' + o.hand
          : ['hold', 'attach', 'detach'].includes(o.op)
            ? o.op + o.hand
            : o.op;
      if (
        a.actions
          .slice(0, i)
          .some(
            (b) =>
              channel(b) === channel(k) &&
              Math.max(b.from, k.from) < Math.min(b.to, k.to) &&
              !['attach', 'detach'].includes(k.op),
          )
      )
        throw Error(a.id + ' overlapping ' + channel(k));
    }
  }
  for (const p of s.props) {
    asset('prop', p.asset, p.params, cap);
    const owners = s.actors.flatMap((a) =>
      a.actions
        .filter((k) => k.target === p.id && (k.op === 'attach' || k.op === 'hold'))
        .map((k) => ({
          from: k.from,
          to:
            k.op === 'hold'
              ? k.to
              : Math.min(
                  1,
                  ...a.actions
                    .filter((x) => x.op === 'detach' && x.target === p.id && x.from >= k.from)
                    .map((x) => x.from),
                ),
        })),
    );
    if (
      owners.some((v, i) =>
        owners.slice(i + 1).some((w) => Math.max(v.from, w.from) < Math.min(v.to, w.to)),
      )
    )
      throw Error('conflicting attachments for ' + p.id);
  }
  const curves = [
    s.camera.path,
    s.camera.aim,
    s.camera.rotation,
    s.camera.fov,
    s.light.power,
    ...s.actors.map((a) => a.expression),
    ...s.props.map((a) => a.value),
    ...[...s.actors, ...s.props].flatMap((o) => [o.move, o.rotate]),
  ];
  for (const curve of curves)
    if (Array.isArray(curve))
      for (let i = 1; i < curve.length; i++)
        if (curve[i][0] <= curve[i - 1][0]) throw Error('keyframes must increase');
  for (const [name, curve, min, max] of [
    ['fov', s.camera.fov, 8, 130],
    ['power', s.light.power, 0, 20],
  ] as const)
    for (const v of typeof curve === 'number' ? [curve] : curve.map((k) => k[1]))
      if (v < min || v > max) throw Error('invalid ' + name);
}
export function validate(input: unknown) {
  const result = Story.safeParse(input);
  if (!result.success)
    throw Error(
      result.error.issues
        .slice(0, 4)
        .map((e) => e.path.join('.') + ' ' + e.message)
        .join('\n'),
    );
  const film = result.data;
  const words = film.words
    ? Words.parse(typeof film.words === 'string' ? read(local(film.words)) : film.words)
    : [];
  const p = compile(film, words, film.narration ? probe(source(film.narration)) : undefined);
  for (const e of film.audio) {
    probe(source(e.asset));
    if (e.at >= p.frames / film.fps) throw Error(e.asset + ' starts after end');
    if (e.speaker && !film.scenes.some((s) => s.actors.some((a) => a.id === e.speaker)))
      throw Error('unknown speaker ' + e.speaker);
  }
  for (const seg of p.timeline) {
    const s = seg.scene;
    if (film.scenes.filter((x) => x.id === s.id).length > 1) throw Error('duplicate scene ' + s.id);
    try {
      sceneCheck(s);
      for (const i of [0, Math.floor(seg.frames / 2), seg.frames - 1]) {
        const c = clock(seg, i, p),
          state = evaluate(s, c);
        for (const a of s.actors) for (const k of a.actions) state.target(k.target);
        for (const a of s.props) if (a.attach) state.ref(a.attach);
        const view = lens(s, state, c);
        if (
          ![...view.position, ...view.target, view.fov].every(Number.isFinite) ||
          view.position.every((v, j) => Math.abs(v - view.target[j]) < 1e-5)
        )
          throw Error('invalid camera transform');
      }
    } catch (e) {
      throw Error('Scene ' + s.id + ' · ' + (e as Error).message);
    }
  }
  return p;
}
