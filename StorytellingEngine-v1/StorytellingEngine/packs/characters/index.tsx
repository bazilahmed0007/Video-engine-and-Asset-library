import React from 'react';
import { define, type CharacterProps, type V } from '../../contracts/api';
import { joints, links, type Joint } from '../../contracts/rig';
import { clamp, zero } from '../../contracts/math';
import { M } from '../shapes';
import { castCharacters } from './library';
const file = 'packs/characters/index.tsx';
const fleece = { color: '#df4820', roughness: 0.69 };
const sides = [-1, 1],
  ink = '#211421';
const fringe: [V, V, number][] = [
  [[-0.136, 0.132, 0.08], [0.083, 0.114, 0.102], -0.38],
  [[0.109, 0.148, 0.094], [0.102, 0.115, 0.117], 0.35],
  [[-0.025, 0.185, 0.099], [0.139, 0.104, 0.113], 0.24],
  [[0.163, 0.12, 0.013], [0.078, 0.089, 0.093], 0.3],
  [[-0.147, 0.178, 0.018], [0.085, 0.098, 0.093], 0.7],
  [[0.042, 0.139, 0.159], [0.123, 0.052, 0.057], 0.57],
  [[-0.084, 0.116, 0.163], [0.101, 0.048, 0.058], 0.78],
  [[-0.171, 0.075, 0.098], [0.036, 0.079, 0.037], -0.19],
  [[0.12, 0.117, 0.114], [0.069, 0.074, 0.061], 0.47],
  [[0.035, 0.245, 0.02], [0.043, 0.071, 0.059], -0.65],
];
function Face({ pose, params }: CharacterProps) {
  const skin = String(params.skin ?? '#d88861'),
    hair = String(params.hair ?? '#241e30'),
    mouth = pose.face ?? 0,
    shock = Math.max(0, mouth),
    smile = Math.max(0, -mouth);
  const gaze = pose.gaze ?? zero,
    lids = Math.max(0.055, 1 - (pose.blink || 0));
  return (
    <>
      <M p={[0, -0.002, 0.008]} s={[0.203, 0.222, 0.192]} c={skin} />
      <M p={[0, 0.077, -0.049]} s={[0.228, 0.2, 0.205]} c={hair} />
      {fringe.map(([p, s, r], i) => (
        <M key={i} p={p} s={s} c={hair} r={[0, 0, r]} />
      ))}
      {sides.map((d) => (
        <group key={d}>
          <M p={[0.197 * d, -0.028, -0.006]} s={[0.043, 0.054, 0.034]} c={skin} />
          <M p={[0.211 * d, -0.03, 0.017]} s={[0.019, 0.029, 0.015]} c="#a9463a" />
          <M p={[0.192 * d, 0.037, 0.049]} s={[0.023, 0.067, 0.041]} c={hair} r={[-0.16, 0, 0.21 * d]} />
          <group position={[0.078 * d, -0.016, 0.175]} rotation={[0, 0.33 * d, -0.045 * d]}>
            <group scale={[1, lids * (1 + 0.21 * shock - 0.17 * smile), 1]}>
              <M p={[0, 0.004, -0.004]} s={[0.057, 0.061, 0.026]} c={ink} />
              <M s={[0.055, 0.06, 0.026]} c="#fff2dc" />
              <group
                position={[
                  0.016 * clamp(gaze[0], -1, 1) - 0.006 * d,
                  0.014 * clamp(gaze[1], -1, 1),
                  0.022,
                ]}
                scale={1 - 0.17 * shock}
              >
                <M s={[0.032, 0.043, 0.014]} c="#3b2021" />
                <M p={[0, -0.005, 0.004]} s={[0.028, 0.035, 0.012]} c="#975132" />
                <M p={[0, 0.004, 0.008]} s={[0.024, 0.033, 0.011]} c="#191325" />
                <M p={[-0.011, 0.019, 0.018]} s={[0.01, 0.012, 0.004]} c="#fffcf0" flat />
                <M p={[0.012, -0.013, 0.018]} s={[0.004, 0.005, 0.002]} c="#ffefc9" flat />
              </group>
            </group>
            <M
              p={[0.001, 0.082 + 0.022 * shock, 0.002]}
              r={[0, 0, d * (0.075 - 0.4 * shock - 0.16 * smile)]}
              s={[0.055, 0.012, 0.015]}
              c={hair}
            />
            {[-1, 0, 1].map((i) => (
              <M
                key={i}
                p={[(0.018 + i * 0.018) * d, -0.07 + 0.006 * (i % 2), -0.003 - 0.004 * i]}
                s={[0.004, 0.0035, 0.004]}
                c="#974537"
              />
            ))}
          </group>
          {params.studs && <M p={[0.205 * d, -0.063, 0.02]} s={[0.013, 0.013, 0.013]} c="#ffcb54" />}
        </group>
      ))}
      <M p={[0, -0.061, 0.195]} s={[0.027, 0.021, 0.024]} c="#ce7452" />
      <group position={[0, -0.107, 0.175]} rotation={[0.38, 0, 0]}>
        <M
          s={[0.034 - 0.012 * shock + 0.018 * smile, 0.006 + 0.021 * shock + 0.008 * smile, 0.007]}
          c="#521f2b"
        />
        {sides.map((d) => (
          <M
            key={d}
            p={[d * 0.029, 0.004 * smile, -0.002]}
            s={[0.023 * smile + 0.0001, 0.005 * smile + 0.0001, 0.006]}
            r={[0, 0, 0.45 * d]}
            c="#521f2b"
          />
        ))}
        {smile > 0.35 && <M p={[0, 0.006, 0.004]} s={[0.04 * smile, 0.005, 0.005]} c="#fff4dd" />}
      </group>
    </>
  );
}
export function Kai(props: CharacterProps) {
  const { pose, params } = props,
    coat = String(params.coat ?? fleece.color),
    skin = String(params.skin ?? '#d88861'),
    trim = String(params.trim ?? '#932e24'),
    dark = '#1e223b';
  const a = (j: Joint) => pose.angles[j] ?? zero;
  return (
    <group position={links.hips[1]} rotation={a('hips')}>
      <M s={[0.209, 0.129, 0.144]} c={dark} />
      {sides.map((d) => {
        const l = d > 0 ? 'L' : 'R';
        return (
          <group key={l} position={links[`thigh${l}`][1]} rotation={a(`thigh${l}`)}>
            <M shape="pill" p={[0, -0.19, 0]} s={[0.198, 0.284, 0.229]} c={dark} />
            <group position={links[`shin${l}`][1]} rotation={a(`shin${l}`)}>
              <M shape="pill" p={[0, -0.16, 0]} s={[0.169, 0.255, 0.182]} c={dark} />
              <group position={links[`foot${l}`][1]} rotation={a(`foot${l}`)}>
                <M shape="round" p={[0, 0, 0.044]} s={[0.18, 0.129, 0.29]} c={trim} />
                <M shape="round" p={[0, -0.051, 0.044]} s={[0.187, 0.058, 0.303]} c="#eee1cb" />
              </group>
            </group>
          </group>
        );
      })}
      <group position={links.chest[1]} rotation={a('chest')}>
        <M shape="round" p={[0, -0.14, 0]} s={[0.449, 0.556, 0.32]} c={coat} />
        <M shape="round" p={[0, -0.39, 0]} s={[0.43, 0.11, 0.31]} c={trim} />
        <M shape="round" p={[0, -0.28, 0.134]} s={[0.315, 0.152, 0.077]} c={coat} />
        <M p={[0, 0.089, -0.109]} s={[0.26, 0.163, 0.131]} c={coat} />
        <M shape="disc" p={[0, 0.117, 0]} s={[0.085, 0.187, 0.087]} c={skin} />
        <M p={[0, 0.089, 0]} s={[0.223, 0.065, 0.181]} c={trim} />
        {sides.map((d) => {
          const l = d > 0 ? 'L' : 'R';
          return (
            <React.Fragment key={l}>
              <M
                p={[d * 0.111, 0.073, 0.113]}
                s={[0.146, 0.052, 0.078]}
                r={[0.04, -d * 0.4, d * 0.31]}
                c={coat}
              />
              <M
                shape="pill"
                p={[d * 0.062, -0.061, 0.173]}
                r={[0, 0, d * 0.09]}
                s={[0.012, 0.098, 0.012]}
                c="#ffdda1"
              />
              <M shape="disc" p={[d * 0.07, -0.159, 0.173]} s={[0.009, 0.029, 0.009]} c="#493141" />
              <group position={links[`arm${l}`][1]} rotation={a(`arm${l}`)}>
                <M shape="pill" p={[0, -0.131, 0]} s={[0.201, 0.235, 0.217]} c={coat} />
                <group position={links[`fore${l}`][1]} rotation={a(`fore${l}`)}>
                  <M shape="pill" p={[0, -0.091, 0]} s={[0.19, 0.19, 0.199]} c={coat} />
                  <M shape="disc" p={[0, -0.223, 0]} s={[0.078, 0.072, 0.079]} c={trim} />
                  <group position={links[`hand${l}`][1]} rotation={a(`hand${l}`)}>
                    <M p={[0, -0.024, 0]} s={[0.067, 0.082, 0.043]} c={skin} />
                    {[0, 1, 2, 3].map((i) => (
                      <M
                        key={i}
                        shape="pill"
                        p={[(i - 1.5) * 0.029, -0.093 + Math.abs(1 - i) * 0.007, -0.004]}
                        s={[0.031, 0.045, 0.038]}
                        r={[0.12, 0, 0.07 * (i - 1.5)]}
                        c={skin}
                      />
                    ))}
                    <M
                      p={[-d * 0.06, -0.027, 0.011]}
                      s={[0.024, 0.055, 0.025]}
                      r={[0, 0, -d * 0.67]}
                      c={skin}
                    />
                  </group>
                </group>
              </group>
            </React.Fragment>
          );
        })}
        <group position={links.head[1]} rotation={a('head')}>
          <Face {...props} />
        </group>
      </group>
    </group>
  );
}
export const characters = [
  define(
    'rig',
    'rig.h1',
    'Neutral humanoid H1',
    'humanoid canonical',
    file,
    { joints },
    { anchors: joints, validated: true },
  ),
  define(
    'character',
    'actor.kai',
    'Curly haired traveler in a hoodie',
    'human person hoodie expressive',
    file,
    { View: Kai },
    {
      requires: ['rig.h1'],
      dependencies: ['rig.h1', 'mat.fleece'],
      anchors: joints,
      parameters: { coat: 'color', skin: 'color', trim: 'color', hair: 'color', studs: 'boolean' },
      validated: true,
    },
  ),
  define(
    'variant',
    'look.lagoon',
    'Lagoon blue hoodie and gold ear studs',
    'blue day alternate',
    file,
    { coat: '#108793', trim: '#16445d', studs: true },
    { requires: ['actor.kai'], dependencies: ['actor.kai'], validated: true },
  ),
  define('material', 'mat.fleece', 'Matte vermilion fleece', 'cloth hoodie', file, fleece, {
    validated: true,
  }),
  ...castCharacters,
];
