// IndexedDB storage. Works in the browser and in Electron (data lives in the
// app's user-data folder and survives restarts). Larger quota than
// localStorage, which matters once preview images pile up.

import { createStore, del, get, keys, set, type UseStore } from 'idb-keyval';
import type { StorageAdapter } from './storage';

export class IndexedDbStorage implements StorageAdapter {
  readonly name = 'indexeddb';
  private readonly store: UseStore;

  constructor(dbName = 'flowershop', storeName = 'kv') {
    this.store = createStore(dbName, storeName);
  }

  async get(key: string) {
    return (await get<string>(key, this.store)) ?? undefined;
  }
  async set(key: string, value: string) {
    await set(key, value, this.store);
  }
  async remove(key: string) {
    await del(key, this.store);
  }
  async keys(prefix = '') {
    const all = await keys(this.store);
    return all.map(String).filter((k) => k.startsWith(prefix));
  }
}

export function indexedDbAvailable(): boolean {
  return typeof indexedDB !== 'undefined';
}
