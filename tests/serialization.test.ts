import { describe, expect, it } from 'vitest';
import { flowerRegistry } from '../src/assets/flowers';
import { autoArrange } from '../src/core/bouquet/arrange';
import { generateDailyBouquet } from '../src/core/bouquet/generateDaily';
import {
  SerializationError,
  deserializeArrangement,
  deserializeBouquetRecord,
  migrateArrangement,
  parseArrangement,
  serializeArrangement,
  serializeBouquetRecord,
} from '../src/core/bouquet/serialize';
import { remainingInTray, summarizeArrangement } from '../src/core/bouquet/summary';
import type { Arrangement, BouquetRecord } from '../src/core/types';

const arrangement = generateDailyBouquet('2026-12-22', flowerRegistry).arrangement;

const record: BouquetRecord = {
  id: 'b1',
  kind: 'created',
  dateKey: '2026-12-22',
  author: 'recipient',
  arrangement,
  message: 'hi',
  favorite: true,
  saved: true,
  createdAt: '2026-12-22T10:00:00.000Z',
  updatedAt: '2026-12-22T10:00:00.000Z',
  hasPreview: false,
};

describe('arrangement serialization', () => {
  it('round-trips exactly', () => {
    const json = serializeArrangement(arrangement);
    expect(deserializeArrangement(json)).toEqual(arrangement);
    expect(serializeArrangement(deserializeArrangement(json))).toBe(json);
  });

  it('stores only ids and numbers (no model paths or hex colors)', () => {
    const json = serializeArrangement(arrangement);
    expect(json).not.toMatch(/#[0-9a-f]{6}/i);
    expect(json).not.toMatch(/\.glb/);
  });

  it('keeps unknown flower and color ids so retired flowers survive', () => {
    const withRetired: Arrangement = {
      ...arrangement,
      stems: [...arrangement.stems, { id: 'x', flowerId: 'edelweiss', colorId: 'silver', position: [0, 0, 0], rotation: [0, 0, 0], stemLength: 0.3 }],
    };
    const back = deserializeArrangement(serializeArrangement(withRetired));
    expect(back.stems.at(-1)!.flowerId).toBe('edelweiss');
    const summary = summarizeArrangement(back, flowerRegistry);
    expect(summary.at(-1)!.flowerName).toContain('edelweiss');
  });

  it('rejects malformed data', () => {
    expect(() => deserializeArrangement('not json')).toThrow(SerializationError);
    expect(() => parseArrangement({ schemaVersion: 1, stems: [{ id: 'a' }], wrap: { paperId: 'k', ribbonId: 'r' } })).toThrow(SerializationError);
    expect(() => parseArrangement({ ...arrangement, stems: [{ ...arrangement.stems[0], stemLength: -1 }] })).toThrow();
  });

  it('refuses data from a newer app version', () => {
    expect(() => parseArrangement({ ...arrangement, schemaVersion: 99 })).toThrow(/newer/);
  });

  it('runs migrations step by step', () => {
    const legacy = { stems: [{ id: 's', flower: 'rose', color: 'red', height: 0.4 }] };
    const migrations = {
      0: (raw: Record<string, unknown>) => ({
        stems: (raw.stems as Array<Record<string, unknown>>).map((s) => ({
          id: s.id,
          flowerId: s.flower,
          colorId: s.color,
          position: [0, 0, 0],
          rotation: [0, 0, 0],
          stemLength: s.height,
        })),
        wrap: { paperId: 'kraft', ribbonId: 'ivory' },
      }),
    };
    const migrated = migrateArrangement(legacy, migrations);
    expect(migrated.schemaVersion).toBe(1);
    expect(parseArrangement(migrated).stems[0].flowerId).toBe('rose');
    expect(() => migrateArrangement(legacy)).toThrow(/No migration/);
  });

  it('auto-arrange output is reconstructable', () => {
    const arranged = autoArrange(arrangement.stems, flowerRegistry, { seed: 1 });
    const a2: Arrangement = { ...arrangement, stems: arranged };
    expect(deserializeArrangement(serializeArrangement(a2))).toEqual(a2);
    // Same input + seed gives the same layout.
    expect(autoArrange(arrangement.stems, flowerRegistry, { seed: 1 })).toEqual(arranged);
  });
});

describe('bouquet record serialization', () => {
  it('round-trips', () => {
    expect(deserializeBouquetRecord(serializeBouquetRecord(record))).toEqual(record);
  });

  it('rejects bad date keys and kinds', () => {
    expect(() => deserializeBouquetRecord(JSON.stringify({ ...record, dateKey: '12/22/2026' }))).toThrow();
    expect(() => deserializeBouquetRecord(JSON.stringify({ ...record, kind: 'other' }))).toThrow();
  });
});

describe('selection tray', () => {
  it('subtracts placed stems from the selection', () => {
    const arr: Arrangement = {
      ...arrangement,
      stems: [
        { id: '1', flowerId: 'rose', colorId: 'red', position: [0, 0, 0], rotation: [0, 0, 0], stemLength: 0.4 },
        { id: '2', flowerId: 'rose', colorId: 'red', position: [0, 0, 0], rotation: [0, 0, 0], stemLength: 0.4 },
      ],
    };
    expect(
      remainingInTray(
        [
          { flowerId: 'rose', colorId: 'red', quantity: 3 },
          { flowerId: 'tulip', colorId: 'yellow', quantity: 1 },
        ],
        arr,
      ),
    ).toEqual([
      { flowerId: 'rose', colorId: 'red', quantity: 1 },
      { flowerId: 'tulip', colorId: 'yellow', quantity: 1 },
    ]);
  });
});
