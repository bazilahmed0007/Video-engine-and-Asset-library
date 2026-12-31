import { useMemo } from 'react';
import { Object3D, Color } from 'three';
import { define, type Driver, type V } from '../../contracts/api';
import { clamp, smooth } from '../../contracts/math';
const file = 'packs/cinematography/index.tsx';
function kelvin(k: number) {
  const t = k / 100;
  const c = new Color().setRGB(
    clamp(t <= 66 ? 1 : 1.2929 * (t - 60) ** -0.133),
    clamp(t <= 66 ? 0.39 * Math.log(t) - 0.63 : 1.13 * (t - 60) ** -0.075),
    clamp(t >= 66 ? 1 : t <= 19 ? 0 : 0.543 * Math.log(t - 10) - 1.196),
  );
  return c;
}
function setup(day: boolean): Driver['light'] {
  return function Rig({ power: p, temperature, quality, params }) {
    const focus = useMemo(() => {
      const o = new Object3D();
      o.position.set(0, 1.27, 0);
      return o;
    }, []);
    const final = quality === 'final',
      size = Number(params.shadow ?? (final ? 1024 : 0));
    const key: V = day ? [-2, 3, 2.4] : [-2, 2.5, 2.2];
    return (
      <>
        <hemisphereLight
          color={day ? '#ffc5a1' : '#6976b4'}
          groundColor={day ? '#ec8765' : '#56355d'}
          intensity={p * (day ? 1.3 : 0.64)}
        />
        <ambientLight intensity={0.095 * p} color="#a59cdb" />
        <directionalLight
          position={day ? [1, 2, -2] : [-2, 1.8, -2]}
          color={day ? '#ff9943' : '#55e7ff'}
          intensity={(day ? 4.3 : 3.4) * p}
        />
        <primitive object={focus} />
        <spotLight
          position={key}
          target={focus}
          color={temperature ? kelvin(temperature) : day ? '#fff4d9' : '#9be2ff'}
          intensity={p * (day ? 33 : 26)}
          penumbra={0.78}
          angle={0.68}
          castShadow={size > 0}
          shadow-mapSize-width={clamp(size, 128, 2048)}
          shadow-mapSize-height={clamp(size, 128, 2048)}
          shadow-normalBias={0.009}
          shadow-bias={-0.00035}
          shadow-camera-near={0.4}
          shadow-camera-far={9}
        />
        <pointLight
          position={[1.24, 1.76, -0.43]}
          distance={3.3}
          color={day ? '#ffe3a4' : '#ff602e'}
          intensity={p * (day ? 3.3 : 5.6)}
        />
      </>
    );
  };
}
const ok = { validated: true };
const light = { ...ok, parameters: { shadow: 'number' as const } };
export const cinematography = [
  define(
    'light',
    'light.night',
    'Cool key and amber edge',
    'suspense moon night',
    file,
    setup(false),
    light,
  ),
  define(
    'light',
    'light.gold',
    'Warm sunset edge and sky fill',
    'dawn daylight warm',
    file,
    setup(true),
    light,
  ),
  define(
    'camera',
    'cam.dolly',
    'Dolly along supplied keys',
    'dolly path tracking pov shoulder',
    file,
    (_, v) => v,
    ok,
  ),
  define(
    'camera',
    'cam.arc',
    'Gentle rising sweep',
    'reveal orbit arc',
    file,
    ({ u, params }, v) => ({
      ...v,
      position: [
        v.position[0] + Number(params.width ?? 0.19) * Math.sin(Math.PI * u),
        v.position[1] + 0.09 * smooth(u),
        v.position[2],
      ],
    }),
    { ...ok, parameters: { width: 'number' } },
  ),
  define('transition', 'cut', 'Instant cut or matched framing', 'match cut', file, () => ({}), ok),
  define(
    'transition',
    'fade',
    'Fade through black at boundary',
    'fade dip',
    file,
    ({ u }) => ({ cover: { background: '#090717', opacity: 1 - smooth(Math.abs(2 * u - 1)) } }),
    ok,
  ),
  define(
    'transition',
    'occlude',
    'Near-field moving occluder across cut',
    'wipe occlusion',
    file,
    ({ u, params }) => ({
      cover: {
        background: String(params.color ?? '#0d101b'),
        transform: 'translateX(' + (smooth(u) - 0.5) * 218 + '%) scaleX(1.15)',
      },
    }),
    { ...ok, parameters: { color: 'color' } },
  ),
  define(
    'transition',
    'carry',
    'Inherit previous lens and settle',
    'continuity camera',
    file,
    ({ u }) => ({ continuity: smooth(u) }),
    ok,
  ),
];
