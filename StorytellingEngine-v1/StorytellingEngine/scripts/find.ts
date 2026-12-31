import { registry } from '../src/registry';
const args = process.argv.slice(2),
  flag = (k: string) => args.find((s) => s.startsWith('--' + k + '='))?.split('=')[1];
const q = args.filter((s) => !s.startsWith('--')).flatMap((s) => s.toLowerCase().split(/\s+/));
const category = flag('category'),
  compat = flag('with')?.split(',');
const hits = registry.search(q, category, compat, Math.min(Number(flag('limit') || 6), 24));
const missing = q.filter((term) => !registry.search([term], category, compat, 1).length);
console.log(
  JSON.stringify({
    hits: hits.map((a) => [a.id, a.description, Object.keys(a.parameters), a.requires]),
    missing,
  }),
);
