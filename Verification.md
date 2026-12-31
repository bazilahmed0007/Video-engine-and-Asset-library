# StorytellingEngine v1 • verification report

**Result** — Two different JSON stories were rendered locally through the same Story composition. The engine uses React, TypeScript, Three.js, React Three Fiber, Remotion, @remotion/three, Zod and FFmpeg. No hosted LLM API was needed for rendering.

## Finished demonstrations

| Check | Behind_You.mp4 | It_Came_Back.mp4 |
| --- | --- | --- |
| Input | videos/night.json | videos/dawn.json |
| Environment | Apartment | Rooftop |
| Reuse | Kai, H1, anim.breathe, common lens and audio pipeline | Same Kai and H1 with lagoon variant, anim.breathe, common lens and audio pipeline |
| Motion | Recoil, change of gaze, shadow reveal, moving rain | Wing motion, gaze tracking, raised hand, wrist attachment, drifting motes |
| Video | 1080 × 1920 H.264, 30 fps | 1080 × 1920 H.264, 30 fps |
| Timing | 120 frames, 4.000 s | 120 frames, 4.000 s |
| Audio | 48 kHz stereo AAC, 4.000 s | 48 kHz stereo AAC, 4.000 s |
| Render call elapsed | 250.59 s | 217.63 s |

Both renders used software WebGL with two workers. The calls ran partly concurrently. Times exclude setup, bundling, review and final audio remux. These are measurements on this host. Local and hosted results will vary.

The video streams were rendered at native resolution. FFmpeg copied each H.264 stream and encoded the uncompressed mix to trim AAC container padding. FFprobe measured the video, audio and container durations separately. FFmpeg decoded both files without errors. Sampled stills, preview sequences, final frame sheets and the final audio were reviewed. Caption alignments were authored by ear for these short recordings. The synthesized voice and separate effects were generated for this project with Sound. No third-party music or uploaded character art is used.

## Checks performed

- Installed pinned dependencies and checked the dependency tree with npm ls. The standalone handoff installed from its lockfile with npm ci using the local npm cache.
- Strict TypeScript compilation and 30 automated tests passed. Re-run with npm run verify. The tests cover timeline allocation, media duration, cached mixing, deterministic pose seeking, spline continuity, root travel, hand attachment and release, joint targeting, two-character IK, first-person lens placement, registration, malformed JSON, missing references and timing conflicts.
- Regenerated and checked the 27-entry catalog and input schemas. The visual-only handoff includes 23 assets and excludes the four audio files. Ran the isolated pack checker and rendered reference gesture and butterfly samples.
- Rendered both full preview cuts and a selected rooftop interval. Adjusted silhouette framing, the butterfly path and contact offset after inspection. A separate two-scene exchange fixture exercised the fade and shoulder camera in a selected preview interval. Its silent track is deliberate.
- The final CLI includes audio finalization automatically. A short full-resolution frame range was exported with this version after the two full demos were rendered. A separate short range tested the no-voice path.
- The cloud host blocked Node network-interface enumeration. A host-only loopback fallback was used for the local preview server. The distributed project uses standard Node APIs. The standard browser was downloaded by Remotion. Direct SwiftShader and ANGLE modes failed to initialize WebGL here. The configured swangle mode worked.

## Concurrency measurement

Preview test on the indoor story, frames 65–76 inclusive, 360 × 640. Each run used the same warmed bundle. Total time includes browser and encoder startup. This short benchmark is sufficient to choose a local starting point. Benchmark again with representative scenes.

| Workers | Seconds |
| --- | --- |
| 1 | 5.80 |
| 2 | 5.29 |
| 4 | 5.99 |

## Scope and limits

**Implemented** — Approved static pack imports, indexed catalog, strict input parsing, semantic validation, environment anchors, procedural H1 anatomy, layered motion, two-bone reach, gaze and object attachment, animated lenses and lights, effects, transition overlays, word captions, narration-driven timing, normalized voice and audio ducking, local caching, previews, rendering and a manual GitHub Actions workflow.

**Experimental** — The H1 GLTF/GLB adapter, camera-continuity blend, custom variants and arbitrary third-party packs require integration testing with actual production assets. The reference gesture solver works within the arm's reach. It has no collision solver, anatomical joint-limit optimizer, foot planting, automatic path planning or cloth simulation. Walk regions are metadata. Camera safety is a bounding box. The sample pack is intentionally small and stylized.

**Unverified externally** — No private repository was created or pushed. There was no authenticated GitHub CLI session. The Actions workflow was supplied as source and was not run on GitHub. No external production GLTF character, remote TTS endpoint, local Piper model, Windows installation or external asset store was available for end-to-end testing. The examples use local WAV inputs. The TTS adapters are optional. Visual quality and viewer retention cannot be established by automated checks.

**Future work** — Larger asset packs, automatic transcription, automatic retargeting and optional model orchestration remain outside v1. The provided web workflow relies on a human or an assistant to write story JSON and review previews.
