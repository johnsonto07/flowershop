// Async key-value storage interface. Values are strings (JSON or data URLs)
// so adapters stay trivial and any backend can implement them.

export interface StorageAdapter {
  readonly name: string;
  get(key: string): Promise<string | undefined>;
  set(key: string, value: string): Promise<void>;
  remove(key: string): Promise<void>;
  /** All keys starting with prefix. */
  keys(prefix?: string): Promise<string[]>;
}
