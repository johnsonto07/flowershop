// Local stand-in for the sender's app. Gifts are written to the same local
// store the recipient reads, which is what Supabase sync will do later.

import { useMemo, useState } from 'react';
import { addDays, formatLongDate } from '../core/date';
import { getPalette } from '../core/flowers/palettes';
import type { Arrangement } from '../core/types';
import { useAppStore } from '../state/store';
import { FlowerSummary } from './common';

export function SenderPanel() {
  const records = useAppStore((s) => s.records);
  const today = useAppStore((s) => s.today);
  const a = useAppStore.getState();
  const gifts = useMemo(
    () => records.filter((r) => r.kind === 'daily' && r.author === 'sender').sort((x, y) => x.dateKey.localeCompare(y.dateKey)),
    [records],
  );
  const [dateKey, setDateKey] = useState(addDays(today, 1));
  const [message, setMessage] = useState('');
  const [draft, setDraft] = useState<{ arrangement: Arrangement; paletteId: string } | null>(null);

  const shuffle = () => setDraft(a.draftGift(dateKey, Math.random().toString(36).slice(2)));

  return (
    <aside className="panel sender" aria-label="Sender test panel">
      <div className="row">
        <h2>Send flowers</h2>
        <button type="button" className="link" onClick={() => a.setSenderOpen(false)}>
          Close
        </button>
      </div>
      <p className="muted small">
        Local test mode. Gifts are stored on this computer and show up as the recipient's daily bouquet on the chosen date.
      </p>

      <section>
        <h3>New gift</h3>
        <label className="field">
          <span>Deliver on</span>
          <input type="date" value={dateKey} min={today} onChange={(e) => setDateKey(e.target.value)} />
        </label>
        {dateKey === today && <p className="small tag">Replaces today's bouquet.</p>}
        <textarea rows={3} maxLength={400} placeholder="Your note" value={message} onChange={(e) => setMessage(e.target.value)} />
        <div className="actions tight">
          <button type="button" className="small" onClick={shuffle}>
            {draft ? 'Shuffle again' : 'Pick a bouquet for me'}
          </button>
          <button
            type="button"
            className="small"
            onClick={() => {
              a.resetWorkbench();
              a.clearSelection();
              a.setWorkbenchText({ message });
              a.setSenderOpen(false);
              a.goTo('selection');
            }}
          >
            Arrange by hand in the shop
          </button>
        </div>
        {draft && (
          <div className="draft">
            <p className="small">{getPalette(draft.paletteId)?.name}</p>
            <FlowerSummary arrangement={draft.arrangement} />
            <button
              type="button"
              className="primary"
              onClick={async () => {
                await a.sendGift({ dateKey, message, arrangement: draft.arrangement, paletteId: draft.paletteId });
                setDraft(null);
                setMessage('');
              }}
            >
              Schedule for {formatLongDate(dateKey)}
            </button>
          </div>
        )}
      </section>

      <section>
        <h3>Scheduled and sent</h3>
        {gifts.length === 0 && <p className="muted small">No gifts yet.</p>}
        <ul className="gift-list">
          {gifts.map((g) => (
            <li key={g.id}>
              <div>
                <strong>{formatLongDate(g.dateKey)}</strong>
                <span className="small muted">
                  {' '}
                  · {g.dateKey > today ? 'upcoming' : g.dateKey === today ? 'today' : 'delivered'} · {g.arrangement.stems.length} stems
                </span>
                {g.message && <p className="small note">“{g.message}”</p>}
              </div>
              {g.dateKey >= today && (
                <button type="button" className="small danger" onClick={() => void a.cancelGift(g.id)}>
                  Cancel
                </button>
              )}
            </li>
          ))}
        </ul>
      </section>
    </aside>
  );
}
