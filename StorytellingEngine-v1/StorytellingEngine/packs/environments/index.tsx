import { useMemo } from 'react';
import * as T from 'three';
import { define, type Clock, type Area, type V } from '../../contracts/api';
import { rand } from '../../contracts/math';
import { M, Halo, box as B } from '../shapes';
const file = 'packs/environments/index.tsx';
const area: Area = {
  anchors: {
    spawn: [0, 0, 0],
    window: [-0.88, 1.56, -1.9],
    door: [0.76, 1.22, -1.95],
    center: [0, 1.45, 0],
    sill: [-0.86, 0.74, -1.92],
  },
  walk: [
    [
      [-2, 0, -1.65],
      [2, 0, 2.7],
    ],
  ],
  bounds: [
    [-2.89, 0.09, -1.91],
    [2.89, 3.13, 3.8],
  ],
};
const skyMaps = new Map<boolean, T.DataTexture>();
function sky(day: boolean) {
  if (!skyMaps.has(day)) {
    const colors = (
      day
        ? ['#f9776c', '#ffb173', '#ffde92', '#ffa478', '#e97483', '#775795', '#323764']
        : ['#235675', '#45acc2', '#53b7ce', '#247998', '#1c4568', '#101630', '#070e20']
    ).map((x) => new T.Color(x));
    const data = new Uint8Array(256 * 4);
    for (let i = 0; i < 256; i++) {
      const u = (i / 256) * (colors.length - 1),
        j = Math.floor(u);
      const c = colors[j]
        .clone()
        .lerp(colors[j + 1], u - j)
        .convertLinearToSRGB();
      data.set([c.r * 255, c.g * 255, c.b * 255, 255], i * 4);
    }
    const map = new T.DataTexture(data, 1, 256);
    map.colorSpace = T.SRGBColorSpace;
    map.magFilter = T.LinearFilter;
    map.needsUpdate = true;
    skyMaps.set(day, map);
  }
  return skyMaps.get(day)!;
}
const towerGeo = new T.BoxGeometry(),
  cityMat = new T.MeshBasicMaterial({ toneMapped: false, fog: false });
function City({ day, seed }: { day: boolean; seed: number }) {
  const city = useMemo(() => {
    const mesh = new T.InstancedMesh(towerGeo, cityMat, 2300);
    let n = 0;
    function block(p: V, s: V, c: string) {
      mesh.setMatrixAt(n, new T.Matrix4().makeScale(...s).setPosition(...p));
      mesh.setColorAt(n++, new T.Color(c));
    }
    for (let row = 0; row < 3; row++)
      for (let i = -15; i <= 15; i++) {
        const base = row * 1000 + i * 53,
          r = (k: number) => rand(seed, base + k),
          x = i * 1.16 + 0.46 * r(1),
          z = -15 + row * 4 + r(0),
          y = (day ? 0.94 : 1.25) + r(2) * 2.6 - row * 0.79;
        const c = (day ? ['#e98570', '#af5a6a', '#5e405b'] : ['#356f91', '#1f4767', '#162a43'])[row];
        block([x, y - 4.5, z], [1, 9, 1], c);
        if (r(23) > 0.48) block([x, y + 0.155, z], [0.53, 0.33, 0.6], c);
        if (i % 4 === 0) block([x + 0.18, y + 0.41, z], [0.028, 0.82, 0.03], c);
        for (let k = 0; k < 30; k++)
          if (r(4 + k) > 0.51)
            block(
              [x + ((k % 3) - 1) * 0.285, y - 0.2 - Math.floor(k / 3) * 0.34, z + 0.51],
              [0.13, 0.15, 0.026],
              day ? '#ffc681' : r(k + 17) > 0.48 ? '#f7b064' : '#74d7de',
            );
      }
    mesh.count = n;
    return mesh;
  }, [day, seed]);
  return (
    <>
      <mesh position={[0, 5, -24]}>
        <planeGeometry args={[90, 37]} />
        <meshBasicMaterial map={sky(day)} toneMapped={false} fog={false} />
      </mesh>
      <M
        p={[day ? 3 : -3.4, day ? 4.65 : 5.4, -17]}
        s={[2, 2, 0.22]}
        c={day ? '#fff6c2' : '#c6fcff'}
        flat
      />
      <Halo p={[day ? 3 : -3.4, day ? 4.65 : 5.4, -16.5]} s={13} c={day ? '#ffaf58' : '#75ecff'} />
      <primitive object={city} />
    </>
  );
}
export function Loft({ seed, params, t }: Clock) {
  const wall = String(params.wall ?? '#364158'),
    wood = String(params.wood ?? '#613d36');
  return (
    <>
      <City day={false} seed={seed} />
      <B p={[0, -0.061, 0.94]} s={[6, 0.12, 6]} c={wood} />
      <B p={[0, 3.28, 0.94]} s={[6, 0.13, 6]} c="#42485c" />
      {[-1, 1].map((i) => (
        <B key={i} p={[i * 3, 1.58, 1]} s={[0.1, 3.2, 6.2]} c={wall} />
      ))}
      <B p={[1.64, 1.64, -2.17]} s={[2.97, 3.28, 0.15]} c={wall} />
      <B p={[-2.6, 1.64, -2.17]} s={[0.85, 3.28, 0.15]} c={wall} />
      <B p={[-1, 0.33, -2.17]} s={[2.39, 0.67, 0.15]} c={wall} />
      <B p={[-1, 3, -2.17]} s={[2.39, 0.63, 0.15]} c={wall} />
      {[-2.17, -1.58, -0.98, -0.39, 0.17].map((x) => (
        <B key={x} p={[x, 1.68, -2.03]} s={[0.048, 2.08, 0.1]} c="#182535" />
      ))}
      {[0.69, 1.22, 2.24, 2.68].map((y) => (
        <B key={y} p={[-1, y, -2.03]} s={[2.39, 0.048, 0.12]} c="#142536" />
      ))}
      {Array.from({ length: 6 }, (_, i) => (
        <B
          key={i}
          p={[-1, 2.66 - 0.075 * i, -1.98]}
          r={[0.43, 0, 0]}
          s={[2.38, 0.044, 0.093]}
          c="#30405a"
        />
      ))}
      <B p={[-1, 0.677, -1.985]} s={[2.58, 0.105, 0.34]} c="#916651" />
      <B p={[0.848, 1.28, -2.047]} s={[1.21, 2.6, 0.113]} c="#211c29" />
      <B p={[0.848, 1.26, -1.973]} s={[1.09, 2.49, 0.06]} c="#494052" />
      {[0.55, 1.71].map((y) => (
        <B key={y} p={[0.83, y, -1.93]} s={[0.85, 0.87, 0.032]} c="#332e42" />
      ))}
      <M p={[1.247, 1.04, -1.852]} s={[0.055, 0.055, 0.063]} c="#f0ad60" />
      <B p={[0.29, 1.245, -1.93]} s={[0.013, 2.5, 0.021]} c="#ff8854" flat />
      <B p={[0.83, 2.498, -1.93]} s={[1.09, 0.01, 0.021]} c="#ff8854" flat />
      <B p={[1.95, 0.44, -1.67]} s={[0.91, 0.88, 0.58]} c={wood} />
      <group position={[1.51, 1.8, -1.51]}>
        <M shape="disc" p={[0, -0.54, 0]} s={[0.024, 0.96, 0.024]} c="#b48c60" />
        <M shape="cone" s={[0.318, 0.36, 0.318]} c="#ffb65c" flat />
        <M p={[0, -0.16, 0]} s={[0.17, 0.083, 0.17]} c="#ffedb5" flat />
        <Halo p={[0, -0.09, 0.26]} s={1.67} c="#ff8a35" />
        <pointLight
          position={[-0.18, -0.21, 0.06]}
          intensity={3.4 + 0.06 * Math.sin(12 * t)}
          color="#ff6729"
          distance={3.1}
        />
      </group>
      {Array.from({ length: 10 }, (_, i) => (
        <group key={i} position={[-1.83 + i * 0.355, 2.85 - 0.25 * Math.sin(i * 0.46), -1.81]}>
          <M s={[0.024, 0.031, 0.024]} c="#ffde8c" flat />
          <Halo p={[0, 0, 0.022]} s={0.28} c="#ff9039" />
        </group>
      ))}
    </>
  );
}
export function Terrace({ seed, params, t }: Clock) {
  const metal = String(params.rail ?? '#403047');
  return (
    <>
      <City day seed={seed} />
      <B p={[0, -0.09, 1]} s={[9, 0.18, 7]} c="#91464a" />
      <B p={[0, 0.19, -2.3]} s={[9, 0.38, 0.27]} c="#71394c" />
      {[0.42, 1.06].map((y) => (
        <B key={y} p={[0, y, -2.27]} s={[9, 0.062, 0.082]} c={metal} />
      ))}
      {Array.from({ length: 27 }, (_, i) => (
        <B key={i} p={[(i - 13) * 0.32, 0.69, -2.27]} s={[0.037, 0.71, 0.04]} c={metal} />
      ))}
      {[-1, 1].map((d) => (
        <group key={d} position={[d * 1.25, 0, -1.56]}>
          <M shape="cone" s={[0.33, 0.54, 0.33]} r={[Math.PI, 0, 0]} p={[0, 0.27, 0]} c="#cc5033" />
          {Array.from({ length: 17 }, (_, i) => (
            <group
              key={i}
              position={[0, 0.42, 0]}
              rotation={[0, 4 * i, Math.sin(17 * i) + 0.1 * Math.sin(t * 2 + i)]}
            >
              <M
                p={[0, 0.37, 0]}
                s={[0.093, 0.51 + rand(seed, i) * 0.27, 0.042]}
                c={i % 2 ? '#236a61' : '#427b52'}
              />
            </group>
          ))}
        </group>
      ))}
    </>
  );
}
export const environments = [
  define(
    'environment',
    'env.loft',
    'Apartment with city window, warm lamp and door',
    'indoor apartment room night suspense door lamp window',
    file,
    { area, View: Loft },
    {
      parameters: { wall: 'color', wood: 'color' },
      anchors: Object.keys(area.anchors),
      dependencies: ['tex.sky'],
      validated: true,
    },
  ),
  define(
    'environment',
    'env.roof',
    'Sunset roof with skyline and balcony plants',
    'outdoor rooftop city dusk',
    file,
    {
      area: { ...area, anchors: { spawn: [0, 0, 0], center: [0, 1.45, 0], rail: [0, 1.06, -2.27] } },
      View: Terrace,
    },
    {
      parameters: { rail: 'color' },
      anchors: ['spawn', 'center', 'rail'],
      dependencies: ['tex.sky'],
      validated: true,
    },
  ),
  define(
    'texture',
    'tex.sky',
    'Linear sky gradient ramp, 1 × 256',
    'sky gradient',
    file,
    { type: 'generated' },
    { validated: true },
  ),
];
