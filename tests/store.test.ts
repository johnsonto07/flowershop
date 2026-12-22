// Integration test of the store's main flows against in-memory storage.
// Rendering is not involved; preview capture is a no-op without a canvas.

import { beforeAll, describe, expect, it } from 'vitest';
import { MemoryStorage } from '../src/data/memoryStorage';
import { useAppStore } from '../src/state/store';
import { captureService } from '../src/state/captureService';

const s = () => useAppStore.getState();
const storage = new MemoryStorage();

beforeAll(async () => {
  await s().init(storage);
});

describe('store flows', () => {
  it('starts on the daily bouquet with one stored daily record', () => {
    expect(s().status).toBe('ready');
    expect(s().scene).toBe('daily');
    expect(s().records.filter((r) => r.kind === 'daily')).toHaveLength(1);
  });

  it('rejects invalid navigation and follows valid paths', () => {
    expect(s().dispatch('GO_WORKBENCH')).toBe(false);
    expect(s().dispatch('VISIT_SHOP')).toBe(true);
    expect(s().scene).toBe('exterior');
    expect(s().goTo('selection')).toBe(true);
    expect(s().scene).toBe('selection');
  });

  it('builds a bouquet from the selection and saves it with a preview', async () => {
    s().changeQuantity('rose', 'red', 3);
    s().changeQuantity('babys-breath', 'white', 2);
    s().changeQuantity('rose', 'red', -1);
    expect(s().selection).toEqual([
      { flowerId: 'rose', colorId: 'red', quantity: 2 },
      { flowerId: 'babys-breath', colorId: 'white', quantity: 2 },
    ]);

    s().dispatch('GO_WORKBENCH');
    expect(s().workbench.arrangement.stems).toHaveLength(4);

    const first = s().workbench.arrangement.stems[0];
    s().updateStem(first.id, { stemLength: 99 });
    expect(s().workbench.arrangement.stems[0].stemLength).toBe(0.65); // clamped to rose max
    s().removeStem(first.id);
    expect(s().workbench.arrangement.stems).toHaveLength(3);
    s().addAllFromTray();
    expect(s().workbench.arrangement.stems).toHaveLength(4);
    s().setWrap({ paperId: 'sage', ribbonId: 'navy' });
    s().setWorkbenchText({ title: 'Test', message: 'hello' });

    const fakeImage = 'data:image/jpeg;base64,AAA';
    captureService.registerRenderer(() => fakeImage);
    const off = captureService.registerFraming(() => ({ position: [0, 0, 1], target: [0, 0, 0], fov: 40 }));
    const rec = await s().finalizeWorkbench();
    off();
    captureService.registerRenderer(null);

    expect(rec).not.toBeNull();
    const saved = s().records.find((r) => r.id === rec!.id)!;
    expect(saved.title).toBe('Test');
    expect(saved.arrangement.wrap).toEqual({ paperId: 'sage', ribbonId: 'navy' });
    expect(saved.hasPreview).toBe(true);
    expect(s().previews[saved.id]).toBe(fakeImage);
    expect(s().workbench.arrangement.stems).toHaveLength(0);
    expect(s().selection).toHaveLength(0);
    expect(await storage.get(`preview:${saved.id}`)).toBe(fakeImage);
  });

  it('favorites, reopens and remakes a saved bouquet', async () => {
    const rec = s().records.find((r) => r.kind === 'created')!;
    await s().toggleFavorite(rec.id);
    expect(s().records.find((r) => r.id === rec.id)!.favorite).toBe(true);
    s().goTo('calendar');
    s().openRecord(rec.id);
    expect(s().scene).toBe('viewer');
    expect(s().viewerRecordId).toBe(rec.id);
    s().loadIntoWorkbench(rec.arrangement);
    expect(s().workbench.arrangement.stems).toHaveLength(4);
    expect(s().workbench.arrangement).not.toBe(rec.arrangement);
    expect(s().selection.reduce((n, i) => n + i.quantity, 0)).toBe(4);
  });

  it('a sender gift for today replaces the daily, and cancelling restores it', async () => {
    const systemDaily = s().dailyId;
    const draft = s().draftGift(s().today, 'abc');
    await s().sendGift({ dateKey: s().today, message: 'from me', arrangement: draft.arrangement });
    const gift = s().records.find((r) => r.id === s().dailyId)!;
    expect(gift.author).toBe('sender');
    expect(gift.message).toBe('from me');
    await s().cancelGift(gift.id);
    expect(s().dailyId).toBe(systemDaily);
  });

  it('deletes created bouquets', async () => {
    const rec = s().records.find((r) => r.kind === 'created')!;
    await s().deleteRecord(rec.id);
    expect(s().records.some((r) => r.id === rec.id)).toBe(false);
  });
});
