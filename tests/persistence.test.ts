import 'fake-indexeddb/auto';
import { describe, expect, it, vi } from 'vitest';
import { flowerRegistry } from '../src/assets/flowers';
import { generateDailyBouquet } from '../src/core/bouquet/generateDaily';
import { cancelGift, getOrCreateDaily, scheduleGift } from '../src/data/dailyService';
import { IndexedDbStorage } from '../src/data/indexedDbStorage';
import { MemoryStorage } from '../src/data/memoryStorage';
import { BouquetRepository } from '../src/data/repository';
import type { StorageAdapter } from '../src/data/storage';

const arrangement = generateDailyBouquet('2026-05-01', flowerRegistry).arrangement;

const adapters: Array<[string, () => StorageAdapter]> = [
  ['memory', () => new MemoryStorage()],
  ['indexeddb', () => new IndexedDbStorage(`test-${Math.random()}`)],
];

describe.each(adapters)('BouquetRepository on %s storage', (_name, makeStorage) => {
  it('saves, lists, updates and deletes', async () => {
    const repo = new BouquetRepository(makeStorage());
    const r = repo.newRecord({ kind: 'created', dateKey: '2026-05-01', author: 'recipient', arrangement, message: '  hello  ' });
    expect(r.message).toBe('hello');
    expect(r.saved).toBe(true);
    await repo.save(r);
    expect(await repo.list()).toHaveLength(1);
    expect((await repo.get(r.id))!.arrangement).toEqual(arrangement);

    await repo.setFavorite(r.id, true);
    expect((await repo.get(r.id))!.favorite).toBe(true);

    await repo.setPreview(r.id, 'data:image/jpeg;base64,AAAA');
    expect(await repo.getPreview(r.id)).toBe('data:image/jpeg;base64,AAAA');
    expect((await repo.get(r.id))!.hasPreview).toBe(true);

    await repo.delete(r.id);
    expect(await repo.list()).toHaveLength(0);
    expect(await repo.getPreview(r.id)).toBeUndefined();
  });

  it('survives a "restart" (new repository over the same storage)', async () => {
    const storage = makeStorage();
    const first = await getOrCreateDaily('2026-05-02', { repo: new BouquetRepository(storage), registry: flowerRegistry });
    const second = await getOrCreateDaily('2026-05-02', { repo: new BouquetRepository(storage), registry: flowerRegistry });
    expect(second).toEqual(first);
    expect((await new BouquetRepository(storage).list()).filter((r) => r.kind === 'daily')).toHaveLength(1);
  });
});

describe('daily resolution', () => {
  it('never stores two dailies when called concurrently', async () => {
    const storage = new MemoryStorage();
    const deps = { repo: new BouquetRepository(storage), registry: flowerRegistry };
    const deps2 = { repo: new BouquetRepository(storage), registry: flowerRegistry };
    const [a, b, c] = await Promise.all([
      getOrCreateDaily('2026-07-01', deps),
      getOrCreateDaily('2026-07-01', deps2),
      getOrCreateDaily('2026-07-01', deps),
    ]);
    expect(a.id).toBe(b.id);
    expect(b.id).toBe(c.id);
    expect(await deps.repo.listByDate('2026-07-01')).toHaveLength(1);
  });

  it('keeps the stored bouquet even if the generator would now produce something else', async () => {
    const storage = new MemoryStorage();
    const repo = new BouquetRepository(storage);
    const stored = await getOrCreateDaily('2026-06-01', { repo, registry: flowerRegistry, messages: ['A'] });
    // Pretend the registry changed: a different message pool would change the result.
    const again = await getOrCreateDaily('2026-06-01', { repo, registry: flowerRegistry, messages: ['B'] });
    expect(again.message).toBe(stored.message);
    expect(again.id).toBe(stored.id);
  });

  it('a sender gift overrides the generated daily, and can be replaced or cancelled', async () => {
    const repo = new BouquetRepository(new MemoryStorage());
    const deps = { repo, registry: flowerRegistry };
    const system = await getOrCreateDaily('2026-06-02', deps);
    const gift = await scheduleGift(deps, { dateKey: '2026-06-02', arrangement, message: 'for you' });
    expect((await getOrCreateDaily('2026-06-02', deps)).id).toBe(gift.id);

    const gift2 = await scheduleGift(deps, { dateKey: '2026-06-02', arrangement, message: 'better' });
    expect(await repo.listGifts()).toHaveLength(1);
    expect((await getOrCreateDaily('2026-06-02', deps)).message).toBe('better');

    await cancelGift(deps, gift2.id);
    expect((await getOrCreateDaily('2026-06-02', deps)).id).toBe(system.id);
  });

  it('schedules future gifts without touching other days', async () => {
    const repo = new BouquetRepository(new MemoryStorage());
    const deps = { repo, registry: flowerRegistry };
    await scheduleGift(deps, { dateKey: '2027-02-14', arrangement, message: 'Happy Valentine’s' });
    expect(await repo.listByDate('2027-02-14')).toHaveLength(1);
    expect(await repo.listByDate('2027-02-13')).toHaveLength(0);
  });

  it('skips unreadable records instead of failing the whole list', async () => {
    const storage = new MemoryStorage();
    const onInvalid = vi.fn();
    const repo = new BouquetRepository(storage, { onInvalidRecord: onInvalid });
    await repo.save(repo.newRecord({ kind: 'created', dateKey: '2026-05-01', author: 'recipient', arrangement }));
    await storage.set('bouquet:broken', '{"nope":true}');
    expect(await repo.list()).toHaveLength(1);
    expect(onInvalid).toHaveBeenCalledOnce();
    // The broken entry is left in place for manual recovery.
    expect(await storage.get('bouquet:broken')).toBeDefined();
  });
});
