import { useAppStore } from '../state/store';

export function InteriorOverlay() {
  const dispatch = useAppStore((s) => s.dispatch);
  const greeting = useAppStore((s) => s.greeting);
  const setGreeting = useAppStore((s) => s.setGreeting);
  return (
    <>
      {greeting && (
        <div className="speech" role="dialog" aria-label="Florist">
          <p>{greeting}</p>
          <button type="button" className="link" onClick={() => setGreeting(null)}>
            Thanks!
          </button>
        </div>
      )}
      <div className="hint-bar">
        <span>Move the cursor to look around. Hover over things to see what they are.</span>
        <button type="button" className="primary" onClick={() => dispatch('GO_SELECTION')}>
          Choose flowers
        </button>
        <button type="button" onClick={() => dispatch('GO_WORKBENCH')}>
          Workbench
        </button>
        <button type="button" onClick={() => dispatch('GO_CALENDAR')}>
          Memory calendar
        </button>
        <button type="button" onClick={() => dispatch('EXIT')}>
          Leave the shop
        </button>
      </div>
    </>
  );
}
