import { useAppStore } from '../state/store';

export function ExteriorOverlay() {
  const dispatch = useAppStore((s) => s.dispatch);
  return (
    <div className="hint-bar">
      <span>Click the door to step inside.</span>
      <button type="button" className="primary" onClick={() => dispatch('ENTER')}>
        Enter the shop
      </button>
    </div>
  );
}
