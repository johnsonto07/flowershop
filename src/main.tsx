import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { useAppStore } from './state/store';
import './ui/styles.css';

if (import.meta.env.DEV) {
  // Handy for debugging and browser automation during development.
  (window as unknown as { __flowershop: typeof useAppStore }).__flowershop = useAppStore;
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
