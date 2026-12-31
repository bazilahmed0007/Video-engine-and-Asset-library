import { define, type CharacterProps } from '../../../contracts/api';
import { joints } from '../../../contracts/rig';
import { M } from '../../shapes';
import { Humanoid, parameters, read, tint, torso, type Look, type Style } from './shared/body';
import { Shell } from './shared/loft';

const base: Look = {
  skin: '#c98665',
  hair: '#3a2023',
  top: '#2f6f73',
  bottom: '#28304a',
  shoes: '#6b3a32',
  accent: '#e8b45a',
  outfit: 'commuter',
  accessory: true,
};
const outfits = ['commuter', 'sleepwear', 'rain'] as const;
const shape = { shoulders: 1.01, waist: 1.04, slouch: 0 };

function Hair({ look }: { look: Look }) {
  const c = look.hair;
  return (
    <>
      {/* crown, then a jaw-length bob open across the face */}
      <Shell
        id="mira-crown"
        c={c}
        rings={[
          [0.1, 0.203, 0.198, -0.012],
          [0.165, 0.182, 0.177, -0.012],
          [0.222, 0.13, 0.127, -0.014],
          [0.254, 0.05, 0.05, -0.016],
        ]}
      />
      <Shell
        id="mira-bob"
        c={c}
        gap={2.05}
        rings={[
          [-0.15, 0.188, 0.145, -0.045],
          [-0.125, 0.217, 0.182, -0.035],
          [-0.03, 0.22, 0.196, -0.022],
          [0.1, 0.204, 0.199, -0.012],
        ]}
      />
      {[
        [-0.11, 0.142, 0.132, 0.075, 0.042, 0.55],
        [-0.035, 0.165, 0.158, 0.095, 0.043, 0.42],
        [0.075, 0.158, 0.146, 0.098, 0.038, -0.45],
        [0.142, 0.118, 0.106, 0.052, 0.04, -0.85],
      ].map(([x, y, z, w, h, r], i) => (
        <M key={i} p={[x, y, z]} r={[-0.35, x * 1.8, r]} s={[w, h, 0.034]} c={i % 2 ? c : tint(c, 1.18)} />
      ))}
      {look.accessory && look.outfit === 'sleepwear' && (
        <group position={[0, 0.14, 0.158]} rotation={[-0.45, 0, 0]}>
          {[-1, 1].map((d) => (
            <M key={d} p={[0.058 * d, 0, 0]} s={[0.069, 0.043, 0.024]} c={look.accent} />
          ))}
          <M s={[0.04, 0.02, 0.02]} c={look.accent} />
        </group>
      )}
      {look.accessory &&
        look.outfit === 'commuter' &&
        [-1, 1].map((d) => (
          <M key={d} p={[0.214 * d, -0.066, 0.008]} s={[0.012, 0.012, 0.012]} c={look.accent} />
        ))}
    </>
  );
}

function Torso({ look }: { look: Look }) {
  const { top, accent, outfit, accessory } = look,
    seam = tint(top, 0.66);
  return (
    <>
      <Shell
        id={'mira-torso-' + outfit}
        c={top}
        rings={torso(shape, outfit === 'sleepwear' ? 0.006 : 0.012)}
      />
      {outfit === 'commuter' && (
        <>
          {[-1, 1].map((d) => (
            <M
              key={d}
              shape="round"
              p={[0.05 * d, 0.045, 0.128]}
              r={[-0.18, 0.2 * d, -0.6 * d]}
              s={[0.062, 0.135, 0.018]}
              c={seam}
            />
          ))}
          {[-0.09, -0.18, -0.27].map((y) => (
            <M key={y} p={[0.022, y, y < -0.22 ? 0.129 : 0.147]} s={[0.013, 0.013, 0.008]} c={accent} />
          ))}
          <M shape="round" p={[-0.008, -0.2, 0.134]} s={[0.008, 0.29, 0.012]} c={seam} />
          <M shape="round" p={[0, -0.305, 0]} s={[0.315, 0.04, 0.245]} c={seam} />
          {accessory && (
            <>
              <M shape="round" p={[0, -0.13, 0.156]} r={[0, 0, 0.72]} s={[0.026, 0.5, 0.012]} c="#5a3428" />
              <M shape="round" p={[0.215, -0.39, 0.055]} s={[0.07, 0.15, 0.17]} c="#80492f" />
              <M p={[0.252, -0.38, 0.055]} s={[0.007, 0.013, 0.013]} c={accent} />
            </>
          )}
        </>
      )}
      {outfit === 'sleepwear' && (
        <>
          {[-1, 1].map((d) => (
            <M
              key={d}
              shape="round"
              p={[0.048 * d, 0.055, 0.12]}
              r={[-0.2, 0.2 * d, -0.75 * d]}
              s={[0.044, 0.11, 0.016]}
              c={accent}
            />
          ))}
          <M shape="round" p={[0, -0.19, 0.14]} s={[0.012, 0.34, 0.01]} c={accent} />
          {[-0.07, -0.16, -0.25].map((y) => (
            <M key={y} p={[0, y, y < -0.22 ? 0.138 : 0.15]} s={[0.011, 0.011, 0.007]} c="#fff1d8" />
          ))}
          <M shape="round" p={[0.092, -0.1, 0.132]} r={[0, 0.3, 0]} s={[0.07, 0.008, 0.012]} c={accent} />
        </>
      )}
      {outfit === 'rain' && (
        <>
          <Shell
            id="mira-hood"
            c={top}
            gap={1.7}
            rings={[
              [0.0, 0.095, 0.07, -0.105],
              [0.075, 0.16, 0.11, -0.085],
              [0.165, 0.12, 0.1, -0.062],
            ]}
          />
          <M shape="round" p={[0, -0.17, 0.146]} s={[0.013, 0.39, 0.012]} c={accent} />
          <M shape="round" p={[0, 0.022, 0.146]} s={[0.022, 0.035, 0.014]} c={accent} />
          {[-1, 1].map((d) => (
            <group key={d}>
              <M
                shape="round"
                p={[0.092 * d, -0.23, 0.132]}
                r={[0, 0.35 * d, 0.3 * d]}
                s={[0.075, 0.015, 0.014]}
                c={seam}
              />
              {accessory && (
                <M shape="pill" p={[0.032 * d, -0.015, 0.152]} s={[0.007, 0.062, 0.007]} c="#f3ead8" />
              )}
            </group>
          ))}
        </>
      )}
    </>
  );
}

/** Coat and shell hems stop above the thigh pivot travel to limit clipping. */
function Pelvis({ look }: { look: Look }) {
  if (look.outfit === 'sleepwear')
    return (
      <M shape="ring" p={[0, 0.058, 0]} r={[Math.PI / 2, 0, 0]} s={[0.147, 0.108, 0.08]} c={look.accent} />
    );
  return (
    <Shell
      id={'mira-hem-' + look.outfit}
      c={look.top}
      gap={look.outfit === 'commuter' ? 0.55 : 0.12}
      rings={[
        [-0.14, 0.2, 0.146, -0.004, 2.3],
        [-0.02, 0.19, 0.136, -0.004, 2.4],
        [0.09, 0.162, 0.125, 0, 2.5],
      ]}
    />
  );
}

export const miraStyle: Style = {
  key: 'mira',
  ...shape,
  hips: 1.02,
  head: [
    [-0.172, 0.052, 0.048, 0.098],
    [-0.15, 0.1, 0.098, 0.064],
    [-0.11, 0.142, 0.14, 0.033],
    [-0.055, 0.176, 0.169, 0.012],
    [0.0, 0.184, 0.172, 0.002],
    [0.06, 0.188, 0.182, -0.004],
    [0.13, 0.172, 0.168, -0.01],
    [0.19, 0.13, 0.128, -0.012],
    [0.23, 0.055, 0.055, -0.012],
  ],
  face: { eye: 1.05, brow: 0.0075, lip: '#a9505a', iris: '#5b3425', lash: true },
  Hair,
  Torso,
  Pelvis,
  cut: (l) =>
    l.outfit === 'sleepwear'
      ? { loose: 1.14, boot: 'slipper' }
      : { boot: l.outfit === 'rain' ? 'boot' : 'shoe' },
};

export function Mira(props: CharacterProps) {
  return <Humanoid {...props} style={miraStyle} look={read(props.params, base, outfits)} />;
}

export const actorCastMira = define(
  'character',
  'actor.cast_mira',
  'Mira, commuter with a dark jaw-length bob',
  'human woman commuter coat sleepwear rain expressive',
  'packs/characters/library/mira.tsx',
  { View: Mira },
  { requires: ['rig.h1'], dependencies: ['rig.h1'], anchors: joints, parameters: { ...parameters } },
);
