import type { FlowerRegistry } from '../flowers/registry';
import type { Arrangement, SelectionItem } from '../types';

export interface SummaryLine {
  flowerId: string;
  colorId: string;
  flowerName: string;
  colorName: string;
  hex: string;
  count: number;
}

/** Varieties and quantities, grouped by flower + color, in first-seen order. */
export function summarizeArrangement(arrangement: Arrangement, registry: FlowerRegistry): SummaryLine[] {
  const lines = new Map<string, SummaryLine>();
  for (const s of arrangement.stems) {
    const key = `${s.flowerId}/${s.colorId}`;
    const existing = lines.get(key);
    if (existing) {
      existing.count += 1;
      continue;
    }
    const def = registry.get(s.flowerId);
    const color = registry.resolveColor(s.flowerId, s.colorId);
    lines.set(key, {
      flowerId: s.flowerId,
      colorId: s.colorId,
      flowerName: def?.displayName ?? `Retired flower (${s.flowerId})`,
      colorName: color?.name ?? s.colorId,
      hex: color?.hex ?? '#cccccc',
      count: 1,
    });
  }
  return [...lines.values()];
}

export function countStems(arrangement: Arrangement): number {
  return arrangement.stems.length;
}

/** Selection items as a lookup "flowerId/colorId" -> quantity. */
export function selectionCounts(items: SelectionItem[]): Map<string, number> {
  const m = new Map<string, number>();
  for (const it of items) m.set(`${it.flowerId}/${it.colorId}`, (m.get(`${it.flowerId}/${it.colorId}`) ?? 0) + it.quantity);
  return m;
}

/**
 * Stems still waiting in the tray: selected quantity minus stems already
 * placed on the workbench, per flower + color.
 */
export function remainingInTray(selection: SelectionItem[], arrangement: Arrangement): SelectionItem[] {
  const placed = new Map<string, number>();
  for (const s of arrangement.stems) {
    const k = `${s.flowerId}/${s.colorId}`;
    placed.set(k, (placed.get(k) ?? 0) + 1);
  }
  return selection
    .map((it) => ({ ...it, quantity: Math.max(0, it.quantity - (placed.get(`${it.flowerId}/${it.colorId}`) ?? 0)) }))
    .filter((it) => it.quantity > 0);
}
