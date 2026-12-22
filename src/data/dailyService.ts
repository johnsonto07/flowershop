// Resolves "today's bouquet" and handles sender gifts.
//
// Order: sender gift for the date > stored record for the date > generate
// and store. Storing the generated record keeps the bouquet identical after a
// restart even if the registry or generator changes later in the day.

import { generateDailyBouquet } from '../core/bouquet/generateDaily';
import type { FlowerRegistry } from '../core/flowers/registry';
import type { Arrangement, BouquetRecord, DateKey } from '../core/types';
import type { BouquetRepository } from './repository';

export interface DailyDeps {
  repo: BouquetRepository;
  registry: FlowerRegistry;
  messages?: string[];
}

export async function getOrCreateDaily(dateKey: DateKey, deps: DailyDeps): Promise<BouquetRecord> {
  const existing = await deps.repo.findDaily(dateKey);
  if (existing) return existing;
  const generated = generateDailyBouquet(dateKey, deps.registry, { messages: deps.messages });
  const record = deps.repo.newRecord({
    kind: 'daily',
    dateKey,
    author: 'system',
    arrangement: generated.arrangement,
    message: generated.message,
    paletteId: generated.paletteId,
    saved: false,
  });
  return deps.repo.save(record);
}

/**
 * Schedule (or replace) the sender's gift for a date. A gift for today
 * immediately overrides the generated daily bouquet.
 */
export async function scheduleGift(
  deps: DailyDeps,
  input: { dateKey: DateKey; arrangement: Arrangement; message?: string; paletteId?: string },
): Promise<BouquetRecord> {
  const previous = (await deps.repo.listByDate(input.dateKey)).filter((r) => r.kind === 'daily' && r.author === 'sender');
  for (const p of previous) await deps.repo.delete(p.id);
  const record = deps.repo.newRecord({
    kind: 'daily',
    dateKey: input.dateKey,
    author: 'sender',
    arrangement: input.arrangement,
    message: input.message,
    paletteId: input.paletteId,
    saved: false,
  });
  return deps.repo.save(record);
}

export async function cancelGift(deps: DailyDeps, id: string): Promise<void> {
  const r = await deps.repo.get(id);
  if (r && r.kind === 'daily' && r.author === 'sender') await deps.repo.delete(id);
}
