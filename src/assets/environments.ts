// Environment models. Each slot renders a placeholder until `path` points to
// a GLB under public/models/environment/ (path relative to public/, e.g.
// 'models/environment/storefront.glb'). Transforms place the model in the
// world so an artist can export at the origin. Slots marked "local" below are
// already positioned by their parent, so only `scale` applies to them; their
// GLB should be exported centered on the object's own origin.
//   local: flowerStand, bucket, workbench, florist, calendarBoard

import type { Vec3 } from '../core/types';

export interface EnvironmentModel {
  path?: string;
  position: Vec3;
  rotation: Vec3;
  scale: number;
}

export const ENVIRONMENT_MODELS = {
  storefront: { path: undefined, position: [0, 0, 0], rotation: [0, 0, 0], scale: 1 },
  street: { path: undefined, position: [0, 0, 0], rotation: [0, 0, 0], scale: 1 },
  interiorShell: { path: undefined, position: [0, 0, 0], rotation: [0, 0, 0], scale: 1 },
  flowerStand: { path: undefined, position: [-3.4, 0, -4.1], rotation: [0, Math.PI / 2, 0], scale: 1 },
  bucket: { path: undefined, position: [0, 0, 0], rotation: [0, 0, 0], scale: 1 },
  workbench: { path: undefined, position: [0, 0, -7.05], rotation: [0, 0, 0], scale: 1 },
  register: { path: undefined, position: [2.3, 0, -4.2], rotation: [0, -Math.PI / 2, 0], scale: 1 },
  florist: { path: undefined, position: [3.1, 0, -4.2], rotation: [0, -Math.PI / 2, 0], scale: 1 },
  calendarBoard: { path: undefined, position: [2.6, 1.75, -7.93], rotation: [0, 0, 0], scale: 1 },
  dailyTable: { path: undefined, position: [0, 0, 60], rotation: [0, 0, 0], scale: 1 },
} satisfies Record<string, EnvironmentModel>;

export type EnvironmentModelId = keyof typeof ENVIRONMENT_MODELS;

/** Where bouquets sit in the world (binding point). */
export const BOUQUET_ANCHORS = {
  daily: [0, 0.98, 60] as Vec3,
  workbench: [0, 1.08, -6.95] as Vec3,
};
