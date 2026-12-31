import { define, type CharacterProps } from '../../../contracts/api';
import { joints } from '../../../contracts/rig';
import { M } from '../../shapes';
import { Humanoid, parameters, read, tint, torso, type Look, type Style } from './shared/body';
import { Shell } from './shared/loft';

const base: Look = {
  skin: '#8a5340',
  hair: '#17131a',
  top: '#a63c35',
  bottom: '#33405c',
  shoes: '#d8d0c2',
  accent: '#f0c35b',
  outfit: 'hoodie',
  accessory: true,
};
const outfits = ['hoodie', 'apron', 'track'] as const;
const shape = { shoulders: 1.13, waist: 1.14, slouch: 0.014 };

function Hair({ look }: { look: Look }) {
  const c = look.hair;
  return (
    <>
      <Shell
        id="leon-back"
        c={c}
        gap={2.7}
        rings={[
          [-0.075, 0.162, 0.158, -0.024, 2.3],
          [0.02, 0.196, 0.187, -0.008, 2.4],
          [0.1, 0.198, 0.19, -0.008, 2.4],
        ]}
      />
      <Shell
        id="leon-top"
        c={c}
        rings={[
          [0.098, 0.199, 0.191, -0.008, 2.4],
          [0.175, 0.182, 0.176, -0.008, 2.5],
          [0.235, 0.135, 0.138, 0.0, 2.4],
          [0.257, 0.06, 0.066, 0.008],
        ]}
      />
      {Array.from({ length: 13 }, (_, i) => {
        const x = ((i % 5) - 2) * 0.052 + (i > 9 ? 0.026 : 0),
          row = Math.floor(i / 5);
        return (
          <M
            key={i}
            p={[x, 0.232 + 0.022 * (row === 1 ? 1 : 0) - Math.abs(x) * 0.22, 0.092 - row * 0.078]}
            r={[0.35, 0, -x * 2.2 + 0.2]}
            s={[0.046, 0.032, 0.052]}
            c={i % 3 ? c : tint(c, 1.45)}
          />
        );
      })}
      {look.accessory && look.outfit === 'track' && (
        <M
          shape="ring"
          p={[0, 0.125, -0.006]}
          r={[Math.PI / 2 - 0.08, 0, 0]}
          s={[0.197, 0.192, 0.15]}
          c={look.accent}
        />
      )}
    </>
  );
}

function Torso({ look }: { look: Look }) {
  const { top, accent, outfit, accessory, bottom } = look,
    seam = tint(top, 0.66);
  return (
    <>
      <Shell id={'leon-torso-' + outfit} c={top} rings={torso(shape, 0.014)} />
      {outfit === 'hoodie' && (
        <>
          <Shell
            id="leon-hood"
            c={top}
            gap={1.5}
            rings={[
              [0.0, 0.11, 0.075, -0.095],
              [0.085, 0.175, 0.118, -0.07],
              [0.15, 0.11, 0.092, -0.046],
            ]}
          />
          <M
            shape="ring"
            p={[0, 0.098, 0.022]}
            r={[Math.PI / 2 + 0.22, 0, 0]}
            s={[0.092, 0.084, 0.12]}
            c={seam}
          />
          <M shape="round" p={[0, -0.275, 0.122]} s={[0.24, 0.13, 0.03]} c={seam} />
          <M shape="round" p={[0, -0.385, 0]} s={[0.352, 0.055, 0.26]} c={seam} />
          {accessory &&
            [-1, 1].map((d) => (
              <group key={d}>
                <M
                  shape="pill"
                  p={[0.038 * d, -0.03, 0.16]}
                  r={[-0.08, 0, 0.06 * d]}
                  s={[0.009, 0.075, 0.009]}
                  c="#f1e5cc"
                />
                <M shape="disc" p={[0.043 * d, -0.11, 0.163]} s={[0.006, 0.02, 0.006]} c={accent} />
              </group>
            ))}
        </>
      )}
      {outfit === 'apron' && (
        <>
          {[-1, 1].map((d) => (
            <group key={d}>
              <M
                shape="round"
                p={[0.045 * d, 0.07, 0.115]}
                r={[-0.25, 0.2 * d, -0.8 * d]}
                s={[0.045, 0.09, 0.014]}
                c={tint(top, 1.2)}
              />
              <M
                shape="round"
                p={[0.078 * d, 0.03, 0.146]}
                r={[-0.22, 0.1 * d, 0.14 * d]}
                s={[0.022, 0.16, 0.01]}
                c={accent}
              />
            </group>
          ))}
          <M shape="round" p={[0, -0.165, 0.156]} s={[0.215, 0.26, 0.018]} c={accent} />
          <M shape="round" p={[0, -0.345, 0.143]} s={[0.27, 0.15, 0.02]} c={accent} />
          <M shape="round" p={[0, -0.285, 0]} s={[0.345, 0.022, 0.275]} c={tint(accent, 0.66)} />
          <M shape="round" p={[0, -0.19, 0.168]} s={[0.12, 0.085, 0.008]} c={tint(accent, 0.8)} />
          {accessory && (
            <M
              shape="pill"
              p={[0.028, -0.135, 0.176]}
              r={[0, 0, -0.14]}
              s={[0.01, 0.036, 0.01]}
              c="#2a3146"
            />
          )}
        </>
      )}
      {outfit === 'track' && (
        <>
          <Shell
            id="leon-collar"
            c={top}
            gap={0.5}
            rings={[
              [0.1, 0.086, 0.078, 0.014],
              [0.162, 0.07, 0.068, 0.012],
            ]}
          />
          <M shape="round" p={[0, -0.155, 0.153]} s={[0.012, 0.43, 0.01]} c="#ece5d8" />
          {[-1, 1].map((d) => (
            <group key={d}>
              <M
                shape="round"
                p={[0.092 * d, -0.045, 0.146]}
                r={[0, 0.3 * d, -1.02 * d]}
                s={[0.024, 0.19, 0.01]}
                c={accent}
              />
              <M
                shape="round"
                p={[0.1 * d, -0.29, 0.116]}
                r={[0, 0.45 * d, 0.45 * d]}
                s={[0.01, 0.075, 0.012]}
                c={tint(bottom, 0.7)}
              />
            </group>
          ))}
          <M shape="round" p={[0, -0.39, 0]} s={[0.35, 0.05, 0.258]} c={seam} />
        </>
      )}
    </>
  );
}

function Pelvis({ look }: { look: Look }) {
  return look.outfit === 'apron' ? (
    <>
      <M shape="round" p={[0, -0.075, 0.138]} r={[-0.06, 0, 0]} s={[0.285, 0.2, 0.018]} c={look.accent} />
      <M shape="round" p={[0, -0.075, 0.151]} s={[0.006, 0.17, 0.006]} c={tint(look.accent, 0.66)} />
    </>
  ) : (
    <M
      shape="ring"
      p={[0, 0.045, 0]}
      r={[Math.PI / 2, 0, 0]}
      s={[0.168, 0.12, 0.09]}
      c={tint(look.bottom, 0.65)}
    />
  );
}

export const leonStyle: Style = {
  key: 'leon',
  ...shape,
  hips: 0.98,
  head: [
    [-0.17, 0.078, 0.052, 0.098, 2.4],
    [-0.148, 0.13, 0.102, 0.062, 2.7],
    [-0.11, 0.167, 0.14, 0.033, 2.8],
    [-0.055, 0.179, 0.168, 0.012, 2.4],
    [0.0, 0.183, 0.171, 0.002],
    [0.07, 0.189, 0.184, -0.004, 2.3],
    [0.14, 0.175, 0.17, -0.01, 2.3],
    [0.2, 0.13, 0.128, -0.012],
    [0.232, 0.055, 0.055, -0.012],
  ],
  face: { eye: 0.95, brow: 0.0115, lip: '#7c3c3c', iris: '#3f2a1e', lash: false },
  Hair,
  Torso,
  Pelvis,
  cut: (l) => ({ bareFore: l.outfit === 'apron', loose: l.outfit === 'track' ? 1.08 : 1, boot: 'shoe' }),
};

export function Leon(props: CharacterProps) {
  return <Humanoid {...props} style={leonStyle} look={read(props.params, base, outfits)} />;
}

export const actorCastLeon = define(
  'character',
  'actor.cast_leon',
  'Leon, student with a textured crop',
  'human man student hoodie apron track expressive',
  'packs/characters/library/leon.tsx',
  { View: Leon },
  { requires: ['rig.h1'], dependencies: ['rig.h1'], anchors: joints, parameters: { ...parameters } },
);
