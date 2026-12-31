# 06 • Visual effects • v1

Follow DEVELOPMENT.md. Export an Asset<'effect'> in `effects`. The input is Clock with validated params. Return a local R3F subtree under the environment transform. Inspect particles in index.tsx for bounded, seeded instancing.

```tsx
import {define} from '../../contracts/api';
export const glint = define('effect','fx.glint','Window reflection','light flash',
  'packs/effects/glint.tsx',({u})=><pointLight position={[0,2,0]} intensity={.6*Math.sin(Math.PI*u)}/>);
```

Add allowed color, speed and density parameters explicitly. Cap counts and reuse buffers. Verify the same seed at shuffled frames, a different seed and two resolutions. Keep text and face contrast legible. Avoid hiding a cut or interfering with lighting unless the creative instructions require it.
