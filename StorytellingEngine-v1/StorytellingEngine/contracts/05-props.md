# 05 • Props • v1

Follow DEVELOPMENT.md. Export an Asset<'prop'> in `props`. Supply a View taking Clock plus an animated numeric value or a local model. Return a local R3F subtree. The placement matrix is supplied by the engine. Use meters and position the origin at the natural grip or pivot. List additional local sockets by name.

```ts
import {define} from '../../contracts/api';
export const key = define('prop','prop.key','Latch key','metal lock',
  'packs/props/key.ts',{model:'models/key.glb',sockets:{tip:[0,0,.09]}},
  {anchors:['origin','tip']});
```

See the moving wings on Monarch and the value-driven eyes on Visitor. Look up a socket as keyInstance.tip. Add a dependency on every shared asset used. Check rotation origin, contact, facing, attachment and release. A bare model is static. Use a View to implement a moving hinge or articulated action.
