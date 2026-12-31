import { AbsoluteFill, Composition, getInputProps, registerRoot, useCurrentFrame } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import { useLayoutEffect } from 'react';
import { PerspectiveCamera } from 'three';
import type { Clock, Driver, Category, Lens } from '../contracts/api';
import { Story } from '../contracts/schema';
import { approved } from '../packs';
import { Model } from '../src/core/Model';
function get<C extends Category>(cat: C, id: string): Driver[C] {
  const entry = approved.find((a) => a.meta.id === id && a.meta.category === cat);
  if (!entry) throw Error('Missing ' + id);
  return entry.driver as Driver[C];
}
const actor = Story.parse({
  version: 1,
  id: 'sample',
  scenes: [{ id: 'stage', actors: [{ id: 'player' }] }],
}).scenes[0].actors[0];
function Camera({ view: v }: { view: Lens }) {
  const camera = useThree((s) => s.camera) as PerspectiveCamera;
  useLayoutEffect(() => {
    camera.position.set(...v.position);
    camera.lookAt(...v.target);
    camera.fov = v.fov;
    camera.updateProjectionMatrix();
  }, [v, camera]);
  return null;
}
function Sample() {
  const frame = useCurrentFrame(),
    { id, params = {} } = getInputProps() as { id: string; params?: Clock['params'] };
  const category = approved.find((a) => a.meta.id === id)!.meta.category;
  const c: Clock = { u: frame / 59, t: frame / 30, duration: 2, quality: 'preview', params, seed: 7 };
  const pick = (cat: Category, fallback: string) => (category === cat ? id : fallback);
  const Light = get('light', pick('light', 'light.gold')),
    env = get('environment', pick('environment', 'env.roof')),
    person = get('character', pick('character', 'actor.kai'));
  const pose = get('animation', pick('animation', 'anim.breathe'))(c);
  const Fx = category === 'effect' ? get('effect', id) : null,
    prop = category === 'prop' ? get('prop', id) : null;
  const view = get('camera', pick('camera', 'cam.dolly'))(c, {
    position: [0, 1.35, prop ? 1.69 : 3.1],
    target: [0, 1.21, 0],
    fov: 45,
  });
  const transition = category === 'transition' ? get('transition', id)(c) : null;
  return (
    <AbsoluteFill>
      <ThreeCanvas width={360} height={640} flat>
        <Camera view={view} />
        <Light {...c} power={1} />
        {'model' in env ? <Model file={env.model} /> : <env.View {...c} />}
        {prop ? (
          <group position={[0, 1.21, 0]}>
            {'model' in prop ? <Model file={prop.model} /> : <prop.View {...c} value={1} />}
          </group>
        ) : (
          <group position={pose.root}>
            {'model' in person ? (
              <Model file={person.model} pose={pose} />
            ) : (
              <person.View
                {...c}
                params={category === 'variant' ? get('variant', id) : params}
                pose={pose}
                actor={actor}
              />
            )}
          </group>
        )}
        {Fx && <Fx {...c} />}
      </ThreeCanvas>
      {transition?.cover && <AbsoluteFill style={transition.cover} />}
    </AbsoluteFill>
  );
}
registerRoot(() => (
  <Composition id="Pack" component={Sample} width={360} height={640} fps={30} durationInFrames={60} />
));
