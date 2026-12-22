// Shared materials keyed by their parameters. Shared materials must never be
// mutated by components (hover highlighting swaps in clones instead) and are
// never disposed: there are only a few dozen of them.

import { DoubleSide, MeshStandardMaterial, type Side } from 'three';

const cache = new Map<string, MeshStandardMaterial>();

export function getMaterial(
  color: string,
  opts: { roughness?: number; metalness?: number; side?: Side; emissive?: string; emissiveIntensity?: number } = {},
): MeshStandardMaterial {
  const key = JSON.stringify([color, opts]);
  let m = cache.get(key);
  if (!m) {
    m = new MeshStandardMaterial({
      color,
      roughness: opts.roughness ?? 0.7,
      metalness: opts.metalness ?? 0,
      emissive: opts.emissive ?? '#000000',
      emissiveIntensity: opts.emissiveIntensity ?? 1,
    });
    if (opts.side !== undefined) m.side = opts.side;
    m.userData.shared = true;
    cache.set(key, m);
  }
  return m;
}

export const doubleSide = DoubleSide;
