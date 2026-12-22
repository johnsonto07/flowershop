// Sound effect registry. Put files in public/sounds/ and set the path.
// A missing path means the effect is silent; nothing else needs changing.

export type SoundId = 'hover' | 'click' | 'doorBell' | 'paperRustle' | 'save' | 'pageTurn';

export const SOUNDS: Record<SoundId, { path?: string; volume: number }> = {
  hover: { path: undefined, volume: 0.2 },
  click: { path: undefined, volume: 0.4 },
  doorBell: { path: undefined, volume: 0.6 }, // e.g. 'sounds/door-bell.mp3'
  paperRustle: { path: undefined, volume: 0.5 },
  save: { path: undefined, volume: 0.5 },
  pageTurn: { path: undefined, volume: 0.5 },
};
