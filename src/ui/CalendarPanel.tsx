import { useMemo } from 'react';
import { getDayEntries, getMonthGrid, groupByDate, polaroidCollection, shiftMonth } from '../core/calendar/calendar';
import { formatLongDate } from '../core/date';
import type { BouquetRecord } from '../core/types';
import { useAppStore } from '../state/store';
import { playSound } from '../state/sound';
import { BouquetThumb, FlowerSummary } from './common';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function CalendarPanel() {
  const records = useAppStore((s) => s.records);
  const role = useAppStore((s) => s.role);
  const today = useAppStore((s) => s.today);
  const cal = useAppStore((s) => s.calendar);
  const setCalendar = useAppStore((s) => s.setCalendar);
  const dispatch = useAppStore((s) => s.dispatch);

  const grid = useMemo(() => getMonthGrid(cal.year, cal.month, today), [cal.year, cal.month, today]);
  const byDate = useMemo(() => groupByDate(records, role, today), [records, role, today]);
  const day = useMemo(() => getDayEntries(cal.selectedDate, records, role, today), [cal.selectedDate, records, role, today]);
  const wall = useMemo(() => polaroidCollection(records, role, today, { favoritesOnly: cal.favoritesOnly }), [records, role, today, cal.favoritesOnly]);
  const monthName = new Date(cal.year, cal.month, 1).toLocaleDateString(undefined, { month: 'long', year: 'numeric' });

  const move = (delta: number) => {
    playSound('pageTurn');
    setCalendar(shiftMonth(cal.year, cal.month, delta));
  };

  return (
    <div className="calendar-modal" role="dialog" aria-label="Memory calendar">
      <header className="cal-header">
        <div className="tabs">
          <button type="button" className={cal.view === 'month' ? 'active' : ''} onClick={() => setCalendar({ view: 'month' })}>
            Calendar
          </button>
          <button type="button" className={cal.view === 'wall' ? 'active' : ''} onClick={() => setCalendar({ view: 'wall' })}>
            Polaroid wall
          </button>
        </div>
        <label className="toggle">
          <input type="checkbox" checked={cal.favoritesOnly} onChange={(e) => setCalendar({ favoritesOnly: e.target.checked })} />
          Favorites only
        </label>
        <button type="button" onClick={() => dispatch('BACK')}>
          Close
        </button>
      </header>

      {cal.view === 'month' ? (
        <div className="cal-body">
          <section className="month">
            <div className="month-nav">
              <button type="button" onClick={() => move(-1)} aria-label="Previous month">
                ‹
              </button>
              <h2>{monthName}</h2>
              <button type="button" onClick={() => move(1)} aria-label="Next month">
                ›
              </button>
            </div>
            <div className="grid weekdays">
              {WEEKDAYS.map((d) => (
                <span key={d}>{d}</span>
              ))}
            </div>
            <div className="grid days">
              {grid.flat().map((cell) => {
                const entries = (byDate.get(cell.dateKey) ?? []).filter((r) => !cal.favoritesOnly || r.favorite);
                const daily = entries.find((r) => r.kind === 'daily');
                const created = entries.filter((r) => r.kind === 'created').length;
                return (
                  <button
                    type="button"
                    key={cell.dateKey}
                    className={`day ${cell.inMonth ? '' : 'outside'} ${cell.isToday ? 'today' : ''} ${cell.dateKey === cal.selectedDate ? 'selected' : ''}`}
                    onClick={() => setCalendar({ selectedDate: cell.dateKey })}
                  >
                    <span className="num">{cell.day}</span>
                    {daily && <BouquetThumb record={daily} className="mini" />}
                    {created > 0 && <span className="badge">+{created}</span>}
                    {entries.some((r) => r.favorite) && <span className="heart">♥</span>}
                  </button>
                );
              })}
            </div>
          </section>
          <section className="day-detail">
            <h3>{formatLongDate(cal.selectedDate)}</h3>
            {!day.daily && day.created.length === 0 && <p className="muted">No bouquets saved on this day.</p>}
            <div className="polaroids">
              {day.daily && (!cal.favoritesOnly || day.daily.favorite) && <Polaroid record={day.daily} />}
              {day.created.filter((r) => !cal.favoritesOnly || r.favorite).map((r) => (
                <Polaroid key={r.id} record={r} />
              ))}
            </div>
          </section>
        </div>
      ) : (
        <div className="wall">
          {wall.length === 0 && <p className="muted">No bouquets yet. Save today's bouquet or make one at the workbench.</p>}
          {wall.map((r) => (
            <Polaroid key={r.id} record={r} showDate />
          ))}
        </div>
      )}
    </div>
  );
}

function Polaroid({ record, showDate }: { record: BouquetRecord; showDate?: boolean }) {
  const toggleFavorite = useAppStore((s) => s.toggleFavorite);
  const openRecord = useAppStore((s) => s.openRecord);
  const deleteRecord = useAppStore((s) => s.deleteRecord);
  const loadIntoWorkbench = useAppStore((s) => s.loadIntoWorkbench);
  const goTo = useAppStore((s) => s.goTo);
  const today = useAppStore((s) => s.today);
  const caption = record.title ?? (record.kind === 'daily' ? (record.author === 'sender' ? 'A gift' : 'Daily bouquet') : 'Made at the workbench');
  const scheduled = record.dateKey > today;

  return (
    <article className="polaroid">
      <button type="button" className="photo" onClick={() => openRecord(record.id)} title="Open in 3D">
        <BouquetThumb record={record} />
      </button>
      <div className="caption">
        <div className="row">
          <strong>{caption}</strong>
          <button
            type="button"
            className={`fav ${record.favorite ? 'on' : ''}`}
            aria-pressed={record.favorite}
            aria-label={record.favorite ? 'Remove from favorites' : 'Add to favorites'}
            onClick={() => void toggleFavorite(record.id)}
          >
            ♥
          </button>
        </div>
        {showDate && <p className="muted small">{formatLongDate(record.dateKey)}</p>}
        {scheduled && <p className="small tag">Scheduled</p>}
        {record.message && <p className="note small">“{record.message}”</p>}
        <FlowerSummary arrangement={record.arrangement} />
        <div className="actions tight">
          <button type="button" className="small primary" onClick={() => openRecord(record.id)}>
            Open in 3D
          </button>
          <button
            type="button"
            className="small"
            onClick={() => {
              loadIntoWorkbench(record.arrangement);
              goTo('workbench');
            }}
          >
            Remake
          </button>
          {record.kind === 'created' && (
            <button
              type="button"
              className="small danger"
              onClick={() => {
                if (confirm('Delete this bouquet from the calendar?')) void deleteRecord(record.id);
              }}
            >
              Delete
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
