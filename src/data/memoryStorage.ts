import type { StorageAdapter } from './storage';

/** In-memory storage for tests and as a fallback when IndexedDB is unavailable. */
export class MemoryStorage implements StorageAdapter {
  readonly name = 'memory';
  private readonly data = new Map<string, string>();

  async get(key: string) {
    return this.data.get(key);
  }
  async set(key: string, value: string) {
    this.data.set(key, value);
  }
  async remove(key: string) {
    this.data.delete(key);
  }
  async keys(prefix = '') {
    return [...this.data.keys()].filter((k) => k.startsWith(prefix));
  }
}
