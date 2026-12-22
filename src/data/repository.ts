// BouquetRepository: the only place that knows how bouquets are laid out in
// storage. Records live at `bouquet:<id>`, preview images at `preview:<id>`
// so listing records never loads image data.

import { parseBouquetRecord } from '../core/bouquet/serialize';
import { createId } from '../core/ids';
import type { Arrangement, BouquetRecord, DateKey } from '../core/types';
import type { StorageAdapter } from './storage';

const RECORD_PREFIX = 'bouquet:';
const PREVIEW_PREFIX = 'preview:';

export interface RepositoryOptions {
  now?: () => Date;
  onInvalidRecord?: (key: string, error: unknown) => void;
}

export class BouquetRepository {
  private readonly now: () => Date;
  private readonly onInvalid: (key: string, error: unknown) => void;

  constructor(
    private readonly storage: StorageAdapter,
    options: RepositoryOptions = {},
  ) {
    this.now = options.now ?? (() => new Date());
    this.onInvalid = options.onInvalidRecord ?? ((key, e) => console.warn(`Skipping unreadable bouquet ${key}`, e));
  }

  /** Every readable record. Unreadable ones are reported and left in storage untouched. */
  async list(): Promise<BouquetRecord[]> {
    const keys = await this.storage.keys(RECORD_PREFIX);
    const out: BouquetRecord[] = [];
    for (const key of keys) {
      const raw = await this.storage.get(key);
      if (raw === undefined) continue;
      try {
        out.push(parseBouquetRecord(JSON.parse(raw)));
      } catch (e) {
        this.onInvalid(key, e);
      }
    }
    return out.sort((a, b) => a.dateKey.localeCompare(b.dateKey) || a.createdAt.localeCompare(b.createdAt));
  }

  async get(id: string): Promise<BouquetRecord | undefined> {
    const raw = await this.storage.get(RECORD_PREFIX + id);
    if (raw === undefined) return undefined;
    return parseBouquetRecord(JSON.parse(raw));
  }

  async listByDate(dateKey: DateKey): Promise<BouquetRecord[]> {
    return (await this.list()).filter((r) => r.dateKey === dateKey);
  }

  /** Validates and writes a record, bumping updatedAt. */
  async save(record: BouquetRecord): Promise<BouquetRecord> {
    const next = parseBouquetRecord({ ...record, updatedAt: this.now().toISOString() });
    await this.storage.set(RECORD_PREFIX + next.id, JSON.stringify(next));
    return next;
  }

  async update(id: string, patch: Partial<Omit<BouquetRecord, 'id'>>): Promise<BouquetRecord> {
    const current = await this.get(id);
    if (!current) throw new Error(`No bouquet ${id}`);
    return this.save({ ...current, ...patch });
  }

  async delete(id: string): Promise<void> {
    await this.storage.remove(RECORD_PREFIX + id);
    await this.storage.remove(PREVIEW_PREFIX + id);
  }

  async setFavorite(id: string, favorite: boolean) {
    return this.update(id, { favorite });
  }

  async setPreview(id: string, dataUrl: string): Promise<void> {
    await this.storage.set(PREVIEW_PREFIX + id, dataUrl);
    const current = await this.get(id);
    if (current && !current.hasPreview) await this.save({ ...current, hasPreview: true });
  }

  async getPreview(id: string): Promise<string | undefined> {
    return this.storage.get(PREVIEW_PREFIX + id);
  }

  /** The daily bouquet for a date: a sender gift wins over the system pick. */
  async findDaily(dateKey: DateKey): Promise<BouquetRecord | undefined> {
    const dailies = (await this.listByDate(dateKey)).filter((r) => r.kind === 'daily');
    return dailies.find((r) => r.author === 'sender') ?? dailies[0];
  }

  /** Scheduled sender gifts, soonest first. */
  async listGifts(): Promise<BouquetRecord[]> {
    return (await this.list()).filter((r) => r.kind === 'daily' && r.author === 'sender');
  }

  newRecord(fields: {
    kind: BouquetRecord['kind'];
    dateKey: DateKey;
    author: BouquetRecord['author'];
    arrangement: Arrangement;
    message?: string;
    title?: string;
    saved?: boolean;
    paletteId?: string;
  }): BouquetRecord {
    const ts = this.now().toISOString();
    return {
      id: createId(fields.kind === 'daily' ? 'daily' : 'bq'),
      kind: fields.kind,
      dateKey: fields.dateKey,
      author: fields.author,
      arrangement: fields.arrangement,
      message: fields.message?.trim() || undefined,
      title: fields.title?.trim() || undefined,
      favorite: false,
      saved: fields.saved ?? fields.kind === 'created',
      createdAt: ts,
      updatedAt: ts,
      hasPreview: false,
      paletteId: fields.paletteId,
    };
  }
}
