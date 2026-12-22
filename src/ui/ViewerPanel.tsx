import { formatLongDate } from '../core/date';
import { useAppStore } from '../state/store';
import { FlowerSummary, Slider } from './common';

export function ViewerPanel() {
  const record = useAppStore((s) => s.records.find((r) => r.id === s.viewerRecordId));
  const spin = useAppStore((s) => s.workbench.spin);
  const a = useAppStore.getState();
  if (!record) {
    return (
      <aside className="panel left">
        <p>This bouquet is no longer saved.</p>
        <button type="button" onClick={() => a.dispatch('BACK')}>
          Back to calendar
        </button>
      </aside>
    );
  }
  return (
    <aside className="panel left">
      <p className="eyebrow">{formatLongDate(record.dateKey)}</p>
      <h2>{record.title ?? (record.kind === 'daily' ? 'Daily bouquet' : 'Your bouquet')}</h2>
      {record.message && <blockquote className="note">{record.message}</blockquote>}
      <FlowerSummary arrangement={record.arrangement} />
      <p className="muted small">Drag around the bouquet to turn it.</p>
      <Slider label="Turn" min={-Math.PI} max={Math.PI} value={Math.max(-Math.PI, Math.min(Math.PI, spin))} format={(v) => `${Math.round((v * 180) / Math.PI)}°`} onChange={a.setSpin} />
      <div className="actions">
        <button type="button" className={`fav-btn ${record.favorite ? 'on' : ''}`} onClick={() => void a.toggleFavorite(record.id)}>
          {record.favorite ? '♥ Favorite' : '♡ Favorite'}
        </button>
        <button
          type="button"
          onClick={() => {
            a.loadIntoWorkbench(record.arrangement);
            a.goTo('workbench');
          }}
        >
          Remake
        </button>
        <button type="button" className="primary" onClick={() => a.dispatch('BACK')}>
          Back to calendar
        </button>
      </div>
    </aside>
  );
}
