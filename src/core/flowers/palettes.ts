// Color palettes used by the daily generator. A flower color fits a palette
// when its first (hue) tag is listed in `hues`. Wrap paper and ribbon IDs
// refer to entries in src/assets/materials.ts.

import type { ColorVariant } from '../types';

export interface Palette {
  id: string;
  name: string;
  hues: string[];
  /** Hues that must make up the focal bloom, so the palette reads clearly. */
  focalHues: string[];
  papers: string[];
  ribbons: string[];
}

export const PALETTES: Palette[] = [
  {
    id: 'blush-garden',
    name: 'Blush Garden',
    hues: ['pink', 'white', 'peach'],
    focalHues: ['pink', 'peach'],
    papers: ['cream', 'kraft', 'blush'],
    ribbons: ['ivory', 'dusty-rose', 'sage'],
  },
  {
    id: 'sunset-market',
    name: 'Sunset Market',
    hues: ['coral', 'peach', 'yellow', 'orange', 'white'],
    focalHues: ['coral', 'peach'],
    papers: ['kraft', 'cream'],
    ribbons: ['rust', 'ivory'],
  },
  {
    id: 'lavender-mist',
    name: 'Lavender Mist',
    hues: ['lavender', 'purple', 'white', 'blue'],
    focalHues: ['lavender', 'blue'],
    papers: ['cream', 'sage'],
    ribbons: ['lilac', 'ivory'],
  },
  {
    id: 'classic-romance',
    name: 'Classic Romance',
    hues: ['red', 'white', 'pink'],
    focalHues: ['red'],
    papers: ['cream', 'black', 'kraft'],
    ribbons: ['ivory', 'burgundy'],
  },
  {
    id: 'spring-morning',
    name: 'Spring Morning',
    hues: ['yellow', 'white', 'pink'],
    focalHues: ['white', 'pink'],
    papers: ['newsprint', 'cream'],
    ribbons: ['sage', 'butter'],
  },
  {
    id: 'berry-jewel',
    name: 'Berry Jewel',
    hues: ['magenta', 'purple', 'red', 'pink'],
    focalHues: ['magenta', 'red'],
    papers: ['kraft', 'black'],
    ribbons: ['plum', 'burgundy'],
  },
  {
    id: 'coastal-blue',
    name: 'Coastal Blue',
    hues: ['blue', 'white', 'lavender'],
    focalHues: ['blue', 'white'],
    papers: ['cream', 'newsprint'],
    ribbons: ['navy', 'ivory'],
  },
];

export function hueOf(color: ColorVariant): string {
  return color.tags[0];
}

export function colorFitsPalette(color: ColorVariant, palette: Palette): boolean {
  return palette.hues.includes(hueOf(color));
}

export function getPalette(id: string): Palette | undefined {
  return PALETTES.find((p) => p.id === id);
}
