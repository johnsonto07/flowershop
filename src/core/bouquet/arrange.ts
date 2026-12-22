// Automatic arrangement: places stems on a dome using a sunflower spiral.
// Center-ring flowers go in the middle and stand tallest; filler ends up on
// the outside, a little lower.

import { createRng, hashString } from '../rng';
import type { FlowerRegistry } from '../flowers/registry';
import type { ArrangementRing, StemPlacement } from '../types';
import { stemLengthFor } from './geometry';

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
const RING_ORDER: Record<ArrangementRing, number> = { center: 0, middle: 1, outer: 2 };

export interface ArrangeOptions {
  /** Seed for the small jitter. Defaults to a hash of the stem ids. */
  seed?: number | string;
  /** Base bloom height above the binding point, meters. */
  crownHeight?: number;
}

export function autoArrange(
  stems: StemPlacement[],
  registry: FlowerRegistry,
  options: ArrangeOptions = {},
): StemPlacement[] {
  if (stems.length === 0) return [];
  const rng = createRng(options.seed ?? hashString(stems.map((s) => s.id).join('|')));
  const crown = options.crownHeight ?? 0.24;

  const ordered = stems
    .map((s, index) => ({ s, index, def: registry.get(s.flowerId) }))
    .sort((a, b) => {
      const ra = RING_ORDER[a.def?.arrangement.ring ?? 'middle'];
      const rb = RING_ORDER[b.def?.arrangement.ring ?? 'middle'];
      if (ra !== rb) return ra - rb;
      const wa = a.def?.arrangement.weight ?? 1;
      const wb = b.def?.arrangement.weight ?? 1;
      if (wa !== wb) return wb - wa;
      return a.index - b.index;
    });

  const n = ordered.length;
  // Average bloom radius sets how wide the dome spreads.
  const avgBloom =
    ordered.reduce((sum, o) => sum + (o.def?.bloom.radius ?? 0.04), 0) / Math.max(1, n);
  const spreadRadius = Math.min(0.2, avgBloom * 1.25 * Math.sqrt(n));

  const placed = ordered.map((o, i) => {
    const r = n === 1 ? 0 : spreadRadius * Math.sqrt((i + 0.5) / n);
    const angle = i * GOLDEN_ANGLE + rng.range(-0.15, 0.15);
    const x = r * Math.cos(angle);
    const z = r * Math.sin(angle);
    // Dome: lower toward the rim.
    const h = crown - 1.4 * r * r + rng.range(-0.012, 0.012);
    const length = stemLengthFor(r, h);
    const clamped = registry.clampStemLength(o.s.flowerId, length);
    const stem: StemPlacement = {
      ...o.s,
      position: [round(x), 0, round(z)],
      rotation: [round(rng.range(-0.12, 0.12)), round(rng.range(0, Math.PI * 2)), round(rng.range(-0.12, 0.12))],
      stemLength: round(clamped),
    };
    return { index: o.index, stem };
  });

  // Return in the caller's original order so list UIs stay stable.
  return placed.sort((a, b) => a.index - b.index).map((p) => p.stem);
}

function round(v: number): number {
  return Math.round(v * 10000) / 10000;
}

/**
 * Position for one new stem without disturbing existing ones: the next free
 * slot on the same sunflower spiral auto-arrange uses.
 */
export function placeNewStem(
  existing: StemPlacement[],
  stem: StemPlacement,
  registry: FlowerRegistry,
): StemPlacement {
  const n = existing.length + 1;
  const i = existing.length;
  const def = registry.get(stem.flowerId);
  const bloom = def?.bloom.radius ?? 0.04;
  const r = n === 1 ? 0 : Math.min(0.2, bloom * 1.25 * Math.sqrt(n) * Math.sqrt((i + 0.5) / n));
  const angle = i * GOLDEN_ANGLE;
  const h = 0.24 - 1.4 * r * r;
  return {
    ...stem,
    position: [round(r * Math.cos(angle)), 0, round(r * Math.sin(angle))],
    rotation: [0, round((i * 1.7) % (Math.PI * 2)), 0],
    stemLength: round(registry.clampStemLength(stem.flowerId, stemLengthFor(r, h))),
  };
}
