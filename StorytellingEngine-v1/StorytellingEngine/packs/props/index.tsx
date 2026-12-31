import * as T from 'three';
import { define, type Clock } from '../../contracts/api';
import { Halo, M } from '../shapes';
import { clamp } from '../../contracts/math';
const file = 'packs/props/index.tsx';
export function Visitor({ t, value }: Clock & { value: number }) {
  const black = '#0b0918',
    on = clamp(value);
  return (
    <group rotation={[0, 0, -0.13 + 0.052 * Math.sin(2 * t)]}>
      <M p={[0, -0.8, 0]} s={[0.489, 0.97, 0.274]} c={black} flat />
      <M p={[0, -0.05, 0]} s={[0.348, 0.459, 0.3]} c={black} flat />
      {[-1, 1].map((d) => (
        <group key={d}>
          <M p={[d * 0.37, -0.74, 0]} s={[0.138, 0.58, 0.148]} c={black} r={[0, 0, d * 0.26]} flat />
          <group position={[d * 0.134, 0.008, 0.293]} rotation={[0, d * 0.27, d * 0.12]}>
            <M s={[0.047 * on + 0.0001, 0.067 * on + 0.0001, 0.026]} c="#ffede5" flat />
            <Halo p={[0, 0, 0.022]} s={0.46 * on} c="#ff3745" />
          </group>
        </group>
      ))}
    </group>
  );
}
function wingGeometry() {
  const shape = new T.Shape();
  shape.moveTo(0, 0.004);
  shape.bezierCurveTo(0.012, 0.09, 0.154, 0.151, 0.131, 0.071);
  shape.bezierCurveTo(0.12, 0.028, 0.095, 0.013, 0.071, 0.002);
  shape.bezierCurveTo(0.135, -0.032, 0.061, -0.123, 0.025, -0.071);
  shape.lineTo(0, 0.004);
  return new T.ShapeGeometry(shape, 14);
}
const wing = wingGeometry();
const outline = new T.MeshBasicMaterial({ color: '#522034', side: T.DoubleSide, toneMapped: false });
export function Monarch({ t, value, params }: Clock & { value: number }) {
  return (
    <group>
      <M s={[0.009, 0.054, 0.009]} c="#30142c" />
      {[-1, 1].map((d) => (
        <group
          key={d}
          rotation={[0, -d * (0.37 + (0.47 + 0.48 * Math.sin(t * 29)) * value), 0]}
          scale={[d, 1, 1]}
        >
          <mesh geometry={wing} material={outline} dispose={null} />
          <mesh geometry={wing} scale={[0.86, 0.85, 1]} position={[0.002, 0.001, 0.001]}>
            <meshBasicMaterial
              color={String(params.wing ?? '#ff9220')}
              side={T.DoubleSide}
              toneMapped={false}
            />
          </mesh>
          <mesh geometry={wing} scale={[0.86, 0.85, 1]} position={[0.002, 0.001, -0.001]}>
            <meshBasicMaterial color="#ffac23" side={T.DoubleSide} toneMapped={false} />
          </mesh>
          {[0.41, 0.85, 1.29, 2.11, 2.62].map((r, i) => (
            <M
              key={i}
              p={[0.049 * Math.sin(r), 0.049 * Math.cos(r), 0.002]}
              s={[0.002, 0.055, 0.002]}
              r={[0, 0, -r]}
              c="#782630"
              flat
            />
          ))}
          {[
            [0.121, 0.087],
            [0.102, 0.104],
            [0.08, 0.097],
            [0.061, 0.087],
            [0.081, -0.058],
            [0.061, -0.073],
            [0.048, -0.069],
          ].map(([x, y], i) => (
            <M key={i} p={[x, y, 0.003]} s={[0.005, 0.006, 0.005]} c="#fff8cf" flat />
          ))}
          <M p={[0.012, 0.061, 0]} s={[0.0018, 0.026, 0.002]} r={[0, 0, -0.44]} c="#41172b" />
        </group>
      ))}
      <Halo p={[0, 0.013, 0.04]} s={0.48} c="#ff8627" />
      <pointLight intensity={0.146} distance={0.66} color="#ff9626" />
    </group>
  );
}
export const props = [
  define(
    'prop',
    'prop.visitor',
    'Featureless shadow with waking eyes, origin at face',
    'supernatural horror silhouette shadow',
    file,
    { View: Visitor },
    { anchors: ['origin'], validated: true },
  ),
  define(
    'prop',
    'prop.monarch',
    'Fluttering orange butterfly, origin at body',
    'insect wings butterfly magic',
    file,
    { View: Monarch },
    { parameters: { wing: 'color' }, anchors: ['origin'], validated: true },
  ),
];
