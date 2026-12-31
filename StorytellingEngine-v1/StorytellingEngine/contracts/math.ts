import type { V, Path, Scalar } from './schema';
export const clamp = (v: number, l = 0, h = 1) => Math.min(h, Math.max(l, v));
export const smooth = (v: number) => clamp(v) ** 2 * (3 - 2 * clamp(v));
export const blend = (a: number, b: number, u: number) => a + (b - a) * u;
export const vec = (fn: (i: number) => number): V => [fn(0), fn(1), fn(2)];
export const add = (a: V, b: V) => vec((i) => a[i] + b[i]);
export const lerp = (a: V, b: V, u: number) => vec((i) => blend(a[i], b[i], u));
export const zero: V = [0, 0, 0];
export const scalar = (p: Scalar, t: number) => {
  if (typeof p === 'number') return p;
  const k = p.findIndex(([x]) => x > t);
  if (k <= 0) return p[k === 0 ? 0 : p.length - 1][1];
  return blend(p[k - 1][1], p[k][1], smooth((t - p[k - 1][0]) / (p[k][0] - p[k - 1][0])));
};
export function sample(p: Path | undefined, t: number, fallback: V = zero, ease = 'smooth'): V {
  if (!p) return fallback;
  const k = p.findIndex(([x]) => x > t);
  if (k <= 0) return p[k === 0 ? 0 : p.length - 1][1];
  const [start, a] = p[k - 1],
    [end, b] = p[k],
    d = end - start,
    v = (t - start) / d;
  if (ease !== 'spline') return lerp(a, b, ease === 'linear' ? v : ease === 'hold' ? 0 : smooth(v));
  const prev = p[k - 2] || p[k - 1],
    next = p[k + 1] || p[k];
  return vec(
    (i) =>
      blend(a[i], b[i], smooth(v)) +
      d *
        v *
        (1 - v) *
        (((1 - v) * (b[i] - prev[1][i])) / (end - prev[0]) -
          (v * (next[1][i] - a[i])) / (next[0] - start)),
  );
}
export function rand(seed: number, index: number) {
  let x = Math.imul(seed + index * 314159, 0x45d9f3b);
  x = Math.imul(x ^ (x >>> 16), 0x45d9f3b);
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
}
