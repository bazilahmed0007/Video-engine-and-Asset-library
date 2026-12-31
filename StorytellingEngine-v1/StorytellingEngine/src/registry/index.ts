import { approved } from '../../packs';
import type { Asset, Category, Driver, Manifest } from '../../contracts/api';
export class Index {
  byId = new Map<string, Manifest>();
  byTag = new Map<string, Set<string>>();
  byCategory = new Map<string, Set<string>>();
  constructor(public list: Manifest[]) {
    for (const m of list) {
      if (this.byId.has(m.id)) throw Error('duplicate asset ' + m.id);
      this.byId.set(m.id, m);
      const put = (index: Map<string, Set<string>>, k: string) => {
        if (!index.has(k)) index.set(k, new Set());
        index.get(k)!.add(m.id);
      };
      put(this.byCategory, m.category);
      for (const tag of m.tags) put(this.byTag, tag.toLowerCase());
    }
    const seen = new Set<string>();
    const check = (id: string, path: string[]) => {
      if (seen.has(id)) return;
      const m = this.byId.get(id);
      if (!m) throw Error(path.join(' → ') + ' missing dependency ' + id);
      if (path.includes(id)) throw Error('dependency cycle ' + id);
      for (const d of m.dependencies) check(d, [...path, id]);
      seen.add(id);
    };
    for (const id of this.byId.keys()) check(id, []);
  }
  search(q: string[], category?: string, compatibility?: string[], limit = 6) {
    const score = new Map<string, number>();
    for (const raw of q) {
      const tag = raw.toLowerCase();
      for (const id of this.byTag.get(tag) ?? []) score.set(id, (score.get(id) ?? 0) + 1);
      if (this.byId.has(tag)) score.set(tag, 100);
    }
    const ids = q.length
      ? [...score.keys()]
      : [...(category ? (this.byCategory.get(category) ?? []) : this.byId.keys())];
    return ids
      .map((id) => this.byId.get(id)!)
      .filter(
        (m) =>
          (!category || m.category === category) &&
          (!compatibility || m.requires.every((v) => compatibility.includes(v))),
      )
      .sort(
        (a, b) =>
          Number(b.validated) - Number(a.validated) || (score.get(b.id) ?? 0) - (score.get(a.id) ?? 0),
      )
      .slice(0, limit);
  }
}
export const registry = new Index(approved.map((x) => x.meta));
const entries = new Map<string, Asset>(approved.map((a) => [a.meta.id, a]));
export function get<C extends Category>(category: C, id: string): Driver[C] {
  const a = entries.get(id);
  if (!a || a.meta.category !== category) throw Error('missing ' + category + ' ' + id);
  return a.driver as Driver[C];
}
