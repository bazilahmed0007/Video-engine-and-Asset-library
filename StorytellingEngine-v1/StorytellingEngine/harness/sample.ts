import { check } from './check';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { approved } from '../packs';
const [id, frame = '30', raw = '{}'] = process.argv.slice(2);
if (!id || !/^([0-9]|[1-5][0-9])$/.test(frame))
  throw Error('sample -- asset.id [frame 0..59] [params JSON]');
check(id);
const cat = approved.find((x) => x.meta.id === id)!.meta.category;
if (['audio', 'rig', 'material', 'texture'].includes(cat))
  throw Error('Test metadata with pack, preview its consuming component with sample.');
fs.mkdirSync('out', { recursive: true });
const props = 'out/' + id + '.props.json';
fs.writeFileSync(props, JSON.stringify({ id, params: JSON.parse(raw) }));
execFileSync(
  process.execPath,
  [
    'node_modules/@remotion/cli/remotion-cli.js',
    'still',
    'harness/preview.tsx',
    'Pack',
    'out/' + id + '.png',
    '--props=' + props,
    '--frame=' + frame,
    '--gl=swangle',
    '--overwrite',
    '--log=error',
  ],
  { stdio: 'inherit' },
);
console.log('out/' + id + '.png');
