import React from 'react';
import * as T from 'three';
import type { CharacterProps, Params, V } from '../../../../contracts/api';
import { links, type Joint } from '../../../../contracts/rig';
import { zero } from '../../../../contracts/math';
import { M } from '../../../shapes';
import { Shell, type Ring } from './loft';
import { Face, type FaceShape } from './face';

export type Look = {
  skin: string;
  hair: string;
  top: string;
  bottom: string;
  shoes: string;
  accent: string;
  outfit: string;
  accessory: boolean;
};

export type Style = {
  key: string;
  shoulders: number; // width multipliers on the common shell
  waist: number;
  hips: number;
  slouch: number; // metres of upper-chest contour offset; sockets never move
  head: Ring[];
  face: FaceShape;
  Hair: React.ComponentType<{ look: Look }>;
  Torso: React.ComponentType<{ look: Look }>;
  Pelvis?: React.ComponentType<{ look: Look }>;
  /** sleeve and trouser choices per outfit */
  cut: (look: Look) => { bareFore?: boolean; loose?: number; boot?: 'shoe' | 'slipper' | 'boot' };
};

const HEX = /^#[0-9a-fA-F]{6}$/;
/** Bounds every declared parameter and falls back to the base default. */
export function read(params: Params, base: Look, outfits: readonly string[]): Look {
  const c = (k: 'skin' | 'hair' | 'top' | 'bottom' | 'shoes' | 'accent') =>
    typeof params[k] === 'string' && HEX.test(params[k] as string) ? (params[k] as string) : base[k];
  return {
    skin: c('skin'),
    hair: c('hair'),
    top: c('top'),
    bottom: c('bottom'),
    shoes: c('shoes'),
    accent: c('accent'),
    outfit: outfits.includes(String(params.outfit)) ? String(params.outfit) : base.outfit,
    accessory: typeof params.accessory === 'boolean' ? params.accessory : base.accessory,
  };
}
export const parameters = {
  skin: 'color',
  hair: 'color',
  top: 'color',
  bottom: 'color',
  shoes: 'color',
  accent: 'color',
  outfit: 'string',
  accessory: 'boolean',
} as const;

export const tint = (hex: string, k: number) => '#' + new T.Color(hex).multiplyScalar(k).getHexString();

/** Chest-frame shell from waist to collar, shared by every top. */
export function torso(s: { shoulders: number; waist: number; slouch: number }, puff = 0): Ring[] {
  const { shoulders: w, waist: q, slouch: l } = s,
    p = puff;
  return [
    [-0.415, 0.158 * q + p, 0.112 + p, 0, 2.5],
    [-0.31, 0.146 * q + p, 0.107 + p, 0, 2.4],
    [-0.17, 0.174 * w + p, 0.128 + p, l * 0.3, 2.4],
    [-0.07, 0.202 * w + p, 0.132 + p, l * 0.6, 2.5],
    [0.035, 0.224 * w + p, 0.113 + p, l, 2.6],
    [0.082, 0.19 * w + p, 0.096 + p, l, 2.3],
    [0.108, 0.105 + p, 0.078 + p, l],
    [0.122, 0.07 + p * 0.5, 0.062 + p * 0.5, l],
  ];
}

export function Humanoid({ pose, style, look }: CharacterProps & { style: Style; look: Look }) {
  const a = (j: Joint): V => pose.angles[j] ?? zero;
  const { skin, top, bottom, shoes, hair } = look,
    cut = style.cut(look),
    loose = (cut.loose ?? 1) * 1.2,
    shade = tint(skin, 0.68),
    { Hair, Torso, Pelvis } = style,
    hp = style.hips;
  return (
    <group position={links.hips[1]} rotation={a('hips')}>
      <Shell
        id={style.key + 'pelvis'}
        c={bottom}
        rings={[
          [-0.115, 0.075, 0.065],
          [-0.075, 0.165 * hp, 0.108, -0.008, 2.3],
          [0.0, 0.176 * hp, 0.122, -0.006, 2.4],
          [0.07, 0.158 * style.waist, 0.11, 0, 2.5],
        ]}
      />
      {Pelvis && <Pelvis look={look} />}
      {(['L', 'R'] as const).map((l) => (
        <group key={l} position={links[`thigh${l}`][1]} rotation={a(`thigh${l}`)}>
          <Shell
            id={'thigh' + loose}
            c={bottom}
            rings={[
              [-0.415, 0.058 * loose, 0.06 * loose],
              [-0.33, 0.062 * loose, 0.064 * loose],
              [-0.16, 0.078 * loose, 0.087 * loose],
              [0.0, 0.09, 0.098],
              [0.055, 0.052, 0.058],
            ]}
          />
          <group position={links[`shin${l}`][1]} rotation={a(`shin${l}`)}>
            <M s={[0.06 * loose, 0.064 * loose, 0.064 * loose]} c={bottom} />
            <Shell
              id={'shin' + loose}
              c={bottom}
              rings={[
                [-0.362, 0.05 * loose, 0.054 * loose],
                [-0.29, 0.048 * loose, 0.053 * loose],
                [-0.14, 0.066 * loose, 0.072 * loose, -0.009],
                [-0.02, 0.06 * loose, 0.064 * loose],
                [0.03, 0.045, 0.048],
              ]}
            />
            <M
              shape="ring"
              p={[0, -0.355, 0]}
              r={[Math.PI / 2, 0, 0]}
              s={[0.048 * loose, 0.052 * loose, 0.05]}
              c={tint(bottom, 0.72)}
            />
            <group position={links[`foot${l}`][1]} rotation={a(`foot${l}`)}>
              {cut.boot === 'boot' && (
                <Shell
                  id="bootleg"
                  c={shoes}
                  rings={[
                    [-0.02, 0.064, 0.07],
                    [0.15, 0.072, 0.078],
                  ]}
                />
              )}
              {/* sole bottom is y = -.08 so ankle height matches the floor */}
              <group position={[0, -0.08, 0.04]}>
                <Shell
                  id="sole"
                  c={cut.boot === 'slipper' ? tint(shoes, 0.6) : '#e7ddcc'}
                  rings={[
                    [0, 0.07, 0.132, 0, 2.7],
                    [0.008, 0.078, 0.142, 0, 2.7],
                    [0.03, 0.076, 0.139, 0, 2.7],
                  ]}
                />
                <Shell
                  id="upper"
                  c={shoes}
                  rings={[
                    [0.028, 0.074, 0.137, 0, 2.5],
                    [0.062, 0.071, 0.128, -0.004, 2.3],
                    [0.092, 0.06, 0.088, -0.032],
                    [0.116, 0.052, 0.058, -0.042],
                  ]}
                />
                {cut.boot === 'shoe' &&
                  [0, 1, 2].map((i) => (
                    <M
                      key={i}
                      shape="round"
                      p={[0, 0.096 - i * 0.011, 0.028 + i * 0.027]}
                      s={[0.052, 0.008, 0.011]}
                      c={look.accent}
                    />
                  ))}
              </group>
            </group>
          </group>
        </group>
      ))}
      <group position={links.chest[1]} rotation={a('chest')}>
        <Shell
          id="neck"
          c={skin}
          rings={[
            [0.08, 0.063, 0.058],
            [0.16, 0.052, 0.052],
            [0.26, 0.055, 0.058],
          ]}
        />
        <Torso look={look} />
        {(['L', 'R'] as const).map((l) => (
          <group key={l} position={links[`arm${l}`][1]} rotation={a(`arm${l}`)}>
            <Shell
              id={'upperarm' + loose}
              c={top}
              rings={[
                [-0.305, 0.047 * loose, 0.049 * loose],
                [-0.2, 0.052 * loose, 0.056 * loose],
                [-0.06, 0.064 * loose, 0.069 * loose],
                [0.012, 0.063, 0.068],
                [0.047, 0.035, 0.042],
              ]}
            />
            <group position={links[`fore${l}`][1]} rotation={a(`fore${l}`)}>
              <M s={[0.047 * loose, 0.05 * loose, 0.049 * loose]} c={cut.bareFore ? skin : top} />
              <Shell
                id={'forearm' + loose + cut.bareFore}
                c={cut.bareFore ? skin : top}
                rings={
                  cut.bareFore
                    ? [
                        [-0.29, 0.029, 0.025],
                        [-0.2, 0.037, 0.037],
                        [-0.07, 0.047, 0.049],
                        [0.012, 0.044, 0.046],
                      ]
                    : [
                        [-0.268, 0.043, 0.042],
                        [-0.2, 0.045 * loose, 0.047 * loose],
                        [-0.07, 0.052 * loose, 0.055 * loose],
                        [0.012, 0.046, 0.048],
                      ]
                }
              />
              {!cut.bareFore && (
                <Shell
                  id="cuff"
                  c={tint(top, 0.7)}
                  rings={[
                    [-0.288, 0.04, 0.038],
                    [-0.258, 0.047, 0.046],
                  ]}
                />
              )}
              <group position={links[`hand${l}`][1]} rotation={a(`hand${l}`)}>
                <Shell
                  id="palm"
                  c={skin}
                  rings={[
                    [-0.092, 0.035, 0.016],
                    [-0.065, 0.043, 0.022],
                    [-0.025, 0.035, 0.025],
                    [0.012, 0.027, 0.024],
                  ]}
                />
                {[0, 1, 2, 3].map((i) => (
                  <M
                    key={i}
                    shape="pill"
                    p={[(i - 1.5) * 0.02, -0.115 - (i === 1 || i === 2 ? 0.006 : 0), 0.004]}
                    r={[-0.2, 0, (i - 1.5) * 0.04]}
                    s={[0.019, 0.027, 0.02]}
                    c={skin}
                  />
                ))}
                {/* thumb on the lateral side: palms face +Z at rest */}
                <M
                  shape="pill"
                  p={[(l === 'L' ? 1 : -1) * 0.043, -0.056, 0.012]}
                  r={[-0.25, 0, (l === 'L' ? 1 : -1) * 0.55]}
                  s={[0.022, 0.029, 0.023]}
                  c={skin}
                />
              </group>
            </group>
          </group>
        ))}
        <group position={links.head[1]} rotation={a('head')}>
          <Shell id={style.key + 'head'} c={skin} rings={style.head} rough={0.65} />
          <Face pose={pose} skin={skin} hair={hair} shade={shade} shape={style.face} />
          <Hair look={look} />
        </group>
      </group>
    </group>
  );
}
