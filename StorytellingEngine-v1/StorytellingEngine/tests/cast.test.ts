// Run from the engine root: node --import tsx --test tests/cast.test.ts
import test from 'node:test';
import assert from 'node:assert/strict';
import { validate } from '../src/core/validate';
import { clock } from '../src/timeline';
import { evaluate } from '../src/animation';
import { check } from '../harness/check';
import { castCharacters } from '../packs/characters/library';
import { castAnimations } from '../packs/animations/library';

const bases = ['actor.kai', 'actor.cast_mira', 'actor.cast_leon'];
const loops = ['anim.cast_cautious_walk', 'anim.cast_sprint'];

function run(asset: string, clip: string, extra: object = {}, track: object = {}) {
  const p = validate({
    version: 1,
    id: 't',
    scenes: [{ id: 's', seconds: 4, actors: [{ id: 'a', asset, tracks: [{ clip, ...track }], ...extra }] }],
  });
  const seg = p.timeline[0];
  return { frames: seg.frames, at: (i: number) => evaluate(seg.scene, clock(seg, i, p)) };
}

test('registered ids pass the pack contract', () => {
  assert.equal(castCharacters.length, 8);
  assert.equal(castAnimations.length, 12);
  for (const a of [...castCharacters, ...castAnimations]) check(a.meta.id);
});

test('variant keys are declared by their base', () => {
  for (const v of castCharacters.filter((a) => a.meta.category === 'variant')) {
    const base = castCharacters.find((a) => a.meta.id === v.meta.requires[0])!;
    for (const k of Object.keys(v.driver)) assert(k in base.meta.parameters, v.meta.id + ' ' + k);
  }
});

test('clips are finite and independent of evaluation order', () => {
  for (const { meta } of castAnimations) {
    const r = run(bases[1], meta.id);
    const first = JSON.stringify(r.at(61).actors[0].pose);
    r.at(119);
    r.at(0);
    assert.equal(JSON.stringify(r.at(61).actors[0].pose), first, meta.id);
    for (let i = 0; i < r.frames; i++)
      for (const m of r.at(i).refs.values()) assert(m.elements.every(Number.isFinite), meta.id);
  }
});

test('looping gaits have a continuous seam and accumulate travel', () => {
  for (const id of loops) {
    const r = run(bases[1], id, {}, { loop: true, speed: 2 });
    let last = r.at(0).target('a.footL');
    for (let i = 1; i < r.frames; i++) {
      const now = r.at(i).target('a.footL');
      assert(Math.hypot(...now.map((v, j) => v - last[j])) < 0.2, id + ' jump at frame ' + i);
      last = now;
    }
    assert(r.at(r.frames - 1).target('a')[2] > 1, id + ' travel');
  }
});

test('planted ankles drift at most 2 cm at scale 1, wrists stay within reach', () => {
  const report: Record<string, number> = {};
  for (const { meta } of castAnimations) {
    const turn = meta.id.endsWith('pivot_left') ? Math.PI / 2 : meta.id.endsWith('pivot_right') ? -Math.PI / 2 : 0;
    const keys = turn
      ? { rotate: [[0, [0, 0, 0]], [0.25, [0, 0, 0]], [0.75, [0, turn, 0]], [1, [0, turn, 0]]] }
      : {};
    for (const asset of bases) {
      const r = run(asset, meta.id, keys, loops.includes(meta.id) ? { loop: true, speed: 2 } : {});
      let worst = 0;
      for (const side of ['L', 'R']) {
        // For a pivot only the pivot foot is a declared contact.
        if (turn && side !== (turn > 0 ? 'L' : 'R')) continue;
        let anchor: number[] | undefined;
        for (let i = 0; i < r.frames; i++) {
          const s = r.at(i),
            f = s.target('a.foot' + side);
          if (f[1] > 0.0801) anchor = undefined;
          else {
            anchor ??= f;
            worst = Math.max(worst, Math.hypot(f[0] - anchor[0], f[2] - anchor[2]));
          }
          assert(f[1] > 0.079, meta.id + ' foot below floor');
          const shoulder = s.target('a.arm' + side),
            wrist = s.target('a.hand' + side);
          assert(Math.hypot(...wrist.map((v, j) => v - shoulder[j])) <= 0.5801, meta.id + ' reach');
        }
      }
      report[meta.id] = Math.max(report[meta.id] ?? 0, +(worst * 100).toFixed(2));
    }
  }
  console.log('max planted drift (cm)', report);
  for (const [id, cm] of Object.entries(report)) assert(cm <= 2, id + ' drifts ' + cm);
});

test('parameter overrides validate and bad ones are rejected', () => {
  const ok = { params: { top: '#ff00aa', outfit: 'track', accessory: false }, variant: 'look.cast_leon_shop_apron' };
  run(bases[2], 'anim.cast_stop_short', ok).at(10);
  assert.throws(() => run(bases[2], 'anim.cast_stop_short', { params: { top: 'red' } }), /parameter/);
  assert.throws(() => run(bases[1], 'anim.cast_stop_short', { variant: 'look.cast_leon_shop_apron' }), /requires/);
});
