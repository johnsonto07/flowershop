// Deterministic daily bouquet. The same date key always gives the same
// bouquet for a given registry and palette list.

import { createRng, type Rng } from '../rng';
import type { FlowerRegistry } from '../flowers/registry';
import { PALETTES, colorFitsPalette, hueOf, type Palette } from '../flowers/palettes';
import {
  ARRANGEMENT_SCHEMA_VERSION,
  type Arrangement,
  type ColorVariant,
  type DateKey,
  type FlowerDefinition,
  type StemPlacement,
} from '../types';
import { autoArrange } from './arrange';

export interface GeneratedBouquet {
  arrangement: Arrangement;
  paletteId: string;
  message?: string;
}

export interface GenerateOptions {
  palettes?: Palette[];
  /** Pool of default notes. One is picked per day; omit for no message. */
  messages?: string[];
  /** Extra seed text, e.g. to make the sender's "shuffle" differ from the daily pick. */
  salt?: string;
}

interface Pick {
  def: FlowerDefinition;
  color: ColorVariant;
}

export function generateDailyBouquet(
  dateKey: DateKey,
  registry: FlowerRegistry,
  options: GenerateOptions = {},
): GeneratedBouquet {
  const palettes = options.palettes ?? PALETTES;
  const seed = `daily:${dateKey}${options.salt ? `:${options.salt}` : ''}`;
  const rng = createRng(seed);

  const palette = pickPalette(rng, palettes, registry);
  const fits = (def: FlowerDefinition) => def.colors.filter((c) => colorFitsPalette(c, palette));

  // Focal bloom: prefer the palette's signature hues.
  const focalCandidates: Pick[] = registry
    .byRole('focal')
    .flatMap((def) => def.colors.filter((c) => palette.focalHues.includes(hueOf(c))).map((color) => ({ def, color })));
  const focal = rng.pick(focalCandidates);

  // Supporting flowers: any non-filler flower other than the focal one.
  const supportPool: Pick[] = registry
    .list()
    .filter((d) => d.role !== 'filler' && d.id !== focal.def.id)
    .flatMap((def) => fits(def).map((color) => ({ def, color })));
  const supportCount = Math.min(rng.int(1, 2), distinctFlowers(supportPool));
  const supports: Pick[] = [];
  for (const p of rng.shuffle(supportPool)) {
    if (supports.length >= supportCount) break;
    if (supports.some((s) => s.def.id === p.def.id)) continue;
    supports.push(p);
  }

  const fillerPool: Pick[] = registry
    .byRole('filler')
    .flatMap((def) => fits(def).map((color) => ({ def, color })));
  const filler = fillerPool.length && rng.next() < 0.8 ? rng.pick(fillerPool) : undefined;

  const groups: Array<{ pick: Pick; count: number }> = [
    { pick: focal, count: rng.int(3, 5) },
    ...supports.map((pick) => ({ pick, count: rng.int(2, 4) })),
  ];
  if (filler) groups.push({ pick: filler, count: rng.int(2, 4) });

  let n = 0;
  const stems: StemPlacement[] = groups.flatMap(({ pick, count }) =>
    Array.from({ length: count }, () => ({
      id: `${dateKey}-s${n++}`,
      flowerId: pick.def.id,
      colorId: pick.color.id,
      position: [0, 0, 0],
      rotation: [0, 0, 0],
      stemLength: pick.def.stem.defaultLength,
    })),
  );

  const arrangement: Arrangement = {
    schemaVersion: ARRANGEMENT_SCHEMA_VERSION,
    stems: autoArrange(stems, registry, { seed }),
    wrap: { paperId: rng.pick(palette.papers), ribbonId: rng.pick(palette.ribbons) },
  };

  const message = options.messages?.length ? rng.pick(options.messages) : undefined;
  return { arrangement, paletteId: palette.id, message };
}

function distinctFlowers(picks: Pick[]): number {
  return new Set(picks.map((p) => p.def.id)).size;
}

/** Only palettes that the current registry can actually fill. */
function pickPalette(rng: Rng, palettes: Palette[], registry: FlowerRegistry): Palette {
  const usable = palettes.filter((p) =>
    registry.byRole('focal').some((d) => d.colors.some((c) => p.focalHues.includes(hueOf(c)))),
  );
  if (!usable.length) throw new Error('No palette can be filled by the flower registry');
  return rng.pick(usable);
}
