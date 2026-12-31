# StorytellingEngine v1

Create a vertical short from a JSON story, reusable 3D packs, local voice recordings and optional word times. The same Remotion composition runs each story. No LLM service or speech subscription is required to reproduce the examples.

## Run the examples

Unzip the project. Open a terminal in the folder with package.json. Use Node 24 with npm, and install FFmpeg and FFprobe on PATH. Confirm with `node -v`, `ffmpeg -version` and `ffprobe -version`. Use the same terminal after installation. The first render needs a compatible Remotion browser and internet access for that download.

```sh
npm ci
npm run verify
npm run preview -- night
npm run render -- night
npm run render -- dawn
```

Watch `out/night-preview.mp4` before the final run. The finals are `out/night.mp4` and `out/dawn.mp4`. Both use 120 frames at 30 fps, 1080 × 1920 H.264 with AAC. The delivered copies are titled Behind You and It Came Back. The two-scene `exchange` fixture has no spoken track.

## Make the next story

1. Write the hook and narration. Ask a web assistant for scene requirements. Supply AGENTS.md, the small relevant search result and one example. Only expose more contracts if needed.
2. Search before adding assets. For example, `npm run find -- indoor suspense`, `npm run find -- walk --category=animation --with=rig.h1` or `npm run find -- prop.monarch`. The command ranks exact ID and tag hits with reviewed assets first. It reports terms with no compatible matches. It does literal tag matching. Check the shortlist for narrative fit. The full index is AssetCatalog.json.
3. Record or import a WAV or MP3 under public/audio. Register the file in packs/audio.ts using a stable audio ID. Add word timestamps in milliseconds. See public/audio/night.json. Use the final recording as the narration master.
4. Save a new configuration as `videos/my_story.json`. Keep the basename lowercase with digits, underscores or hyphens. Start from night.json for suspense, dawn.json for character interaction or exchange.json for multiple scenes. Use contracts/Scene.schema.json for a JSON editor. The Zod validator adds semantic checks.
5. Run `npm run validate -- my_story`, `npm run still -- my_story` and `npm run preview -- my_story`. Inspect timing, gestures, gaze, continuity and mobile readability. Adjust the configuration and render a short segment again.
6. Run `npm run render -- my_story`. The output is `out/my_story.mp4`. Reusing a basename replaces the previous output. Move any versions you want to keep first. A segment render also uses the same output name.
7. When a requirement truly needs a new reusable asset, choose the corresponding numbered contract. Review and test the code before registering it. Run `npm run catalog` after changing manifests or schema. Store project changes in the private repository.

Minimal silent input, including a camera move and a character reaction:

```json
{
  "version": 1,
  "id": "knock",
  "scenes": [{
    "id": "room",
    "seconds": 4,
    "actors": [{"id":"kai","tracks":[{"clip":"anim.breathe"},{"clip":"anim.startle","from":0.55}]}],
    "camera": {"look":"kai.head","path":[[0,[0,1.5,2.4]],[1,[0.38,1.49,1.36]]]}
  }]
}
```

## Preview and render commands

| Command after npm run | Result |
| --- | --- |
| `check` | Strict TypeScript check |
| `verify` | Types, tests, catalog freshness and demo validation |
| `pack -- actor.kai` | Metadata and interface checks for one asset |
| `sample -- anim.offer 39` | Isolated 360 × 640 pack still |
| `studio -- night` | Remotion Studio with compiled props. Restart after changing the JSON |
| `still -- night --frames=5,60,115` | Selected PNGs. Without frame numbers, sample each scene |
| `preview -- dawn --from=55 --to=82 --width=360` | Inclusive zero-based preview interval |
| `bench -- night --from=65 --to=76` | Compare 1, 2 and 4 workers on the same interval |
| `render -- night --jobs=2 --crf=16` | Full quality. Add `--test` for non-production test renders |

Preview defaults to 360 px wide, keeps the authored camera and timeline, and omits expensive shadows and antialiasing. Add `--full` to still or bench for final quality. Set width, height, fps and seed at the top level. Use even pixel dimensions. The renderer uses Remotion's headless browser with software WebGL via swangle. Measure a representative shot when changing hardware. On a memory-constrained system start with one worker.

## Authoring guide

- **Timing** — The narration length fixes the nearest total frame count. A scene can fix seconds or share the remaining frames by weight. An inclusive zero-based endWord pins the corresponding scene boundary to that word's end. Leave the last boundary open to retain a quiet tail. Without a narration master every scene needs seconds. Times in vector paths, tracks and action envelopes are fractions of the scene. Audio events use seconds. Word files use absolute milliseconds.
- **Movement** — Use at, rot, scale and optional move or rotate paths made of [progress, vector] pairs. Paths override static values. Vector easing supports smooth, linear, hold and time-aware cubic Hermite spline. Use clip, from, to, weight, speed, loop and fade on tracks. Contributions are additive. A non-faded clip holds its terminal pose. Reuse the same actor, variant and settings across cuts. Scene-local transforms restart at each cut.
- **Targets** — Vectors are world coordinates. Named points include env.spawn, env.center, kai.chest, kai.eyes, kai.handL, a prop ID or a declared prop socket. Actor placement can refer to prior actors and environment points. Prop placement can also refer to prior props. Avoid circular dependencies. The character faces +Z, with Y up, in meters. Rotation uses radians. See contracts/Rig.md.
- **Interaction** — Actions on an actor support move, lookAt, reach, interact, hold, attach and detach. Use target, hand L or R, normalized from and to, and an optional offset. Movement eases toward the target. Reach and interact solve a two-bone arm. Hold follows a wrist over a window. Attach persists from its start to a detach. Use the prop's offset as the local wrist offset and animate its orientation separately. On detach the prop rejoins its authored path. Line up the two positions at release. These are directed interactions with no dynamics solver.
- **Camera** — Choose a preset, vector path, look target, optional moving aim offset, rotation keys, FOV, orbit radians and subtle handheld intensity. A mount changes the path to local offsets. See presets/ for POV, shoulder and wide camera objects to copy into a scene. Setting bounds to false permits exterior angles. The environment's axis-aligned box cannot detect furniture or occluded faces.
- **Lighting and cuts** — Select the light preset, power curve, optional Kelvin temperature and fog [hex,density]. The reference lights support params.shadow in pixels, with 0 disabling it. Use effects for seeded rain or motes. An incoming transition can be cut, fade, occlude or carry. Carry blends lens position, aim, rotation offsets and FOV. Match cuts use matching poses and camera keys across a hard cut.
- **Captions** — Pass words inline or as audio/name.json. Fields are text, startMs and endMs, plus optional emphasis and pageBreakAfter. Use captions.enabled, font, size relative to width, y relative to height, group, color and accent. The default condensed font is bundled locally. Confirm line breaks and platform overlays when changing fonts or language.
- **Audio** — A narration is a registered audio ID. Additional events use asset, kind, at, volume and fade. Use dialogue with an optional actor speaker ID, background for a looped bed, or sfx. Normalize speech and duck the background using the speech waveform. FFmpeg builds a 48 kHz stereo master and applies fades and peak limiting. Finalization copies the video stream and encodes AAC from the master. Use only recordings and music you have permission to use.

## Optional voice generation

The video configuration can only reference registered files. To generate a recording separately, use an installed local Piper executable and model with `npm run voice -- piper script.txt path/to/model.onnx`. For an authorized HTTPS endpoint compatible with the model, voice, input and response_format fields, set TTS_URL and optionally TTS_KEY outside the repository. Run `npm run voice -- http script.txt MODEL VOICE`. Only this explicit HTTP command transmits the script. Check pricing and permissions with your provider before use. Neither option generates word times. Supply them from a provider or align them yourself. Review delivery and pronunciation before building the timeline. Set TTS_REVISION to invalidate voice cache entries when a model changes.

## Private GitHub setup

Create an empty **private** repository in your own account. Do not initialize it with a README. Authenticate Git locally. In the extracted project directory run the following after replacing YOUR_USER.

```sh
git init -b main
git add .
git status --short
git commit -m "Add storytelling engine and demonstration stories"
git remote add origin https://github.com/YOUR_USER/StorytellingEngine.git
git push -u origin main
```

Check the staged file list before committing. The ZIP includes the hidden .github folder. Git excludes dependencies, output MP4s, cache files, generated mixes and credentials. Keep secrets outside public/. For larger resources, use Git LFS for specific model files or restore versioned objects from private storage into public/ before validation. Keep the same local file names and verify checksums. LFS checkout is enabled in the workflow.

Grant read access to contributors who only need the contracts. Use separate branches and reviewed pull requests for pack changes. A private repository does not grant ChatGPT or Claude accounts automatic access. Use the developer ZIP for chats without a repository integration. Give write and Actions permissions only to trusted maintainers. Do not share login credentials.

Commit the JSON, media, catalog and any reviewed pack changes. On GitHub open **Actions → Render story → Run workflow**. Enter the basename, select preview and download the resulting artifact. Rerun with final after review. The workflow uses read-only repository permissions and uploads the MP4 as a run artifact. It never publishes to social platforms. Configure the optional REMOTION_LICENSE_KEY through repository secrets if applicable. Review your Remotion licensing requirements before production use. A trusted self-hosted runner with Node, browser dependencies and FFmpeg can replace the hosted runner. Benchmark it independently.

## Where to extend

| Interface | Responsibility |
| --- | --- |
| contracts/schema.ts and src/core/validate.ts | Strict parsing, media checks, compatibility and sampled transforms |
| src/registry and packs/index.ts | Indexed lookup and reviewed static registration |
| src/timeline | Word boundaries and frame scheduling |
| src/animation and contracts/rig.ts | Layered poses, root travel, joint matrices and interactions |
| src/camera and packs/cinematography | Lens, lights, effects of camera presets and boundary transitions |
| src/core/Stage.tsx and Model.tsx | ThreeCanvas, environment, actor, prop, effect and GLTF driver rendering |
| src/audio and src/captions | Audio mastering, muxing and frame-driven word emphasis |
| scripts/run.ts | Validation, Studio, stills, benchmarking, cached bundles and final MP4 |
| harness and contracts/DEVELOPMENT.md | Individual pack development and tests |

The browser bundle is keyed by source, dependencies and contracts. JSON-only changes reuse it. Mixes and generated speech use content hashes. Clear .cache and public/generated to rebuild cached intermediates. Keep source recordings and word files. Run one render command at a time per checkout to avoid shared output collisions. See Verification.md for measurements and limits.
