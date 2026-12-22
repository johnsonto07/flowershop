import { useState } from 'react';
import { flowerRegistry } from '../assets/flowers';
import { RIBBONS, WRAP_PAPERS } from '../assets/materials';
import { remainingInTray } from '../core/bouquet/summary';
import { addDays } from '../core/date';
import { useAppStore } from '../state/store';
import { Slider, Swatch } from './common';

export function WorkbenchPanel() {
  const wb = useAppStore((s) => s.workbench);
  const selection = useAppStore((s) => s.selection);
  const role = useAppStore((s) => s.role);
  const today = useAppStore((s) => s.today);
  const a = useAppStore.getState();
  const tray = remainingInTray(selection, wb.arrangement);
  const stems = wb.arrangement.stems;
  const selected = stems.find((s) => s.id === wb.selectedStemId);
  const selectedDef = selected ? flowerRegistry.get(selected.flowerId) : undefined;
  const [giftDate, setGiftDate] = useState(addDays(today, 1));
  const [busy, setBusy] = useState(false);

  const finish = async () => {
    setBusy(true);
    try {
      if (role === 'sender') {
        await a.sendGift({ dateKey: giftDate, message: wb.message, arrangement: wb.arrangement });
        a.resetWorkbench();
        a.clearSelection();
      } else {
        const rec = await a.finalizeWorkbench();
        if (rec) a.setCalendar({ selectedDate: rec.dateKey });
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <aside className="panel left wide">
      <h2>Workbench</h2>
      <p className="muted small">Click a bloom to select it, drag it to move. Drag empty space to turn the bouquet.</p>

      <section>
        <h3>Waiting in the tray</h3>
        {tray.length === 0 && <p className="muted small">Everything you picked is in the bouquet.</p>}
        <ul className="selection-list">
          {tray.map((it) => {
            const color = flowerRegistry.resolveColor(it.flowerId, it.colorId);
            return (
              <li key={`${it.flowerId}/${it.colorId}`}>
                <span className="dot" style={{ background: color?.hex }} />
                <span className="grow">
                  {it.quantity} × {color?.name} {flowerRegistry.get(it.flowerId)?.displayName}
                </span>
                <button type="button" className="small" onClick={() => a.addStem(it.flowerId, it.colorId)}>
                  Add
                </button>
              </li>
            );
          })}
        </ul>
        <div className="actions tight">
          {tray.length > 0 && (
            <button type="button" className="small" onClick={a.addAllFromTray}>
              Add all
            </button>
          )}
          <button type="button" className="small" onClick={() => a.dispatch('GO_SELECTION')}>
            Pick more flowers
          </button>
        </div>
      </section>

      <section>
        <h3>In the bouquet ({stems.length})</h3>
        <div className="chips">
          {stems.map((s, i) => {
            const color = flowerRegistry.resolveColor(s.flowerId, s.colorId);
            return (
              <button
                type="button"
                key={s.id}
                className={`chip ${s.id === wb.selectedStemId ? 'active' : ''}`}
                onClick={() => a.selectStem(s.id === wb.selectedStemId ? null : s.id)}
                title={`${color?.name} ${flowerRegistry.get(s.flowerId)?.displayName ?? s.flowerId}`}
              >
                <span className="dot" style={{ background: color?.hex ?? '#ccc' }} />
                {i + 1}
              </button>
            );
          })}
        </div>
        {selected && (
          <div className="stem-editor">
            <div className="row">
              <strong>
                {flowerRegistry.resolveColor(selected.flowerId, selected.colorId)?.name} {selectedDef?.displayName ?? selected.flowerId}
              </strong>
              <button type="button" className="small danger" onClick={() => a.removeStem(selected.id)}>
                Remove
              </button>
            </div>
            <Slider label="Left / right" min={-0.22} max={0.22} value={selected.position[0]} onChange={(v) => a.updateStem(selected.id, { position: [v, selected.position[1], selected.position[2]] })} />
            <Slider label="Front / back" min={-0.22} max={0.22} value={selected.position[2]} onChange={(v) => a.updateStem(selected.id, { position: [selected.position[0], selected.position[1], v] })} />
            <Slider
              label="Stem length"
              min={selectedDef?.stem.minLength ?? 0.2}
              max={selectedDef?.stem.maxLength ?? 0.7}
              value={selected.stemLength}
              format={(v) => `${Math.round(v * 100)} cm`}
              onChange={(v) => a.updateStem(selected.id, { stemLength: v })}
            />
            <Slider label="Tilt forward" min={-0.8} max={0.8} value={selected.rotation[0]} onChange={(v) => a.updateStem(selected.id, { rotation: [v, selected.rotation[1], selected.rotation[2]] })} />
            <Slider label="Tilt sideways" min={-0.8} max={0.8} value={selected.rotation[2]} onChange={(v) => a.updateStem(selected.id, { rotation: [selected.rotation[0], selected.rotation[1], v] })} />
            <Slider label="Turn bloom" min={0} max={Math.PI * 2} value={selected.rotation[1]} format={(v) => `${Math.round((v * 180) / Math.PI)}°`} onChange={(v) => a.updateStem(selected.id, { rotation: [selected.rotation[0], v, selected.rotation[2]] })} />
          </div>
        )}
        <div className="actions tight">
          <button type="button" className="small" disabled={stems.length === 0} onClick={a.autoArrangeWorkbench}>
            Arrange for me
          </button>
        </div>
        <Slider label="Turn bouquet" min={-Math.PI} max={Math.PI} value={((wb.spin + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI} format={(v) => `${Math.round((v * 180) / Math.PI)}°`} onChange={a.setSpin} />
      </section>

      <section>
        <h3>Wrapping</h3>
        <div className="swatches labelled">
          {WRAP_PAPERS.map((p) => (
            <Swatch key={p.id} hex={p.color} title={`${p.name} paper`} selected={wb.arrangement.wrap.paperId === p.id} onClick={() => a.setWrap({ paperId: p.id })} />
          ))}
        </div>
        <h3>Ribbon</h3>
        <div className="swatches labelled">
          {RIBBONS.map((r) => (
            <Swatch key={r.id} hex={r.color} title={`${r.name} ribbon`} selected={wb.arrangement.wrap.ribbonId === r.id} onClick={() => a.setWrap({ ribbonId: r.id })} />
          ))}
        </div>
      </section>

      <section>
        <h3>{role === 'sender' ? 'Send as a gift' : 'Finish'}</h3>
        {role !== 'sender' && (
          <input type="text" placeholder="Name this bouquet (optional)" value={wb.title} maxLength={60} onChange={(e) => a.setWorkbenchText({ title: e.target.value })} />
        )}
        <textarea placeholder="A note to go with it (optional)" value={wb.message} maxLength={400} rows={3} onChange={(e) => a.setWorkbenchText({ message: e.target.value })} />
        {role === 'sender' && (
          <label className="field">
            <span>Deliver on</span>
            <input type="date" value={giftDate} min={today} onChange={(e) => setGiftDate(e.target.value)} />
            {giftDate === today && <em className="small">Replaces today's bouquet.</em>}
          </label>
        )}
        <div className="actions">
          <button type="button" className="primary" disabled={stems.length === 0 || busy} onClick={() => void finish()}>
            {role === 'sender' ? 'Schedule gift' : 'Finish bouquet'}
          </button>
        </div>
      </section>
    </aside>
  );
}
