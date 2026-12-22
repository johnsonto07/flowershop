import { SCENES } from '../core/navigation/machine';
import { useAppStore } from '../state/store';

export function TopBar() {
  const scene = useAppStore((s) => s.scene);
  const role = useAppStore((s) => s.role);
  const setRole = useAppStore((s) => s.setRole);
  const senderOpen = useAppStore((s) => s.senderOpen);
  const setSenderOpen = useAppStore((s) => s.setSenderOpen);
  const goTo = useAppStore((s) => s.goTo);
  const inShop = !['daily', 'exterior'].includes(scene);

  return (
    <header className="topbar">
      <div className="brand">
        <strong>The Corner Florist</strong>
        <span>{SCENES[scene].label}</span>
      </div>
      <nav className="quicknav" aria-label="Shortcuts">
        {scene !== 'daily' && (
          <button type="button" onClick={() => goTo('daily')}>
            Today's bouquet
          </button>
        )}
        {inShop && scene !== 'calendar' && (
          <button type="button" onClick={() => goTo('calendar')}>
            Calendar
          </button>
        )}
      </nav>
      <div className="role">
        <label>
          <span>Viewing as</span>
          <select value={role} onChange={(e) => setRole(e.target.value as 'recipient' | 'sender')}>
            <option value="recipient">Recipient</option>
            <option value="sender">Sender (local test)</option>
          </select>
        </label>
        {role === 'sender' && (
          <button type="button" className="primary small" onClick={() => setSenderOpen(!senderOpen)}>
            {senderOpen ? 'Hide gifts' : 'Gifts'}
          </button>
        )}
      </div>
    </header>
  );
}
