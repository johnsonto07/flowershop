// Placeholder for two-user sync through Supabase. Phase 1 runs entirely
// locally; nothing here is called unless VITE_SUPABASE_URL and
// VITE_SUPABASE_ANON_KEY are set AND a real implementation is added.
//
// Planned shape (see README "Supabase sync"):
//   table bouquets (id text pk, couple_id uuid, record jsonb, updated_at timestamptz)
//   storage bucket previews/<couple_id>/<bouquet_id>.jpg
// Sync = push local records newer than last sync, pull remote records newer
// than last sync, last-writer-wins on updatedAt.

import type { BouquetRecord } from '../core/types';

export interface SyncProvider {
  readonly enabled: boolean;
  push(records: BouquetRecord[]): Promise<void>;
  pull(since?: string): Promise<BouquetRecord[]>;
}

export class NoopSync implements SyncProvider {
  readonly enabled = false;
  async push() {}
  async pull() {
    return [];
  }
}

export function createSyncProvider(env: Record<string, string | undefined>): SyncProvider {
  if (env.VITE_SUPABASE_URL && env.VITE_SUPABASE_ANON_KEY) {
    console.info('Supabase credentials found, but sync is not implemented in Phase 1. Running locally.');
  }
  return new NoopSync();
}
