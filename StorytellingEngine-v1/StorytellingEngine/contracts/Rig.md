# Humanoid H1 • rig.h1 • version 1.0

The authoritative parent list and local translations in meters are exported by `contracts/rig.ts`. A rigged character and the procedural reference share this contract. Independent developers should import the list, never approximate offsets from a screenshot.

| Node | Parent | Local rest XYZ in meters |
| --- | --- | --- |
| hips | instance root | 0, 0.86, 0 |
| chest | hips | 0, 0.39, 0 |
| head | chest | 0, 0.30, 0 |
| eyes | head | 0, 0.007, 0.196 |
| armL / armR | chest | ±0.215, 0.043, 0 |
| foreL / foreR | corresponding arm | 0, −0.29, 0 |
| handL / handR | corresponding forearm | 0, −0.29, 0 |
| thighL / thighR | hips | ±0.105, 0, 0 |
| shinL / shinR | corresponding thigh | 0, −0.39, 0 |
| footL / footR | corresponding shin | 0, −0.39, 0 |

The first sign is L. The wearer faces +Z, so L is positive X. Origin is on the floor, halfway between the feet. Rest is upright with arms down along −Y, feet toward +Z and palms facing +Z. All rest rotations are identity. Local unit scale is required. No translated wrapper above hips. The reference is about 1.82 m including hair. Apply a single uniform factor on the actor. Clothing and accessories follow the same joints.

Pose.angles stores local XYZ Euler offsets in radians. Negative X raises the arms forward and bends the elbows, positive X bends knees. Positive Y turns the face toward +X. Typical animation limits are head yaw ±1.24, pitch −0.57 to +0.63, chest twist ±0.65, elbows −2.5 to 0 and knees 0 to 2.4. These are authoring guidance. The look solver limits head rotation. All other angles are artist-controlled. Root travel is local translation in meters before instance yaw. Never animate the same travel inside the mesh.

Attach tools to `id.handL` or `id.handR`. The socket is at the wrist. Prop offset is local to that joint. The prop's own orientation is authored in world space. The feet are ankle targets about 8 cm above the sole. Use `id.head` for a facial center, `id.eyes` for a camera or gaze target and `id.chest` for a shoulder mount. Push a POV camera slightly forward to clear the mesh.

Face ranges from −1 for a smile, through neutral 0, to +1 for fear. Blink is 0 to 1. Gaze X and Y are normalized offsets, positive toward +X and up. Use compatible GLB morph names smile, fear, blink. The reference procedural face also moves pupils. Eye rotations for custom meshes can be implemented in a character driver.

## File import

Use local uncompressed glTF 2.0 or GLB, baked transforms and a single H1 hierarchy with exact case. Give each named joint its direct parent and use decomposed TRS, identity quaternions and unit scales. A skin is required. External images and buffers must be local to the model folder. Prefer embedded resources. Test with `npm run pack -- actor.your_id`, the sample viewer, a moving clip, left and right hand mounts and two instances in the same scene. The adapter clones each skeleton and applies absolute pose samples. Convert foreign rigs and clips to H1 before registration. There is no automatic retargeter.
