// DOM layer above the canvas. One panel per scene plus global chrome.

import { useEffect, useRef } from 'react';
import { useAppStore } from '../state/store';
import { fade } from '../state/fade';
import { TopBar } from './TopBar';
import { DailyOverlay } from './DailyOverlay';
import { ExteriorOverlay } from './ExteriorOverlay';
import { InteriorOverlay } from './InteriorOverlay';
import { SelectionPanel } from './SelectionPanel';
import { WorkbenchPanel } from './WorkbenchPanel';
import { CalendarPanel } from './CalendarPanel';
import { ViewerPanel } from './ViewerPanel';
import { SenderPanel } from './SenderPanel';

export function Overlay() {
  const scene = useAppStore((s) => s.scene);
  const senderOpen = useAppStore((s) => s.senderOpen);
  const role = useAppStore((s) => s.role);
  const toast = useAppStore((s) => s.toast);
  const fadeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fade.register(fadeRef.current);
    return () => fade.register(null);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => useAppStore.getState().showToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  return (
    <div className="overlay">
      <TopBar />
      <div key={scene} className="scene-panel">
        {scene === 'daily' && <DailyOverlay />}
        {scene === 'exterior' && <ExteriorOverlay />}
        {scene === 'interior' && <InteriorOverlay />}
        {scene === 'selection' && <SelectionPanel />}
        {scene === 'workbench' && <WorkbenchPanel />}
        {scene === 'calendar' && <CalendarPanel />}
        {scene === 'viewer' && <ViewerPanel />}
      </div>
      {role === 'sender' && senderOpen && <SenderPanel />}
      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
      <div ref={fadeRef} className="fade-layer" />
    </div>
  );
}
