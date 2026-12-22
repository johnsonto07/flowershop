// Calendar logic: month grids and which bouquets a role may see on a day.

import { compareDateKeys, toDateKey } from '../date';
import type { BouquetRecord, DateKey, Role } from '../types';

export interface CalendarCell {
  dateKey: DateKey;
  day: number;
  inMonth: boolean;
  isToday: boolean;
}

/**
 * Weeks covering the month, padded with days from neighbouring months.
 * month is 0-based. weekStartsOn: 0 = Sunday, 1 = Monday.
 */
export function getMonthGrid(year: number, month: number, today: DateKey, weekStartsOn: 0 | 1 = 0): CalendarCell[][] {
  const first = new Date(year, month, 1);
  const offset = (first.getDay() - weekStartsOn + 7) % 7;
  const start = new Date(year, month, 1 - offset);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const weeks = Math.ceil((offset + daysInMonth) / 7);
  const grid: CalendarCell[][] = [];
  for (let w = 0; w < weeks; w++) {
    const row: CalendarCell[] = [];
    for (let d = 0; d < 7; d++) {
      const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + w * 7 + d);
      const key = toDateKey(date);
      row.push({ dateKey: key, day: date.getDate(), inMonth: date.getMonth() === month, isToday: key === today });
    }
    grid.push(row);
  }
  return grid;
}

export function shiftMonth(year: number, month: number, delta: number): { year: number; month: number } {
  const d = new Date(year, month + delta, 1);
  return { year: d.getFullYear(), month: d.getMonth() };
}

/**
 * Whether a record shows up in the memory calendar for this role.
 * Recipients see saved bouquets up to today. Senders also see scheduled
 * future gifts so they can manage them.
 */
export function isVisibleInCalendar(record: BouquetRecord, role: Role, today: DateKey): boolean {
  if (role === 'sender') return record.saved || (record.kind === 'daily' && record.author === 'sender');
  if (compareDateKeys(record.dateKey, today) > 0) return false;
  return record.saved;
}

export interface DayEntries {
  dateKey: DateKey;
  daily?: BouquetRecord;
  created: BouquetRecord[];
}

/** One daily gift plus any number of personally created bouquets per day. */
export function getDayEntries(dateKey: DateKey, records: BouquetRecord[], role: Role, today: DateKey): DayEntries {
  const visible = records.filter((r) => r.dateKey === dateKey && isVisibleInCalendar(r, role, today));
  const dailies = visible.filter((r) => r.kind === 'daily');
  // A sender gift outranks the system pick if both somehow exist.
  const daily = dailies.find((r) => r.author === 'sender') ?? dailies[0];
  const created = visible
    .filter((r) => r.kind === 'created')
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  return { dateKey, daily, created };
}

/** Visible records grouped by date, for marking calendar cells. */
export function groupByDate(records: BouquetRecord[], role: Role, today: DateKey): Map<DateKey, BouquetRecord[]> {
  const map = new Map<DateKey, BouquetRecord[]>();
  for (const r of records) {
    if (!isVisibleInCalendar(r, role, today)) continue;
    const list = map.get(r.dateKey) ?? [];
    list.push(r);
    map.set(r.dateKey, list);
  }
  return map;
}

export function recordsInMonth(records: BouquetRecord[], year: number, month: number): BouquetRecord[] {
  const prefix = `${year}-${String(month + 1).padStart(2, '0')}-`;
  return records.filter((r) => r.dateKey.startsWith(prefix));
}

/** Polaroid wall: newest first, optional favorites filter. */
export function polaroidCollection(
  records: BouquetRecord[],
  role: Role,
  today: DateKey,
  opts: { favoritesOnly?: boolean } = {},
): BouquetRecord[] {
  return records
    .filter((r) => isVisibleInCalendar(r, role, today))
    .filter((r) => !opts.favoritesOnly || r.favorite)
    .sort((a, b) => b.dateKey.localeCompare(a.dateKey) || b.createdAt.localeCompare(a.createdAt));
}
