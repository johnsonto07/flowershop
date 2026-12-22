import { useEffect } from 'react';
import { Stage } from './scene/Stage';
import { useAppStore } from './state/store';
import { Overlay } from './ui/Overlay';

export function App() {
  const status = useAppStore((s) => s.status);
  const error = useAppStore((s) => s.error);

  useEffect(() => {
    void useAppStore.getState().init();
    // Roll over to a new daily bouquet if the app stays open past midnight.
    const timer = setInterval(() => void useAppStore.getState().checkDate(), 60_000);
    const onFocus = () => void useAppStore.getState().checkDate();
    window.addEventListener('focus', onFocus);
    return () => {
      clearInterval(timer);
      window.removeEventListener('focus', onFocus);
    };
  }, []);

  if (status === 'error') {
    return (
      <div className="splash">
        <h1>Something went wrong</h1>
        <p>{error}</p>
      </div>
    );
  }
  if (status === 'loading') {
    return (
      <div className="splash">
        <h1>Opening the shop…</h1>
      </div>
    );
  }
  return (
    <div className="app">
      <Stage />
      <Overlay />
    </div>
  );
}
