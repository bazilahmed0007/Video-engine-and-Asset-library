import React, { useLayoutEffect } from 'react';
import { PerspectiveCamera } from 'three';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import { AbsoluteFill, Html5Audio, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { type Plan, clock } from '../timeline';
import { get } from '../registry';
import { evaluate } from '../animation';
import { lens, join } from '../camera';
import { Model } from './Model';
import { Captions } from '../captions';
import { scalar } from '../../contracts/math';
import type { Lens } from '../../contracts/api';
function Viewfinder({ view }: { view: Lens }) {
  const camera = useThree((s) => s.camera) as PerspectiveCamera;
  useLayoutEffect(() => {
    camera.position.set(...view.position);
    camera.up.set(0, 1, 0);
    camera.lookAt(...view.target);
    if (view.rotation) {
      camera.rotateY(view.rotation[1]);
      camera.rotateX(view.rotation[0]);
      camera.rotateZ(view.rotation[2]);
    }
    camera.fov = view.fov;
    camera.near = 0.022;
    camera.far = 100;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  }, [camera, view]);
  return null;
}
export function Stage({ plan }: { plan: Plan }) {
  const f = useCurrentFrame(),
    { width, height, fps } = useVideoConfig();
  const { timeline, quality } = plan;
  const i = timeline.findIndex((s) => f >= s.start && f < s.start + s.frames),
    seg = timeline[i],
    s = seg.scene,
    c = clock(seg, f - seg.start, plan);
  const state = evaluate(s, c),
    env = get('environment', s.env),
    Light = get('light', s.light.preset);
  let view = lens(s, state, c),
    cover: React.CSSProperties | undefined;
  for (const j of [i, i + 1]) {
    const tr = timeline[j]?.scene.transition;
    if (!tr) continue;
    const time = (f - timeline[j].start) / fps,
      u = time / tr.seconds + (tr.id === 'carry' ? 0 : 0.5);
    if (u < 0 || u > 1) continue;
    const out = get('transition', tr.id)({ ...c, u, t: time, duration: tr.seconds, params: tr.params });
    cover = out.cover;
    if (out.continuity !== undefined) {
      const prev = timeline[j - 1],
        p = clock(prev, prev.frames - 1, plan);
      view = join(lens(prev.scene, evaluate(prev.scene, p), p), view, out.continuity);
    }
  }
  const fog = s.light.fog;
  return (
    <AbsoluteFill style={{ backgroundColor: '#100d22' }}>
      <ThreeCanvas
        width={width}
        height={height}
        shadows={quality === 'final'}
        dpr={1}
        flat
        gl={{ antialias: quality === 'final', preserveDrawingBuffer: true }}
      >
        <Viewfinder view={view} />
        {fog && <fogExp2 attach="fog" args={fog} />}
        <Light
          {...c}
          params={s.light.params}
          power={scalar(s.light.power, c.u)}
          temperature={s.light.temperature}
        />
        <group position={s.origin} rotation={[0, s.yaw, 0]} scale={s.size}>
          {'model' in env ? <Model file={env.model} /> : <env.View {...c} />}
          {s.effects.map((e, k) => {
            const Fx = get('effect', e.id);
            return <Fx key={k} {...c} params={e.params} />;
          })}
        </group>
        {state.actors.map(({ actor: a, pose, world }) => {
          const d = get('character', a.asset);
          const params = { ...(a.variant ? get('variant', a.variant) : {}), ...a.params };
          return (
            <group key={a.id} matrix={world} matrixAutoUpdate={false}>
              {'model' in d ? (
                <Model file={d.model} pose={pose} />
              ) : (
                <d.View {...c} actor={a} pose={pose} params={params} />
              )}
            </group>
          );
        })}
        {s.props.map((p) => {
          const d = get('prop', p.asset);
          return (
            <group key={p.id} matrix={state.ref(p.id)} matrixAutoUpdate={false}>
              {'model' in d ? (
                <Model file={d.model} />
              ) : (
                <d.View {...c} params={p.params} value={scalar(p.value, c.u)} />
              )}
            </group>
          );
        })}
      </ThreeCanvas>
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(ellipse at 50% 43%, transparent 34%, rgba(12,4,22,.11) 65%, rgba(10,4,21,.51) 112%),linear-gradient(transparent 59%,rgba(11,5,25,.24))',
        }}
      />
      {cover && <AbsoluteFill style={cover} />}
      <Captions plan={plan} />
      {plan.sound && <Html5Audio src={staticFile(plan.sound)} />}
    </AbsoluteFill>
  );
}
