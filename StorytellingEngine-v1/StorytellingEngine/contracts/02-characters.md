# 02 • Characters and variants • v1

Follow DEVELOPMENT.md and Rig.md. Export an Asset<'character'> and append it to `characters`. Supply View receiving CharacterProps or an H1 file. The actor transform is already applied. Return the body at the local floor origin. See Kai and Face in index.tsx for the procedural implementation.

```ts
import {define} from '../../contracts/api';
import {joints} from '../../contracts/rig';
export const actor = define('character','actor.guide','Station guide',
  'human uniform','packs/characters/guide.ts',{model:'models/guide.glb'},
  {requires:['rig.h1'],dependencies:['rig.h1'],anchors:joints});
```

A variant is a Params object. Require its base actor ID. Only expose appearance keys the driver reads. A procedural driver can branch on clothing, hair, skin and accessories. A raw model needs a custom View to implement clothing swaps. Test arm and leg rests, gait, blink, smile, recoil and hand attachments. Verify that two instances retain independent poses and compatible proportions.
