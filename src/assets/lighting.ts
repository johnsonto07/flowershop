// Lighting presets per environment. Swap values here to relight a scene.

import type { Vec3 } from '../core/types';

export interface LightingPreset {
  ambient: { color: string; intensity: number };
  hemisphere?: { sky: string; ground: string; intensity: number };
  directional?: Array<{ color: string; intensity: number; position: Vec3 }>;
  points?: Array<{ color: string; intensity: number; position: Vec3; distance: number; decay?: number }>;
  background?: string;
  fog?: { color: string; near: number; far: number };
}

export const LIGHTING: Record<'daily' | 'exterior' | 'interior', LightingPreset> = {
  daily: {
    ambient: { color: '#fff1e0', intensity: 0.5 },
    directional: [
      { color: '#ffe2bd', intensity: 2.2, position: [-1.5, 3, 62.5] },
      { color: '#c9d8ff', intensity: 0.5, position: [2, 2, 58] },
    ],
    points: [{ color: '#ffcf9a', intensity: 1.5, position: [0.8, 1.6, 60.8], distance: 4 }],
  },
  exterior: {
    ambient: { color: '#ffffff', intensity: 0.35 },
    hemisphere: { sky: '#cfe0f5', ground: '#6b5a4a', intensity: 0.9 },
    directional: [{ color: '#ffe7c4', intensity: 2.0, position: [6, 12, 8] }],
    points: [{ color: '#ffb871', intensity: 2, position: [-4.2, 3.6, 3.2], distance: 8 }],
  },
  interior: {
    ambient: { color: '#ffe8cf', intensity: 0.45 },
    hemisphere: { sky: '#fff3df', ground: '#7a5c44', intensity: 0.6 },
    points: [
      { color: '#ffd39b', intensity: 6, position: [0, 3.2, -2.5], distance: 9, decay: 1.6 },
      { color: '#ffd39b', intensity: 6, position: [0, 3.2, -6], distance: 9, decay: 1.6 },
      { color: '#ffe9c9', intensity: 3, position: [-2.5, 2.6, -4], distance: 5, decay: 1.6 },
      { color: '#ffe9c9', intensity: 2.5, position: [2.6, 2.6, -6.6], distance: 5, decay: 1.6 },
    ],
  },
};

export const SCENE_BACKGROUND = '#2b2420';
