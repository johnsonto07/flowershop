import { describe, expect, it } from 'vitest';
import { flowerRegistry, FLOWER_DEFINITIONS } from '../src/assets/flowers';
import { RIBBONS, WRAP_PAPERS } from '../src/assets/materials';
import { generateDailyBouquet } from '../src/core/bouquet/generateDaily';
import { computeStemGeometry } from '../src/core/bouquet/geometry';
import { addDays } from '../src/core/date';
import { FlowerRegistry } from '../src/core/flowers/registry';
import { PALETTES, colorFitsPalette, getPalette, hueOf } from '../src/core/flowers/palettes';
import { createRng } from '../src/core/rng';

const days = Array.from({ length: 120 }, (_, i) => addDays('2026-01-01', i));

describe('rng', () => {
  it('is deterministic for a seed', () => {
    const a = createRng('seed');
    const b = createRng('seed');
    expect(Array.from({ length: 5 }, () => a.next())).toEqual(Array.from({ length: 5 }, () => b.next()));
  });

  it('int stays in range', () => {
    const r = createRng(1);
    for (let i = 0; i < 500; i++) {
      const v = r.int(2, 4);
      expect(v).toBeGreaterThanOrEqual(2);
      expect(v).toBeLessThanOrEqual(4);
    }
  });
});

describe('generateDailyBouquet', () => {
  it('returns the same bouquet for the same date', () => {
    const a = generateDailyBouquet('2026-12-22', flowerRegistry);
    const b = generateDailyBouquet('2026-12-22', flowerRegistry);
    expect(a).toEqual(b);
  });

  it('varies across days', () => {
    const signatures = new Set(
      days.map((d) => JSON.stringify(generateDailyBouquet(d, flowerRegistry).arrangement.stems.map((s) => [s.flowerId, s.colorId]))),
    );
    expect(signatures.size).toBeGreaterThan(60);
  });

  it('uses every palette over a few months', () => {
    const used = new Set(days.map((d) => generateDailyBouquet(d, flowerRegistry).paletteId));
    expect(used.size).toBe(PALETTES.length);
  });

  it('only uses colors that fit the chosen palette', () => {
    for (const d of days) {
      const { arrangement, paletteId } = generateDailyBouquet(d, flowerRegistry);
      const palette = getPalette(paletteId)!;
      for (const s of arrangement.stems) {
        const color = flowerRegistry.resolveColor(s.flowerId, s.colorId)!;
        expect(color.id).toBe(s.colorId);
        expect(colorFitsPalette(color, palette)).toBe(true);
      }
    }
  });

  it('has a focal bloom in a signature hue and a sensible size', () => {
    for (const d of days) {
      const { arrangement, paletteId } = generateDailyBouquet(d, flowerRegistry);
      const palette = getPalette(paletteId)!;
      const focal = arrangement.stems.filter((s) => flowerRegistry.get(s.flowerId)!.role === 'focal');
      expect(focal.some((s) => palette.focalHues.includes(hueOf(flowerRegistry.resolveColor(s.flowerId, s.colorId)!)))).toBe(true);
      expect(arrangement.stems.length).toBeGreaterThanOrEqual(5);
      expect(arrangement.stems.length).toBeLessThanOrEqual(17);
      expect(new Set(arrangement.stems.map((s) => s.flowerId)).size).toBeGreaterThanOrEqual(2);
    }
  });

  it('uses wrap and ribbon ids that exist in the material config', () => {
    for (const d of days) {
      const { arrangement } = generateDailyBouquet(d, flowerRegistry);
      expect(WRAP_PAPERS.some((p) => p.id === arrangement.wrap.paperId)).toBe(true);
      expect(RIBBONS.some((r) => r.id === arrangement.wrap.ribbonId)).toBe(true);
    }
  });

  it('keeps stems within registry limits and gives every stem a unique id', () => {
    for (const d of days.slice(0, 30)) {
      const { arrangement } = generateDailyBouquet(d, flowerRegistry);
      const ids = new Set(arrangement.stems.map((s) => s.id));
      expect(ids.size).toBe(arrangement.stems.length);
      for (const s of arrangement.stems) {
        const def = flowerRegistry.require(s.flowerId);
        expect(s.stemLength).toBeGreaterThanOrEqual(def.stem.minLength);
        expect(s.stemLength).toBeLessThanOrEqual(def.stem.maxLength);
        const g = computeStemGeometry(s);
        expect(g.bloomCenter[1]).toBeGreaterThan(0);
      }
    }
  });

  it('picks a message from the pool when one is given', () => {
    const pool = ['a', 'b', 'c'];
    const r = generateDailyBouquet('2026-02-14', flowerRegistry, { messages: pool });
    expect(pool).toContain(r.message);
    expect(generateDailyBouquet('2026-02-14', flowerRegistry).message).toBeUndefined();
  });

  it('salt changes the result', () => {
    const a = generateDailyBouquet('2026-03-01', flowerRegistry);
    const b = generateDailyBouquet('2026-03-01', flowerRegistry, { salt: 'x' });
    expect(a).not.toEqual(b);
  });

  it('works with a registry extended by a new flower without code changes', () => {
    const lisianthus = {
      ...FLOWER_DEFINITIONS[2],
      id: 'lisianthus',
      displayName: 'Lisianthus',
      colors: [{ id: 'white', name: 'White', hex: '#ffffff', tags: ['white'] }],
    };
    const reg = new FlowerRegistry([...FLOWER_DEFINITIONS, lisianthus]);
    const used = new Set(days.flatMap((d) => generateDailyBouquet(d, reg).arrangement.stems.map((s) => s.flowerId)));
    expect(used.has('lisianthus')).toBe(true);
  });
});

describe('flower registry', () => {
  it('has six distinct varieties with unique placeholders', () => {
    expect(flowerRegistry.list().map((d) => d.id)).toEqual([
      'peony',
      'rose',
      'tulip',
      'ranunculus',
      'hydrangea',
      'babys-breath',
    ]);
    expect(new Set(flowerRegistry.list().map((d) => d.model.placeholder)).size).toBe(6);
  });

  it('rejects invalid or duplicate definitions', () => {
    const reg = new FlowerRegistry();
    expect(() => reg.register({ ...FLOWER_DEFINITIONS[0], colors: [] })).toThrow();
    reg.register(FLOWER_DEFINITIONS[0]);
    expect(() => reg.register(FLOWER_DEFINITIONS[0])).toThrow(/Duplicate/);
  });

  it('falls back to the first color for a retired color id', () => {
    expect(flowerRegistry.resolveColor('rose', 'gone')!.id).toBe('red');
    expect(flowerRegistry.resolveColor('nope', 'red')).toBeUndefined();
  });
});
