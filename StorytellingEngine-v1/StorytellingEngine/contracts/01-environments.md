# 01 • Environments • v1

Follow DEVELOPMENT.md for naming, axes, required metadata and testing. Export an Asset<'environment'> and append it to `environments`. The driver accepts an Area plus a Clock-driven View or a local model path. Return R3F geometry only. The engine supplies light, camera and world placement.

```tsx
import {define, type Area} from '../../contracts/api';
const area: Area = {
  anchors: {center:[0,1.4,0], spawn:[0,0,0], shelf:[1,1,-1]},
  walk: [[[-2,0,-2],[2,0,2]]], bounds: [[-2,.08,-2],[2,3,2]]
};
export const set = define('environment','env.stage','Stage with shelf point',
  'stage interior','packs/environments/stage.tsx',
  {area,model:'models/stage.glb'}, {anchors:Object.keys(area.anchors)});
```

For a procedural alternative see Loft and Terrace in index.tsx. Include a center, spawn, interaction points, camera-safe bounds and walkable boxes. These local values inherit origin, yaw and size. Use params for color and furnishing variants. Declare the supported environment and light IDs when a driver needs them. View the set under both reference lights. Validate camera limits, floor contact and every named target after rotating and scaling the set. The engine clamps a box, so place cameras clear of furniture.
