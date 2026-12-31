# Storytelling Engine pack SDK • v1.0

Use Node 24, Git and npm. Run commands in the extracted folder. The handoff is self-contained for visual pack work. The engine repository adds the timeline, renderer, sound and catalog builder.

1. Run `npm ci`, then `npm run check` and `npm run pack`. The first sample may download a matching headless browser.
2. Read the one numbered contract for your role and its reference under `packs/`. H1 work also uses `Rig.md`. Types and the manifest constructor are in `contracts/api.ts`. The allowed JSON lives in `Scene.schema.json`.
3. Create a new file in your assigned folder. Export the typed asset and append it to the folder's named array. Keep the ID stable, such as `prop.station_clock`. Use lowercase ASCII, underscores and a category prefix. Use a unique name and add tags for aliases.
4. Run `npm run check`, `npm run pack -- prop.station_clock` and `npm run sample -- prop.station_clock 30`. The sample writes a PNG under `out/`. Frame numbers run from 0 to 59. Supply an optional third argument with JSON parameters. Check the first, middle and last frame, once again out of order.
5. Deliver only the pack changes, required local resources, source and licensing notes, sample settings, screenshots and test results. Each workstream edits its own folder. A maintainer reviews code before adding it to the trusted build, runs the same checks in the full repository, adds integration tests and sets `validated: true` only after review. Run `npm run catalog`, `npm run verify` and a short preview before merging. Keep the reviewed ID permanent and bump its semantic version.

## Shared interface

Use `define(category, id, description, spaceSeparatedTags, location, driver, metadata)`. The factory produces `{meta, driver}`. The default metadata describes original project work. Replace the source, license and version whenever appropriate. Metadata includes API version 1, description, tags, repository-relative location, parameter names and types, compatibility requirements, named anchors, dependencies, review status and provenance. Dependency IDs are required assets. Requirements are runtime context IDs, such as a matching rig for animation, base character for a variant, or scene environment and light for a prop or effect.

The static import list in `packs/index.ts` is the allowlist. Its named arrays are the registration points for these six teams. Descriptions, JSON and model metadata never select modules or executable source. New TypeScript is trusted code only after review. Work on your own branch or an isolated copy. Do not accept arbitrary scripts, external requests, system paths, secrets or unlicensed models.

Use meters, Y up, right-handed coordinates, +Z actor forward and +X actor left when facing +Z. All angles are radians in local XYZ Euler order. The camera's own optical axis is -Z. A matrix applies scale, rotation and then translation. Meshes stay in local space. The engine owns instance transforms. Reference environments have centered floor origins. Supply colors as six-digit sRGB hex.

Every procedural driver receives a Clock. Its fields are normalized progress u, elapsed seconds t, duration, integer seed, quality and validated params. Only a supplied clock, props and seeded functions may affect time. A sample at frame 36 after frame 59 must equal a fresh frame 36. Use `rand(seed,index)` from math.ts. Cache geometry and immutable materials, clone skinned hierarchies per instance, limit texture resolution, avoid per-frame allocations, and release custom resources on unmount.

The minimal viewer uses a fixed reference world. It tests visual drivers, their default parameters, pose clips and transition overlays. It does not test event scheduling, audio, camera continuity between scenes, full physics or the final audience framing. Test those in the complete engine. The pack checker validates references and deterministic driver output. Check visual quality by eye.
