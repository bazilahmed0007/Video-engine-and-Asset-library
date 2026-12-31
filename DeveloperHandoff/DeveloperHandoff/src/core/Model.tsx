import { useLayoutEffect, useMemo } from 'react';
import { useLoader } from '@react-three/fiber';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { Mesh } from 'three';
import { staticFile } from 'remotion';
import { joints, type Pose } from '../../contracts/rig';
import { zero } from '../../contracts/math';
export function Model({ file, pose }: { file: string; pose?: Pose }) {
  const model = useLoader(GLTFLoader, staticFile(file));
  const instance = useMemo(() => clone(model.scene), [model]);
  useLayoutEffect(() => {
    if (!pose) return;
    for (const j of joints) {
      const bone = instance.getObjectByName(j);
      if (!bone) throw Error(file + ' missing H1 ' + j);
      bone.rotation.set(...(pose.angles[j] ?? zero));
    }
    instance.traverse((o) => {
      if (o instanceof Mesh && o.morphTargetDictionary && o.morphTargetInfluences) {
        for (const [key, v] of Object.entries({
          blink: pose.blink ?? 0,
          fear: Math.max(0, pose.face ?? 0),
          smile: Math.max(0, -(pose.face ?? 0)),
        })) {
          const i = o.morphTargetDictionary[key];
          if (i !== undefined) o.morphTargetInfluences[i] = v;
        }
      }
    });
  }, [instance, pose, file]);
  return <primitive object={instance} dispose={null} />;
}
