// Pure stem geometry. Stems converge at the binding point (the bouquet
// origin, where the ribbon ties). Each stem is a straight line from below the
// binding point up through it to the bloom. Stem length sets bloom height:
// longer stems stand taller.

import type { StemPlacement, Vec3 } from '../types';

/** Length of stem left below the binding point. */
export const STEM_TAIL = 0.16;
/** Shortest visible stem above the binding point. */
export const MIN_ABOVE = 0.08;

export interface StemGeometry {
  bloomCenter: Vec3;
  /** Unit vector from binding point toward the bloom. */
  direction: Vec3;
  /** Lower end of the stem, below the binding point. */
  stemEnd: Vec3;
  aboveLength: number;
}

export function computeStemGeometry(stem: Pick<StemPlacement, 'position' | 'stemLength'>): StemGeometry {
  const [x, yNudge, z] = stem.position;
  const above = Math.max(MIN_ABOVE, stem.stemLength - STEM_TAIL);
  const spread = Math.hypot(x, z);
  // If the requested spread is wider than the stem can reach, pull it in.
  const maxSpread = above * 0.92;
  const k = spread > maxSpread ? maxSpread / spread : 1;
  const sx = x * k;
  const sz = z * k;
  const h = Math.sqrt(Math.max(above * above - sx * sx - sz * sz, 1e-6));
  const bloomCenter: Vec3 = [sx, h + yNudge, sz];
  const len = Math.hypot(bloomCenter[0], bloomCenter[1], bloomCenter[2]) || 1;
  const direction: Vec3 = [bloomCenter[0] / len, bloomCenter[1] / len, bloomCenter[2] / len];
  const stemEnd: Vec3 = [-direction[0] * STEM_TAIL, -direction[1] * STEM_TAIL, -direction[2] * STEM_TAIL];
  return { bloomCenter, direction, stemEnd, aboveLength: above };
}

/** Stem length that puts the bloom at height h with horizontal spread r. */
export function stemLengthFor(r: number, h: number): number {
  return Math.hypot(r, h) + STEM_TAIL;
}
