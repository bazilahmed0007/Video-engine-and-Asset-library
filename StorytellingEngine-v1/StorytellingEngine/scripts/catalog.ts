import { z } from 'zod';
import fs from 'node:fs';
import { Story, Words } from '../contracts/schema';
import { registry } from '../src/registry';
import { check } from '../harness/check';
const strict = process.argv.includes('--check');
function output(name: string, x: unknown) {
  const data = JSON.stringify(x, null, 2) + '\n';
  if (strict) {
    if (!fs.existsSync(name) || fs.readFileSync(name, 'utf8') !== data)
      throw Error('Run npm run catalog to refresh ' + name);
  } else fs.writeFileSync(name, data);
}
check();
output('AssetCatalog.json', registry.list);
output('contracts/Scene.schema.json', z.toJSONSchema(Story, { io: 'input' }));
output('contracts/Words.schema.json', z.toJSONSchema(Words, { io: 'input' }));
console.log(registry.list.length, 'assets · schemas and catalog', strict ? 'current' : 'exported');
