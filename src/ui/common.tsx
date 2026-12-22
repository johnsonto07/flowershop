import { useEffect } from 'react';
import { flowerRegistry } from '../assets/flowers';
import { summarizeArrangement } from '../core/bouquet/summary';
import type { Arrangement, BouquetRecord } from '../core/types';
import { useAppStore } from '../state/store';

export function Swatch({ hex, selected, onClick, title }: { hex: string; selected?: boolean; onClick?: () => void; title?: string }) {
  return (
    <button
      type="button"
      className={`swatch ${selected ? 'selected' : ''}`}
      style={{ background: hex }}
      onClick={onClick}
      title={title}
      aria-label={title}
      aria-pressed={selected}
    />
  );
}

export function Stepper({ value, onChange, min = 0, max = 24, label }: { value: number; onChange: (delta: number) => void; min?: number; max?: number; label: string }) {
  return (
    <div className="stepper" aria-label={label}>
      <button type="button" onClick={() => onChange(-1)} disabled={value <= min} aria-label={`Fewer ${label}`}>
        −
      </button>
      <span>{value}</span>
      <button type="button" onClick={() => onChange(1)} disabled={value >= max} aria-label={`More ${label}`}>
        +
      </button>
    </div>
  );
}

export function FlowerSummary({ arrangement }: { arrangement: Arrangement }) {
  const lines = summarizeArrangement(arrangement, flowerRegistry);
  return (
    <ul className="summary">
      {lines.map((l) => (
        <li key={`${l.flowerId}/${l.colorId}`}>
          <span className="dot" style={{ background: l.hex }} />
          {l.count} × {l.colorName} {l.flowerName}
        </li>
      ))}
    </ul>
  );
}

/** Preview image, or a color collage when no photo was captured. */
export function BouquetThumb({ record, className = '' }: { record: BouquetRecord; className?: string }) {
  const preview = useAppStore((s) => s.previews[record.id]);
  const ensurePreview = useAppStore((s) => s.ensurePreview);
  useEffect(() => {
    if (record.hasPreview) void ensurePreview(record.id);
  }, [record.id, record.hasPreview, ensurePreview]);
  if (preview) return <img className={`thumb ${className}`} src={preview} alt={record.title ?? 'Bouquet'} />;
  const colors = summarizeArrangement(record.arrangement, flowerRegistry).map((l) => l.hex);
  return (
    <div className={`thumb collage ${className}`} aria-label="Bouquet colors">
      {colors.slice(0, 6).map((c, i) => (
        <span key={i} style={{ background: c }} />
      ))}
    </div>
  );
}

export function Slider({
  label,
  value,
  min,
  max,
  step = 0.001,
  onChange,
  format,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (v: number) => void;
  format?: (v: number) => string;
}) {
  return (
    <label className="slider">
      <span>
        {label}
        <em>{format ? format(value) : value.toFixed(2)}</em>
      </span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </label>
  );
}
