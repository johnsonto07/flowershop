import { describe, expect, it } from 'vitest';
import {
  getDayEntries,
  getMonthGrid,
  groupByDate,
  isVisibleInCalendar,
  polaroidCollection,
  recordsInMonth,
  shiftMonth,
} from '../src/core/calendar/calendar';
import { addDays, isDateKey, toDateKey } from '../src/core/date';
import { SCENES, availableEvents, environmentsFor, findPath, transition, type SceneState } from '../src/core/navigation/machine';
import type { BouquetRecord } from '../src/core/types';

const TODAY = '2026-12-22';

function rec(over: Partial<BouquetRecord>): BouquetRecord {
  return {
    id: over.id ?? Math.random().toString(36),
    kind: 'created',
    dateKey: TODAY,
    author: 'recipient',
    arrangement: { schemaVersion: 1, stems: [], wrap: { paperId: 'kraft', ribbonId: 'ivory' } },
    favorite: false,
    saved: true,
    createdAt: '2026-12-22T10:00:00.000Z',
    updatedAt: '2026-12-22T10:00:00.000Z',
    hasPreview: false,
    ...over,
  };
}

describe('dates', () => {
  it('formats local date keys and validates them', () => {
    expect(toDateKey(new Date(2026, 0, 5))).toBe('2026-01-05');
    expect(isDateKey('2026-02-30')).toBe(false);
    expect(isDateKey('2026-02-28')).toBe(true);
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2024-03-01', -1)).toBe('2024-02-29');
  });
});

describe('month grid', () => {
  it('covers the whole month in full weeks', () => {
    const grid = getMonthGrid(2026, 11, TODAY);
    expect(grid.every((w) => w.length === 7)).toBe(true);
    const inMonth = grid.flat().filter((c) => c.inMonth);
    expect(inMonth).toHaveLength(31);
    expect(inMonth[0].dateKey).toBe('2026-12-01');
    expect(grid.flat().filter((c) => c.isToday).map((c) => c.dateKey)).toEqual([TODAY]);
    // Dec 1 2026 is a Tuesday: two leading days with Sunday start.
    expect(grid[0][2].dateKey).toBe('2026-12-01');
    expect(getMonthGrid(2026, 11, TODAY, 1)[0][1].dateKey).toBe('2026-12-01');
  });

  it('handles February in a leap year', () => {
    expect(getMonthGrid(2028, 1, TODAY).flat().filter((c) => c.inMonth)).toHaveLength(29);
  });

  it('shifts months across years', () => {
    expect(shiftMonth(2026, 11, 1)).toEqual({ year: 2027, month: 0 });
    expect(shiftMonth(2026, 0, -1)).toEqual({ year: 2025, month: 11 });
  });
});

describe('calendar visibility', () => {
  const futureGift = rec({ kind: 'daily', author: 'sender', dateKey: addDays(TODAY, 3), saved: false });
  const unsavedDaily = rec({ kind: 'daily', author: 'system', saved: false });
  const savedDaily = rec({ kind: 'daily', author: 'system', saved: true, dateKey: addDays(TODAY, -1) });

  it('hides future gifts and unsaved dailies from the recipient', () => {
    expect(isVisibleInCalendar(futureGift, 'recipient', TODAY)).toBe(false);
    expect(isVisibleInCalendar(unsavedDaily, 'recipient', TODAY)).toBe(false);
    expect(isVisibleInCalendar(savedDaily, 'recipient', TODAY)).toBe(true);
  });

  it('shows scheduled gifts to the sender', () => {
    expect(isVisibleInCalendar(futureGift, 'sender', TODAY)).toBe(true);
  });

  it('returns one daily and many created per day', () => {
    const records = [
      rec({ id: 'd', kind: 'daily', author: 'system', saved: true }),
      rec({ id: 'c2', createdAt: '2026-12-22T12:00:00.000Z' }),
      rec({ id: 'c1', createdAt: '2026-12-22T09:00:00.000Z' }),
      rec({ id: 'other', dateKey: '2026-12-21' }),
    ];
    const day = getDayEntries(TODAY, records, 'recipient', TODAY);
    expect(day.daily?.id).toBe('d');
    expect(day.created.map((r) => r.id)).toEqual(['c1', 'c2']);
  });

  it('prefers the sender gift over the system daily', () => {
    const records = [
      rec({ id: 'sys', kind: 'daily', author: 'system', saved: true }),
      rec({ id: 'gift', kind: 'daily', author: 'sender', saved: true }),
    ];
    expect(getDayEntries(TODAY, records, 'recipient', TODAY).daily?.id).toBe('gift');
  });

  it('groups, filters by month and builds the polaroid wall', () => {
    const records = [
      rec({ id: 'a', dateKey: '2026-12-01', favorite: true }),
      rec({ id: 'b', dateKey: '2026-12-20' }),
      rec({ id: 'c', dateKey: '2026-11-30' }),
      futureGift,
    ];
    expect([...groupByDate(records, 'recipient', TODAY).keys()].sort()).toEqual(['2026-11-30', '2026-12-01', '2026-12-20']);
    expect(recordsInMonth(records, 2026, 11).map((r) => r.id).sort()).toContain('a');
    expect(polaroidCollection(records, 'recipient', TODAY).map((r) => r.id)).toEqual(['b', 'a', 'c']);
    expect(polaroidCollection(records, 'recipient', TODAY, { favoritesOnly: true }).map((r) => r.id)).toEqual(['a']);
  });
});

describe('navigation machine', () => {
  it('follows the main flow', () => {
    let s: SceneState = 'daily';
    const step = (e: Parameters<typeof transition>[1]) => {
      const next = transition(s, e);
      expect(next, `${s} --${e}-->`).not.toBeNull();
      s = next!;
    };
    step('VISIT_SHOP');
    expect(s).toBe('exterior');
    step('ENTER');
    step('GO_SELECTION');
    step('GO_WORKBENCH');
    step('GO_CALENDAR');
    step('OPEN_BOUQUET');
    expect(s).toBe('viewer');
    step('BACK');
    expect(s).toBe('calendar');
    step('BACK');
    expect(s).toBe('interior');
    step('EXIT');
    expect(s).toBe('exterior');
  });

  it('rejects invalid events', () => {
    expect(transition('daily', 'GO_WORKBENCH')).toBeNull();
    expect(transition('exterior', 'GO_CALENDAR')).toBeNull();
  });

  it('every target state exists and has a camera shot', () => {
    for (const s of Object.keys(SCENES) as SceneState[]) {
      for (const e of availableEvents(s)) {
        const t = transition(s, e)!;
        expect(SCENES[t].shot).toBeTruthy();
      }
    }
  });

  it('keeps both environments mounted during a transition', () => {
    expect(environmentsFor('daily', 'exterior').sort()).toEqual(['dailyStage', 'exterior']);
  });

  it('finds shortest paths between scenes', () => {
    expect(findPath('daily', 'calendar')).toEqual(['VISIT_SHOP', 'ENTER', 'GO_CALENDAR']);
    expect(findPath('workbench', 'workbench')).toEqual([]);
    const all = Object.keys(SCENES) as SceneState[];
    for (const a of all) for (const b of all) if (b !== 'viewer' || a === 'calendar') expect(findPath(a, b), `${a}->${b}`).not.toBeNull();
  });
});
