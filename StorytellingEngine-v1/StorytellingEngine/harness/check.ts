import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { approved } from '../packs';
import { joints, links } from '../contracts/rig';
import type { Asset, Clock, Lens } from '../contracts/api';
export function checkModel(file: string, character: boolean) {
  if (!/^models\/[\w./-]+\.(glb|gltf)$/.test(file) || file.includes('..'))
    throw Error('Use local models/*.glb or .gltf');
  const bytes = fs.readFileSync('public/' + file);
  if (file.endsWith('.glb')) assert.equal(bytes.toString('ascii', 0, 4), 'glTF', 'GLB header');
  const model = JSON.parse(
    file.endsWith('.glb') ? bytes.toString('utf8', 20, 20 + bytes.readUInt32LE(12)) : bytes.toString(),
  );
  assert.equal(model.asset.version, '2.0');
  for (const item of [...(model.buffers ?? []), ...(model.images ?? [])]) {
    const uri = item.uri as string | undefined;
    if (!uri || uri.startsWith('data:')) continue;
    assert(
      /^[a-zA-Z0-9_./-]+$/.test(uri) &&
        !uri.includes('..') &&
        !uri.startsWith('/') &&
        fs.existsSync(path.join('public', path.dirname(file), uri)),
      'Unsafe or absent GLTF resource ' + uri,
    );
  }
  if (!character) return;
  assert(model.skins?.length, 'H1 requires a skin');
  const nodes = model.nodes as {
    name?: string;
    translation?: number[];
    rotation?: number[];
    scale?: number[];
    children?: number[];
    matrix?: number[];
  }[];
  const idx = (s: string) => nodes.findIndex((n) => n.name === s);
  const near = (a: number[], b: number[]) =>
    a.length === b.length && a.every((x, i) => Math.abs(x - b[i]) < 1e-4);
  for (const j of joints) {
    const n = nodes[idx(j)];
    assert(n && nodes.filter((o) => o.name === j).length === 1, 'Missing or duplicate H1 joint ' + j);
    const [parent, v] = links[j];
    assert(
      !n.matrix &&
        near(n.translation ?? [0, 0, 0], v) &&
        near(n.rotation ?? [0, 0, 0, 1], [0, 0, 0, 1]) &&
        near(n.scale ?? [1, 1, 1], [1, 1, 1]),
      'H1 rest mismatch ' + j,
    );
    if (parent !== 'root')
      assert(nodes[idx(parent)]?.children?.includes(idx(j)), 'H1 parent mismatch ' + j);
  }
}
export function check(id?: string, assets: Asset[] = approved) {
  const ids = new Set(assets.map((a) => a.meta.id));
  assert.equal(ids.size, assets.length, 'Duplicate asset id');
  if (id) assert(ids.has(id), 'Unknown asset ' + id);
  for (const { meta: m, driver: d } of assets) {
    if (id && m.id !== id) continue;
    assert(
      m.api === 1 && /^[a-z][a-z0-9_.-]*$/.test(m.id) && /^\d+\.\d+\.\d+$/.test(m.version),
      m.id + ' name or version',
    );
    assert(
      m.tags.length && m.description && m.source && m.license && fs.existsSync(m.location),
      m.id + ' metadata or location',
    );
    for (const req of m.dependencies) assert(ids.has(req), m.id + ' missing ' + req);
    if (typeof d === 'object' && 'model' in d && typeof d.model === 'string')
      checkModel(d.model, m.category === 'character');
    if (
      m.category === 'environment' &&
      'area' in d &&
      typeof d.area === 'object' &&
      !Array.isArray(d.area)
    ) {
      assert(
        'center' in d.area.anchors && d.area.walk.length,
        'Environment needs center and walk bounds',
      );
      assert.deepEqual([...Object.keys(d.area.anchors)].sort(), [...m.anchors].sort());
    }
    if (m.category === 'audio' && 'file' in d)
      assert(fs.existsSync('public/' + d.file), m.id + ' audio');
    for (const u of [0, 0.31, 1]) {
      const c: Clock = { u, t: 2 * u, duration: 2, quality: 'preview', params: {}, seed: 1 };
      const view: Lens = { position: [0, 1, 3], target: [0, 1, 0], fov: 45 };
      if (['animation', 'camera', 'transition'].includes(m.category)) {
        const run = () => (d as (c: Clock, l: Lens) => object)(c, structuredClone(view));
        const result = run();
        assert.deepEqual(result, run(), m.id + ' not reproducible');
        assert(!JSON.stringify(result).includes('null'), m.id + ' invalid number');
        if ('angles' in result)
          for (const name of Object.keys(result.angles as object))
            assert(name in links, m.id + ' unknown joint ' + name);
      }
    }
  }
}
if (/[/\\]check\.(ts|js)$/.test(process.argv[1] ?? '')) {
  check(process.argv[2]);
  console.log('Pack contract checks passed', process.argv[2] ?? approved.length);
}
