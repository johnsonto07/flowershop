// Versioned (de)serialization for arrangements and bouquet records.
//
// Stored data holds only IDs and numbers. Unknown flower or color IDs are
// kept as-is so a bouquet saved with a flower that is later removed still
// loads (it renders with a fallback placeholder) and round-trips unchanged.

import { z } from 'zod';
import {
  ARRANGEMENT_SCHEMA_VERSION,
  type Arrangement,
  type BouquetRecord,
} from '../types';

const finite = z.number().refine(Number.isFinite, 'must be finite');
const vec3 = z.tuple([finite, finite, finite]);

const stemSchema = z.object({
  id: z.string().min(1),
  flowerId: z.string().min(1),
  colorId: z.string().min(1),
  position: vec3,
  rotation: vec3,
  stemLength: finite.refine((v) => v > 0, 'must be positive'),
});

const arrangementSchema = z.object({
  schemaVersion: z.literal(ARRANGEMENT_SCHEMA_VERSION),
  stems: z.array(stemSchema),
  wrap: z.object({ paperId: z.string().min(1), ribbonId: z.string().min(1) }),
});

const recordSchema = z.object({
  id: z.string().min(1),
  kind: z.enum(['daily', 'created']),
  dateKey: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  author: z.enum(['system', 'sender', 'recipient']),
  arrangement: arrangementSchema,
  message: z.string().optional(),
  title: z.string().optional(),
  favorite: z.boolean(),
  saved: z.boolean(),
  createdAt: z.string(),
  updatedAt: z.string(),
  hasPreview: z.boolean(),
  paletteId: z.string().optional(),
});

/**
 * Upgrades raw arrangement data from version N to N+1, keyed by N.
 * Add an entry here whenever ARRANGEMENT_SCHEMA_VERSION increases.
 */
export type Migration = (raw: Record<string, unknown>) => Record<string, unknown>;
export const ARRANGEMENT_MIGRATIONS: Record<number, Migration> = {};

export class SerializationError extends Error {}

export function migrateArrangement(
  raw: unknown,
  migrations: Record<number, Migration> = ARRANGEMENT_MIGRATIONS,
  targetVersion: number = ARRANGEMENT_SCHEMA_VERSION,
): Record<string, unknown> {
  if (typeof raw !== 'object' || raw === null) throw new SerializationError('Arrangement must be an object');
  let data = { ...(raw as Record<string, unknown>) };
  let version = typeof data.schemaVersion === 'number' ? data.schemaVersion : 0;
  if (version > targetVersion) {
    throw new SerializationError(`Arrangement version ${version} is newer than this app (${targetVersion})`);
  }
  while (version < targetVersion) {
    const step = migrations[version];
    if (!step) throw new SerializationError(`No migration from arrangement version ${version}`);
    data = step(data);
    version += 1;
    data.schemaVersion = version;
  }
  return data;
}

export function parseArrangement(raw: unknown, migrations?: Record<number, Migration>): Arrangement {
  const migrated = migrateArrangement(raw, migrations);
  const result = arrangementSchema.safeParse(migrated);
  if (!result.success) throw new SerializationError(`Invalid arrangement: ${result.error.message}`);
  return result.data as Arrangement;
}

export function serializeArrangement(arrangement: Arrangement): string {
  return JSON.stringify(arrangementSchema.parse(arrangement));
}

export function deserializeArrangement(json: string): Arrangement {
  let raw: unknown;
  try {
    raw = JSON.parse(json);
  } catch {
    throw new SerializationError('Arrangement is not valid JSON');
  }
  return parseArrangement(raw);
}

export function parseBouquetRecord(raw: unknown): BouquetRecord {
  if (typeof raw !== 'object' || raw === null) throw new SerializationError('Record must be an object');
  const obj = raw as Record<string, unknown>;
  const withArrangement = { ...obj, arrangement: parseArrangement(obj.arrangement) };
  const result = recordSchema.safeParse(withArrangement);
  if (!result.success) throw new SerializationError(`Invalid bouquet record: ${result.error.message}`);
  return result.data as BouquetRecord;
}

export function serializeBouquetRecord(record: BouquetRecord): string {
  return JSON.stringify(recordSchema.parse(record));
}

export function deserializeBouquetRecord(json: string): BouquetRecord {
  let raw: unknown;
  try {
    raw = JSON.parse(json);
  } catch {
    throw new SerializationError('Record is not valid JSON');
  }
  return parseBouquetRecord(raw);
}

export function cloneArrangement(a: Arrangement): Arrangement {
  return parseArrangement(JSON.parse(JSON.stringify(a)));
}
