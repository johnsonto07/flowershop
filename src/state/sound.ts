// Plays sound effects from assets/sounds.ts. Missing files are silent.

import { SOUNDS, type SoundId } from '../assets/sounds';

const cache = new Map<SoundId, HTMLAudioElement>();
let muted = false;

export function setMuted(value: boolean) {
  muted = value;
}

export function playSound(id: SoundId) {
  const def = SOUNDS[id];
  if (muted || !def?.path || typeof Audio === 'undefined') return;
  let el = cache.get(id);
  if (!el) {
    el = new Audio(def.path);
    el.volume = def.volume;
    cache.set(id, el);
  }
  el.currentTime = 0;
  el.play().catch(() => {
    /* autoplay restrictions or missing file: stay silent */
  });
}
