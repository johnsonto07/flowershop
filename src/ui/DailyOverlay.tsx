import { getPalette } from '../core/flowers/palettes';
import { formatLongDate } from '../core/date';
import { selectDaily, useAppStore } from '../state/store';
import { FlowerSummary } from './common';

export function DailyOverlay() {
  const daily = useAppStore(selectDaily);
  const today = useAppStore((s) => s.today);
  const saveDaily = useAppStore((s) => s.saveDaily);
  const dispatch = useAppStore((s) => s.dispatch);
  const transitioning = useAppStore((s) => s.transitioning);
  if (!daily) return null;
  const palette = daily.paletteId ? getPalette(daily.paletteId) : undefined;
  const fromSender = daily.author === 'sender';

  return (
    <aside className="panel card-panel right">
      <p className="eyebrow">{formatLongDate(today)}</p>
      <h1>{fromSender ? 'A bouquet was left for you' : 'Your bouquet for today'}</h1>
      {palette && <p className="muted">{palette.name}</p>}
      {daily.message && <blockquote className="note">{daily.message}</blockquote>}
      <FlowerSummary arrangement={daily.arrangement} />
      <div className="actions">
        <button type="button" disabled={daily.saved || transitioning} onClick={() => void saveDaily()}>
          {daily.saved ? 'Saved to calendar' : 'Save bouquet'}
        </button>
        <button type="button" className="primary" onClick={() => dispatch('VISIT_SHOP')}>
          Visit Flower Shop
        </button>
      </div>
      <a className="shop-link" href="shop/">
        Visit The Corner Florist
      </a>
    </aside>
  );
}
