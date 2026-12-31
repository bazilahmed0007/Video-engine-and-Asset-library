import * as T from 'three';

/** One cross-section: height, half width, half depth, depth centre, squareness (2 = ellipse). */
export type Ring = [y: number, rx: number, rz: number, z?: number, n?: number];
const SEG = 36;
const cache = new Map<string, T.BufferGeometry>();

/**
 * Continuous shell through elliptical rings, listed bottom to top.
 * gap removes an arc (radians) centred on the +Z face, for hairlines and open coats.
 */
export function loft(key: string, rings: Ring[], gap = 0) {
  const hit = cache.get(key);
  if (hit) return hit;
  const pos: number[] = [],
    index: number[] = [],
    row = SEG + 1;
  for (const [y, rx, rz, z = 0, n = 2] of rings)
    for (let i = 0; i <= SEG; i++) {
      const a = gap / 2 + ((Math.PI * 2 - gap) * i) / SEG,
        s = Math.sin(a),
        c = Math.cos(a),
        k = (v: number) => Math.sign(v) * Math.abs(v) ** (2 / n);
      pos.push(rx * k(s), y, z + rz * k(c));
    }
  for (let j = 0; j < rings.length - 1; j++)
    for (let i = 0; i < SEG; i++) {
      const a = j * row + i;
      index.push(a, a + 1, a + row, a + 1, a + row + 1, a + row);
    }
  if (!gap)
    for (const [j, up] of [
      [0, false],
      [rings.length - 1, true],
    ] as const) {
      const [y, , , z = 0] = rings[j],
        centre = pos.length / 3;
      pos.push(0, y, z);
      for (let i = 0; i < SEG; i++) {
        const a = j * row + i;
        index.push(...(up ? [centre, a, a + 1] : [centre, a + 1, a]));
      }
    }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  // Weld normals across the wrap seam so closed shells shade without a crease.
  if (!gap) {
    const normal = g.getAttribute('normal') as T.BufferAttribute;
    for (let j = 0; j < rings.length; j++) {
      const a = j * row,
        b = a + SEG;
      const v = new T.Vector3()
        .fromBufferAttribute(normal, a)
        .add(new T.Vector3().fromBufferAttribute(normal, b))
        .normalize();
      normal.setXYZ(a, v.x, v.y, v.z);
      normal.setXYZ(b, v.x, v.y, v.z);
    }
  }
  cache.set(key, g);
  return g;
}

const materials = new Map<string, T.MeshStandardMaterial>();
export function cloth(color: string, roughness = 0.76) {
  const key = color + roughness;
  let m = materials.get(key);
  if (!m) {
    // Scene params are bounded by hex validation; this cap guards long preview sessions.
    if (materials.size > 256) materials.clear();
    m = new T.MeshStandardMaterial({ color, roughness, side: T.DoubleSide });
    materials.set(key, m);
  }
  return m;
}

export function Shell({
  id,
  rings,
  c,
  gap = 0,
  rough,
}: {
  id: string;
  rings: Ring[];
  c: string;
  gap?: number;
  rough?: number;
}) {
  return (
    <mesh
      dispose={null}
      castShadow
      receiveShadow
      geometry={loft(id, rings, gap)}
      material={cloth(c, rough)}
    />
  );
}
