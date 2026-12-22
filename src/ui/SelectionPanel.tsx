import { useEffect, useState } from 'react';
import { flowerRegistry } from '../assets/flowers';
import { useAppStore } from '../state/store';
import { Stepper, Swatch } from './common';
import { FlowerInspector } from './FlowerInspector';

export function SelectionPanel() {
  const inspectedId = useAppStore((s) => s.inspectedFlowerId);
  const inspectFlower = useAppStore((s) => s.inspectFlower);
  const selection = useAppStore((s) => s.selection);
  const changeQuantity = useAppStore((s) => s.changeQuantity);
  const clearSelection = useAppStore((s) => s.clearSelection);
  const dispatch = useAppStore((s) => s.dispatch);
  const flowers = flowerRegistry.list();
  const inspected = inspectedId ? flowerRegistry.get(inspectedId) : undefined;
  const [colorId, setColorId] = useState<string | null>(null);

  useEffect(() => {
    setColorId(inspected?.colors[0].id ?? null);
  }, [inspected]);

  const qty = (fid: string, cid: string) => selection.find((i) => i.flowerId === fid && i.colorId === cid)?.quantity ?? 0;
  const total = selection.reduce((s, i) => s + i.quantity, 0);

  return (
    <aside className="panel right wide">
      <h2>Flower displays</h2>
      <p className="muted">Click a bucket or a card to look closer.</p>
      <div className="variety-grid">
        {flowers.map((f) => (
          <button
            type="button"
            key={f.id}
            className={`variety ${f.id === inspectedId ? 'active' : ''}`}
            onClick={() => inspectFlower(f.id)}
          >
            <strong>{f.displayName}</strong>
            <span className="dots">
              {f.colors.map((c) => (
                <span key={c.id} className="dot" style={{ background: c.hex }} />
              ))}
            </span>
          </button>
        ))}
      </div>

      {inspected && colorId && (
        <section className="inspect">
          <FlowerInspector flowerId={inspected.id} colorId={colorId} />
          <div>
            <h3>{inspected.displayName}</h3>
            <p className="muted small">
              <em>{inspected.species}</em>
            </p>
            <p className="small">{inspected.description}</p>
            <div className="swatches">
              {inspected.colors.map((c) => (
                <Swatch key={c.id} hex={c.hex} title={c.name} selected={c.id === colorId} onClick={() => setColorId(c.id)} />
              ))}
            </div>
            <div className="row">
              <span>{inspected.colors.find((c) => c.id === colorId)?.name}</span>
              <Stepper
                label={`${inspected.displayName} stems`}
                value={qty(inspected.id, colorId)}
                onChange={(d) => changeQuantity(inspected.id, colorId, d)}
              />
            </div>
          </div>
        </section>
      )}

      <section>
        <h3>Your selection {total > 0 && <span className="muted">({total} stems)</span>}</h3>
        {selection.length === 0 && <p className="muted small">Nothing picked yet.</p>}
        <ul className="selection-list">
          {selection.map((it) => {
            const def = flowerRegistry.get(it.flowerId);
            const color = flowerRegistry.resolveColor(it.flowerId, it.colorId);
            return (
              <li key={`${it.flowerId}/${it.colorId}`}>
                <span className="dot" style={{ background: color?.hex }} />
                <span className="grow">
                  {color?.name} {def?.displayName}
                </span>
                <Stepper label={`${def?.displayName} stems`} value={it.quantity} onChange={(d) => changeQuantity(it.flowerId, it.colorId, d)} />
              </li>
            );
          })}
        </ul>
      </section>

      <div className="actions">
        <button type="button" onClick={() => dispatch('BACK')}>
          Back
        </button>
        {selection.length > 0 && (
          <button type="button" className="link" onClick={clearSelection}>
            Clear
          </button>
        )}
        <button type="button" className="primary" disabled={total === 0} onClick={() => dispatch('GO_WORKBENCH')}>
          To the workbench
        </button>
      </div>
    </aside>
  );
}
