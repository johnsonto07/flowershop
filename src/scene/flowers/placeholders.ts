// Procedural placeholder blooms, one distinct silhouette per variety, used
// until a GLB is supplied. Each kind is built once and shared. Local space:
// bloom center at the origin, +y points away from the stem.

import {
  BufferGeometry,
  ConeGeometry,
  CylinderGeometry,
  IcosahedronGeometry,
  LatheGeometry,
  SphereGeometry,
  TorusGeometry,
  Vector2,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { createRng } from '../../core/rng';
import type { PlaceholderKind } from '../../core/types';

export interface PlaceholderParts {
  /** Tinted with the chosen color variant. */
  petals: BufferGeometry;
  /** Optional untinted detail (centers, little branches). */
  accent?: BufferGeometry;
  accentColor?: string;
}

const cache = new Map<PlaceholderKind, PlaceholderParts>();

export function getPlaceholder(kind: PlaceholderKind): PlaceholderParts {
  let parts = cache.get(kind);
  if (!parts) {
    parts = build(kind);
    cache.set(kind, parts);
  }
  return parts;
}

type Part = BufferGeometry;

function prep(g: BufferGeometry): Part {
  // mergeGeometries needs matching attribute sets.
  const out = g.index ? g.toNonIndexed() : g;
  if (!out.getAttribute('uv')) throw new Error('placeholder geometry without uv');
  return out;
}

function merge(parts: Part[]): BufferGeometry {
  const merged = mergeGeometries(parts.map(prep), false);
  if (!merged) throw new Error('Failed to merge placeholder geometry');
  merged.computeBoundingSphere();
  return merged;
}

function build(kind: PlaceholderKind): PlaceholderParts {
  switch (kind) {
    case 'peony': {
      const rng = createRng('peony');
      const parts: Part[] = [];
      const core = new SphereGeometry(0.045, 16, 10);
      core.scale(1, 0.7, 1);
      core.translate(0, 0.012, 0);
      parts.push(core);
      // Two rings of ruffled outer petals.
      for (const [ring, count, radius, y, size] of [
        [0, 9, 0.05, -0.004, 0.032],
        [1, 7, 0.032, 0.018, 0.026],
      ] as const) {
        for (let i = 0; i < count; i++) {
          const a = (i / count) * Math.PI * 2 + ring * 0.3;
          const p = new SphereGeometry(size, 10, 6);
          p.scale(1.2, 0.45, 0.9);
          p.rotateZ(0.35 + rng.range(-0.1, 0.1));
          p.rotateY(-a);
          p.translate(Math.cos(a) * radius, y, Math.sin(a) * radius);
          parts.push(p);
        }
      }
      return { petals: merge(parts) };
    }
    case 'rose': {
      const cup = new LatheGeometry(
        [
          new Vector2(0.004, -0.03),
          new Vector2(0.025, -0.026),
          new Vector2(0.038, -0.008),
          new Vector2(0.041, 0.012),
          new Vector2(0.036, 0.026),
          new Vector2(0.031, 0.03),
        ],
        20,
      );
      const parts: Part[] = [cup];
      for (let i = 0; i < 3; i++) {
        const t = new TorusGeometry(0.024 - i * 0.007, 0.006, 6, 18);
        t.rotateX(Math.PI / 2);
        t.translate(0, 0.022 + i * 0.004, 0);
        parts.push(t);
      }
      const bud = new SphereGeometry(0.01, 8, 6);
      bud.translate(0, 0.03, 0);
      parts.push(bud);
      const sepals: Part[] = [];
      for (let i = 0; i < 5; i++) {
        const s = new ConeGeometry(0.008, 0.03, 4);
        s.rotateZ(Math.PI * 0.65);
        s.rotateY((i / 5) * Math.PI * 2);
        s.translate(0, -0.03, 0);
        sepals.push(s);
      }
      return { petals: merge(parts), accent: merge(sepals), accentColor: '#4d7a37' };
    }
    case 'tulip': {
      const parts: Part[] = [];
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2;
        const p = new SphereGeometry(0.024, 12, 10);
        p.scale(0.8, 1.9, 0.6);
        p.rotateZ(0.08);
        p.rotateY(-a);
        p.translate(Math.cos(a) * 0.009, 0.012, Math.sin(a) * 0.009);
        parts.push(p);
      }
      const inner = new SphereGeometry(0.02, 10, 8);
      inner.scale(1, 1.6, 1);
      inner.translate(0, 0.008, 0);
      parts.push(inner);
      return { petals: merge(parts) };
    }
    case 'ranunculus': {
      const parts: Part[] = [];
      const ball = new SphereGeometry(0.03, 14, 10);
      ball.scale(1.1, 0.75, 1.1);
      parts.push(ball);
      for (let i = 0; i < 5; i++) {
        const r = 0.032 - i * 0.0055;
        const t = new TorusGeometry(r, 0.0045, 6, 22);
        t.rotateX(Math.PI / 2);
        t.translate(0, -0.006 + i * 0.0065, 0);
        parts.push(t);
      }
      const center = new SphereGeometry(0.006, 8, 6);
      center.translate(0, 0.024, 0);
      return { petals: merge(parts), accent: merge([center]), accentColor: '#6f8f3a' };
    }
    case 'hydrangea': {
      const rng = createRng('hydrangea');
      const parts: Part[] = [];
      const base = new SphereGeometry(0.06, 10, 8);
      base.scale(1, 0.6, 1);
      parts.push(base);
      for (let i = 0; i < 46; i++) {
        // Points on the upper part of a dome.
        const u = rng.range(0, Math.PI * 2);
        const v = Math.acos(rng.range(0.05, 1));
        const r = 0.066;
        const f = new IcosahedronGeometry(rng.range(0.011, 0.015), 0);
        f.scale(1, 0.55, 1);
        f.translate(Math.sin(v) * Math.cos(u) * r, Math.cos(v) * r * 0.65, Math.sin(v) * Math.sin(u) * r);
        parts.push(f);
      }
      return { petals: merge(parts) };
    }
    case 'babys-breath': {
      const rng = createRng('babys-breath');
      const dots: Part[] = [];
      const twigs: Part[] = [];
      for (let b = 0; b < 7; b++) {
        const a = (b / 7) * Math.PI * 2 + rng.range(-0.3, 0.3);
        const lean = rng.range(0.3, 0.9);
        const len = rng.range(0.05, 0.08);
        const twig = new CylinderGeometry(0.0012, 0.0016, len, 4);
        twig.translate(0, len / 2, 0);
        twig.rotateZ(lean);
        twig.rotateY(a);
        twig.translate(0, -0.03, 0);
        twigs.push(twig);
        const tipX = Math.sin(lean) * len;
        const tipY = Math.cos(lean) * len - 0.03;
        for (let d = 0; d < 9; d++) {
          const s = new IcosahedronGeometry(rng.range(0.004, 0.0065), 0);
          const ox = tipX * rng.range(0.4, 1.15);
          const oy = tipY + rng.range(-0.02, 0.02);
          const oz = rng.range(-0.018, 0.018);
          // Rotate (ox, oz) around y by -a (matches twig.rotateY(a)).
          const x = ox * Math.cos(a) + oz * Math.sin(a);
          const z = -ox * Math.sin(a) + oz * Math.cos(a);
          s.translate(x, oy, z);
          dots.push(s);
        }
      }
      return { petals: merge(dots), accent: merge(twigs), accentColor: '#6f8f55' };
    }
    case 'generic':
    default: {
      const s = new SphereGeometry(0.035, 12, 8);
      return { petals: merge([s]) };
    }
  }
}
