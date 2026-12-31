import type { CharacterProps, V } from '../../../../contracts/api';
import { clamp, zero } from '../../../../contracts/math';
import { M } from '../../../shapes';

export type FaceShape = { eye: number; brow: number; lip: string; iris: string; lash: boolean };

/** Eyes sit so the pupil surface meets the H1 eyes socket (z ≈ .196). */
export function Face({
  pose,
  skin,
  hair,
  shade,
  shape,
}: {
  pose: CharacterProps['pose'];
  skin: string;
  hair: string;
  shade: string;
  shape: FaceShape;
}) {
  const fear = Math.max(0, pose.face ?? 0),
    smile = Math.max(0, -(pose.face ?? 0)),
    gaze = pose.gaze ?? zero,
    open = Math.max(0.06, 1 - (pose.blink ?? 0));
  const { brow, lip, iris, lash } = shape,
    eye = shape.eye * 1.13;
  return (
    <>
      {[-1, 1].map((d) => (
        <group key={d}>
          <group position={[0.073 * d, -0.004, 0.166]} rotation={[0, 0.3 * d, 0]}>
            <group scale={[eye, eye * open * (1 + 0.2 * fear - 0.18 * smile), eye]}>
              <M s={[0.047, 0.043, 0.024]} c="#f6eee0" />
              <group
                position={[0.013 * clamp(gaze[0], -1, 1) - 0.004 * d, 0.011 * clamp(gaze[1], -1, 1), 0.019]}
                scale={1 - 0.18 * fear}
              >
                <M s={[0.025, 0.029, 0.01]} c={iris} />
                <M p={[0, 0, 0.006]} s={[0.013, 0.016, 0.007]} c="#140f18" />
                <M p={[-0.008, 0.01, 0.014]} s={[0.006, 0.007, 0.003]} c="#fffdf6" flat />
              </group>
              {/* upper lid gives the eye an almond outline */}
              <M
                p={[0, 0.044, 0.01]}
                r={[0.25, 0, -0.07 * d]}
                s={[0.051, 0.009, 0.019]}
                c={lash ? hair : shade}
              />
              <M p={[0, -0.038, 0.01]} s={[0.04, 0.006, 0.015]} c={shade} />
            </group>
          </group>
          <M
            p={[0.077 * d, 0.072 + 0.022 * fear + 0.004 * smile, 0.178]}
            r={[0, 0.3 * d, d * (0.07 - 0.42 * fear - 0.06 * smile)]}
            s={[0.046, brow, 0.012]}
            c={hair}
          />
          <M p={[0.188 * d, -0.022, -0.008]} s={[0.029, 0.05, 0.031]} c={skin} />
          <M p={[0.208 * d, -0.022, 0.002]} s={[0.012, 0.027, 0.016]} c={shade} />
        </group>
      ))}
      <M shape="pill" p={[0, -0.027, 0.181]} r={[-0.22, 0, 0]} s={[0.022, 0.025, 0.022]} c={skin} />
      <M p={[0, -0.057, 0.19]} s={[0.022, 0.017, 0.019]} c={skin} />
      {[-1, 1].map((d) => (
        <M key={d} p={[0.017 * d, -0.062, 0.182]} s={[0.012, 0.01, 0.011]} c={skin} />
      ))}
      <group position={[0, -0.108, 0.169] as V} rotation={[0.3, 0, 0]}>
        <M s={[0.033 + 0.014 * smile - 0.011 * fear, 0.0055 + 0.022 * fear, 0.008]} c="#4a1d29" />
        <M p={[0, -0.01 - 0.016 * fear, 0.001]} s={[0.026, 0.0075, 0.009]} c={lip} />
        <M p={[0, 0.008 + 0.016 * fear, 0]} s={[0.029, 0.005, 0.008]} c={lip} />
        {[-1, 1].map((d) => (
          <M
            key={d}
            p={[0.036 * d, 0.008 * smile - 0.004 * fear, -0.004]}
            s={[0.009, 0.0045, 0.006]}
            r={[0, 0, 0.55 * d * (smile - 0.5 * fear)]}
            c="#4a1d29"
          />
        ))}
        {smile > 0.3 && <M p={[0, 0.001, 0.006]} s={[0.026 * smile, 0.0045, 0.004]} c="#fff6e4" />}
      </group>
    </>
  );
}
