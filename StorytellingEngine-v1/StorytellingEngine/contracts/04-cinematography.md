# 04 • Cameras, lights and transitions • v1

Follow DEVELOPMENT.md. Export typed assets in `cinematography`. The interfaces in api.ts are Clock + Lens → Lens for cameras, a Clock with power and optional temperature → R3F lights for lighting, and Clock → Transition for cuts and overlays. A camera receives a world-space eye and target, optional relative rotation and vertical FOV in degrees. The solver clamps its result after the preset.

```ts
import {define} from '../../contracts/api';
export const lift = define('camera','cam.lift','Rise 20 cm','rise reveal',
  'packs/cinematography/lift.ts',({u},v)=>({...v,position:[v.position[0],v.position[1]+.2*u,v.position[2]]}));
```

Use setup, cam.arc, fade, occlude and carry in index.tsx as the complete examples. For ordinary transitions u is 0 to 1 across the boundary with the cut at .5. Return cover CSS for a full-frame layer. The reserved carry transition interpolates the previous lens during the incoming scene. Do not introduce clocks or modify the renderer. Test profile and frontal framing, both lights, preview and final shadows and the three frames around a cut. Use the complete engine for continuity.
