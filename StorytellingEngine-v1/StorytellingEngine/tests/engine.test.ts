import test from 'node:test';
import assert from 'node:assert/strict';
import { read, validate } from '../src/core/validate';
import { Index, registry } from '../src/registry';
import { compile, clock } from '../src/timeline';
import { evaluate, position } from '../src/animation';
import { lens } from '../src/camera';
import { Story, Words } from '../contracts/schema';
import { sample, rand } from '../contracts/math';
import { check } from '../harness/check';
import { local, probe, mix } from '../src/audio';
const demo = (key = 'night') => read('videos/' + key + '.json');
const two = {
  version: 1,
  id: 'two',
  scenes: [
    { id: 'first', weight: 1 },
    { id: 'next', weight: 2, transition: { id: 'carry', seconds: 0.2 } },
  ],
};
test('pack metadata, references and repeatable drivers', () => check());
test('registry rejects duplicate IDs, cycles and missing dependencies', () => {
  const m = registry.list[0];
  assert.throws(() => new Index([m, m]), /duplicate/);
  assert.throws(() => new Index([{ ...m, dependencies: ['bad'] }]), /missing/);
  assert.throws(() => new Index([{ ...m, dependencies: [m.id] }]), /cycle/);
});
test('search by exact ID, tag, category and compatibility', () => {
  assert.equal(registry.search(['actor.kai'])[0].id, 'actor.kai');
  assert.equal(registry.search(['walk'], 'animation', ['rig.h1'])[0].id, 'anim.stride');
  assert.equal(registry.search(['walk'], 'animation', ['bad']).length, 0);
  assert(!registry.search(['dragon']).length);
});
test('frame and narration agreement for both examples', () => {
  for (const k of ['night', 'dawn']) {
    const p = validate(demo(k));
    assert.equal(p.frames, 120);
    assert.equal(p.words.length, 7);
    assert.equal(p.timeline[0].frames, 120);
  }
});
test('cached FFmpeg mix and measured duration', () => {
  const p = validate(demo('dawn'));
  const file = mix(p)!;
  assert.equal(mix(p), file);
  assert.equal(probe(local(file)), 4);
});
test('weighted durations, word locks and mixed fixed timing', () => {
  const f = Story.parse(two);
  assert.deepEqual(
    compile(f, [], 3).timeline.map((s) => s.frames),
    [30, 60],
  );
  const w = Words.parse([{ text: 'hello', startMs: 0, endMs: 650 }]);
  f.scenes[0].endWord = 0;
  assert.deepEqual(
    compile(f, w, 3).timeline.map((s) => s.frames),
    [20, 70],
  );
  delete f.scenes[0].endWord;
  f.scenes[0].seconds = 0.4;
  assert.equal(compile(f, [], 3).timeline[1].start, 12);
});
test('frame independent motion with no accumulated pose drift', () => {
  const p = validate(demo('dawn')),
    seg = p.timeline[0];
  const run = (i: number) => {
    const c = clock(seg, i, p),
      state = evaluate(seg.scene, c);
    return [
      state.target('kai.eyes'),
      state.target('wing'),
      lens(seg.scene, state, c),
      state.actors[0].pose,
    ];
  };
  const first = run(55);
  assert.notDeepEqual(run(7), first);
  run(103);
  assert.deepEqual(run(55), first);
  assert.equal(rand(5, 6), rand(5, 6));
});
test('palm attachment lands continuously and follows hand', () => {
  const p = validate(demo('dawn')),
    seg = p.timeline[0],
    frame = (i: number) => evaluate(seg.scene, clock(seg, i, p));
  const s = frame(112);
  assert.deepEqual(s.target('wing'), position(s.ref('kai.handL'), seg.scene.props[0].offset));
  assert(
    Math.hypot(
      ...frame(102)
        .target('wing')
        .map((v, i) => v - frame(103).target('wing')[i]),
    ) < 0.02,
  );
});
test('two actors, reaching a second character with IK, POV mount and gaze', () => {
  const p = validate({
    version: 1,
    id: 'duo',
    scenes: [
      {
        id: 'intro',
        seconds: 2,
        camera: { mount: 'a.eyes', path: [[0, [0, 0, 0.08]]], look: 'b.eyes' },
        actors: [
          {
            id: 'a',
            actions: [
              { op: 'lookAt', target: 'b.eyes' },
              { op: 'interact', target: 'b.handL', hand: 'L' },
            ],
          },
          { id: 'b', at: [0, 0.2, 0.24] },
        ],
      },
    ],
  });
  const seg = p.timeline[0],
    c = clock(seg, 29, p),
    s = evaluate(seg.scene, c);
  assert(Math.hypot(...s.target('a.handL').map((v, i) => v - s.target('b.handL')[i])) < 0.001);
  assert.deepEqual(lens(seg.scene, s, c).target, s.target('b.eyes'));
});
test('looped stride accumulates root travel', () => {
  const p = validate({
    version: 1,
    id: 'walk',
    scenes: [
      {
        id: 'room',
        seconds: 3,
        actors: [{ id: 'k', tracks: [{ clip: 'anim.stride', loop: true, speed: 2 }] }],
      },
    ],
  });
  const seg = p.timeline[0];
  assert.equal(evaluate(seg.scene, clock(seg, 89, p)).target('k')[2], 2.56);
});
test('Hermite paths preserve interior key and velocity', () => {
  const f = (x: number) =>
    sample(
      [
        [0, [0, 0, 0]],
        [0.3, [1, 2, 3]],
        [1, [3, 4, 5]],
      ],
      x,
      undefined,
      'spline',
    )[0];
  assert.equal(f(0.3), 1);
  assert(Math.abs(f(0.3) - f(0.29999) - (f(0.30001) - f(0.3))) < 1e-7);
});
test('malformed JSON and local-only file boundaries', () => {
  assert.throws(() => read('README.md'), /README.md/);
  assert.throws(() => local('../package.json'), /unsafe/);
  assert.throws(() => local('audio/missing.wav'), /Missing/);
});
test('missing or conflicting scene lengths', () => {
  assert.throws(() => validate(two), /seconds/);
  assert.throws(
    () => compile(Story.parse({ ...two, scenes: [{ id: 'a', seconds: 3 }] }), [], 1),
    /conflict/,
  );
});
const broken: [string, (f: ReturnType<typeof demo>) => void, RegExp][] = [
  ['unknown scene field', (f) => (f.scenes[0].eval = 'anything'), /Unrecognized/],
  ['invalid vector', (f) => (f.scenes[0].actors[0].at = [1, 2]), /at/],
  ['invalid scale', (f) => (f.scenes[0].props[0].scale = -2), /scale/],
  ['missing prop', (f) => (f.scenes[0].props[0].asset = 'prop.unknown'), /prop.unknown/],
  ['unknown pose', (f) => (f.scenes[0].actors[0].tracks[0].clip = 'anim.unknown'), /anim.unknown/],
  ['bad rig', (f) => (f.scenes[0].actors[0].rig = 'rig.quad'), /rig.quad/],
  ['missing camera target', (f) => (f.scenes[0].camera.look = 'nobody.eyes'), /nobody.eyes/],
  [
    'overlapping gaze',
    (f) => (f.scenes[0].actors[0].actions = Array(2).fill({ op: 'lookAt', target: 'visitor' })),
    /overlapping/,
  ],
  ['unsorted keys', (f) => f.scenes[0].camera.path.reverse(), /increase/],
  ['unsafe audio', (f) => (f.narration = '../evil'), /narration/],
  ['unknown audio', (f) => (f.narration = 'audio.none'), /audio.none/],
  ['caption outside timeline', (f) => (f.words = [{ text: 'A', startMs: 0, endMs: 9000 }]), /Caption/],
  ['unsupported params', (f) => (f.scenes[0].params = { nobody: 3 }), /parameter/],
  ['duplicate object', (f) => (f.scenes[0].props[0].id = 'kai'), /duplicate/],
];
for (const [name, mutate, error] of broken)
  test(name, () => {
    const f = demo();
    mutate(f);
    assert.throws(() => validate(f), error);
  });
test('two scenes, fade centered on boundary and different mounts', () => {
  const p = validate(demo('exchange'));
  assert.deepEqual(
    p.timeline.map((x) => x.start),
    [0, 30],
  );
  assert.equal(p.frames, 60);
});
test('hold and release ownership is exclusive', () => {
  const scene = {
    id: 'set',
    seconds: 2,
    props: [{ id: 'bug', asset: 'prop.monarch', at: [1, 1, 1] }],
    actors: [{ id: 'a', actions: [{ op: 'hold', target: 'bug', from: 0.25, to: 0.75 }] }],
  };
  const input = { version: 1, id: 'sample', scenes: [scene] };
  const p = validate(input),
    seg = p.timeline[0],
    s = evaluate(seg.scene, clock(seg, 30, p));
  assert.deepEqual(s.target('bug'), s.target('a.handR'));
  assert.deepEqual(evaluate(seg.scene, clock(seg, 55, p)).target('bug'), [1, 1, 1]);
  scene.actors.push({ id: 'b', actions: [{ op: 'hold', target: 'bug', from: 0.54, to: 1 }] });
  assert.throws(() => validate(input), /conflicting attachments/);
});
test('reject duplicate scene ids and invalid FOV', () => {
  assert.throws(
    () =>
      validate({
        ...two,
        scenes: [
          { id: 'dup', seconds: 1 },
          { id: 'dup', seconds: 1 },
        ],
      }),
    /duplicate scene/,
  );
  assert.throws(
    () => validate({ ...two, scenes: [{ id: 'test', seconds: 1, camera: { fov: 179 } }] }),
    /fov/,
  );
});
