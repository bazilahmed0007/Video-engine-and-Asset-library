# 03 • Animation and interaction • v1

Follow DEVELOPMENT.md and Rig.md. Export an Asset<'animation'> in `animations`. Drivers are pure Clock → Pose functions. A clip returns only contributing local joint rotations, optional local root displacement, face, blink and gaze. See skeletal and anim.startle in index.ts for keyed poses and anim.stride for procedural travel.

```ts
import {define} from '../../contracts/api';
export const nod = define('animation','anim.nod','One cautious nod','head yes',
  'packs/animations/nod.ts',({u})=>({angles:{head:[.24*Math.sin(Math.PI*u),0,0]}}),
  {requires:['rig.h1'],dependencies:['rig.h1']});
```

A track scales and adds contributions. Set weight, speed, fade and loop in story JSON. Use a fade when returning to rest. With zero fade a non-looping clip holds its terminal sample. Forward travel accumulates each complete loop. The action solver then owns requested arm and gaze channels. Use named target points for move, reach, hold, attach, detach or interact. Custom gestures use clips plus the existing action interface. Match the authored prop pose to the hand at attach and to its independent path at release. Check first and last frames, repeated samples, doubled speed and a half-weight blend. Never integrate a previous-frame delta.
