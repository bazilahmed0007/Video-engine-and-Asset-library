# Story jobs

Read one relevant example in videos/. Extract setting, cast, gestures, targets, camera, effects and audio needs. Search with `npm run find -- TAGS`. Prefer compatible reviewed assets. Report gaps explicitly. Never substitute a misleading asset.

Write only the requested videos/NAME.json and necessary audio or word data. Use defaults. Narration sets the length. Word times are milliseconds. Scene motion uses normalized progress. Check contracts/Scene.schema.json only for unfamiliar fields. Preserve cast and staging across cuts.

Run validate, inspect stills and a preview, then render the MP4. Use `npm run render -- NAME`. Report actual output and verification. Without tools, return JSON and gaps. Never claim a render you did not run.

For a genuine extension use the matching contract. Review code before registration. Check, test, refresh the catalog and preview. Keep secrets and generated output out of Git.

## Cast assets

For people and body motion, check `AssetCatalog.json` for ids containing `cast_` (characters `actor.cast_*`, looks `look.cast_*`, clips `anim.cast_*`). They are not yet marked reviewed. See `videos/cast_roster.json` and `videos/cast_actions.json` for usage. Pivot clips also need matching `rotate` keys, as in `cast_actions.json`.
