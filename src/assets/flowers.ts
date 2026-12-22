// Flower registry data. To add a flower, append a definition here (and
// optionally drop a GLB into public/models/flowers/). Nothing else changes.
//
// IDs (flower and color) are stored in saved bouquets: never rename them.
// Tags: the first tag is the hue family used for palette matching.

import { FlowerRegistry } from '../core/flowers/registry';
import type { FlowerDefinition } from '../core/types';

export const FLOWER_DEFINITIONS: FlowerDefinition[] = [
  {
    id: 'peony',
    displayName: 'Peony',
    species: 'Paeonia lactiflora',
    description: 'Big, ruffled blooms that open wide. The star of a bouquet.',
    role: 'focal',
    colors: [
      { id: 'blush', name: 'Blush', hex: '#f2b8c6', tags: ['pink', 'pastel'] },
      { id: 'coral', name: 'Coral Charm', hex: '#f08a6c', tags: ['coral', 'warm'] },
      { id: 'white', name: 'Duchesse White', hex: '#f6f1ea', tags: ['white', 'neutral'] },
      { id: 'magenta', name: 'Magenta', hex: '#c2306e', tags: ['magenta', 'bold'] },
    ],
    model: { path: undefined, placeholder: 'peony', scale: 1 },
    stem: { defaultLength: 0.42, minLength: 0.25, maxLength: 0.6, radius: 0.006 },
    bloom: { radius: 0.065, height: 0.07 },
    anchors: { stemBase: [0, 0, 0], bloomCenter: [0, 0, 0] },
    arrangement: { ring: 'center', weight: 3 },
  },
  {
    id: 'rose',
    displayName: 'Garden Rose',
    species: 'Rosa',
    description: 'Classic cupped petals on a straight stem.',
    role: 'focal',
    colors: [
      { id: 'red', name: 'Red', hex: '#b3122e', tags: ['red', 'bold'] },
      { id: 'blush', name: 'Blush', hex: '#f4c2c9', tags: ['pink', 'pastel'] },
      { id: 'white', name: 'Ivory', hex: '#f5efe2', tags: ['white', 'neutral'] },
      { id: 'peach', name: 'Peach', hex: '#f7b993', tags: ['peach', 'warm', 'pastel'] },
      { id: 'lavender', name: 'Lavender', hex: '#b9a3cf', tags: ['lavender', 'cool', 'pastel'] },
    ],
    model: { path: undefined, placeholder: 'rose', scale: 1 },
    stem: { defaultLength: 0.45, minLength: 0.25, maxLength: 0.65, radius: 0.005 },
    bloom: { radius: 0.04, height: 0.055 },
    anchors: { stemBase: [0, 0, 0], bloomCenter: [0, 0, 0] },
    arrangement: { ring: 'center', weight: 3 },
  },
  {
    id: 'tulip',
    displayName: 'Tulip',
    species: 'Tulipa',
    description: 'Smooth, egg-shaped cups that lean toward the light.',
    role: 'secondary',
    colors: [
      { id: 'yellow', name: 'Butter Yellow', hex: '#f5d76e', tags: ['yellow', 'warm'] },
      { id: 'pink', name: 'Pink', hex: '#ee9bb5', tags: ['pink'] },
      { id: 'purple', name: 'Purple', hex: '#7b4b94', tags: ['purple', 'cool'] },
      { id: 'white', name: 'White', hex: '#f7f4ee', tags: ['white', 'neutral'] },
      { id: 'orange', name: 'Orange', hex: '#f08a3c', tags: ['orange', 'warm'] },
    ],
    model: { path: undefined, placeholder: 'tulip', scale: 1 },
    stem: { defaultLength: 0.4, minLength: 0.25, maxLength: 0.55, radius: 0.005 },
    bloom: { radius: 0.03, height: 0.06 },
    anchors: { stemBase: [0, 0, 0], bloomCenter: [0, 0, 0] },
    arrangement: { ring: 'middle', weight: 2 },
  },
  {
    id: 'ranunculus',
    displayName: 'Ranunculus',
    species: 'Ranunculus asiaticus',
    description: 'Tightly layered, paper-thin petals in soft tones.',
    role: 'secondary',
    colors: [
      { id: 'peach', name: 'Peach', hex: '#f6b48f', tags: ['peach', 'warm', 'pastel'] },
      { id: 'coral', name: 'Coral', hex: '#ef7a62', tags: ['coral', 'warm'] },
      { id: 'white', name: 'White', hex: '#f8f3ea', tags: ['white', 'neutral'] },
      { id: 'pink', name: 'Hot Pink', hex: '#e0507f', tags: ['pink', 'bold'] },
      { id: 'butter', name: 'Butter', hex: '#f6e3a1', tags: ['yellow', 'pastel'] },
    ],
    model: { path: undefined, placeholder: 'ranunculus', scale: 1 },
    stem: { defaultLength: 0.38, minLength: 0.22, maxLength: 0.5, radius: 0.004 },
    bloom: { radius: 0.035, height: 0.035 },
    anchors: { stemBase: [0, 0, 0], bloomCenter: [0, 0, 0] },
    arrangement: { ring: 'middle', weight: 2 },
  },
  {
    id: 'hydrangea',
    displayName: 'Hydrangea',
    species: 'Hydrangea macrophylla',
    description: 'A full dome of tiny florets. Fills space generously.',
    role: 'focal',
    colors: [
      { id: 'blue', name: 'Blue', hex: '#8fb3dd', tags: ['blue', 'cool'] },
      { id: 'lavender', name: 'Lavender', hex: '#b7a6d6', tags: ['lavender', 'cool', 'pastel'] },
      { id: 'white', name: 'White', hex: '#f1f1ea', tags: ['white', 'neutral'] },
      { id: 'pink', name: 'Pink', hex: '#e9a9c0', tags: ['pink', 'pastel'] },
    ],
    model: { path: undefined, placeholder: 'hydrangea', scale: 1 },
    stem: { defaultLength: 0.38, minLength: 0.22, maxLength: 0.5, radius: 0.008 },
    bloom: { radius: 0.085, height: 0.07 },
    anchors: { stemBase: [0, 0, 0], bloomCenter: [0, 0, 0] },
    arrangement: { ring: 'center', weight: 2 },
  },
  {
    id: 'babys-breath',
    displayName: "Baby's Breath",
    species: 'Gypsophila paniculata',
    description: 'Clouds of tiny blossoms that soften the edges.',
    role: 'filler',
    colors: [
      { id: 'white', name: 'White', hex: '#fbfaf5', tags: ['white', 'neutral'] },
      { id: 'blush', name: 'Blush', hex: '#f3d3dc', tags: ['pink', 'pastel'] },
    ],
    model: { path: undefined, placeholder: 'babys-breath', scale: 1 },
    stem: { defaultLength: 0.44, minLength: 0.25, maxLength: 0.6, radius: 0.003 },
    bloom: { radius: 0.07, height: 0.06 },
    anchors: { stemBase: [0, 0, 0], bloomCenter: [0, 0, 0] },
    arrangement: { ring: 'outer', weight: 1 },
  },
];

export const flowerRegistry = new FlowerRegistry(FLOWER_DEFINITIONS);
