// Camera shots and transitions. Positions are world-space meters.
// World layout: storefront faces +z at z=0; the shop interior spans
// x -4..4, z -8..0; the daily-bouquet stage sits apart at z=60.

import type { Vec3 } from '../core/types';
import type { SceneState } from '../core/navigation/machine';

export interface CameraShot {
  position: Vec3;
  target: Vec3;
  fov: number;
  /** Max cursor parallax offset applied to the look target (x, y), meters. */
  parallax?: [number, number];
}

export const CAMERA_SHOTS: Record<string, CameraShot> = {
  daily: { position: [-0.1, 1.34, 61.05], target: [0.12, 1.1, 60], fov: 40, parallax: [0.06, 0.03] },
  exterior: { position: [0, 1.75, 10.5], target: [0, 2.0, 0], fov: 46, parallax: [0.6, 0.25] },
  interior: { position: [0, 1.7, -0.7], target: [0, 1.3, -6], fov: 60, parallax: [1.2, 0.35] },
  selection: { position: [-0.7, 1.65, -4.55], target: [-3.4, 0.95, -4.55], fov: 50 },
  workbench: { position: [-0.18, 1.42, -6.08], target: [-0.18, 1.2, -6.95], fov: 42 },
  calendar: { position: [2.6, 1.72, -6.2], target: [2.6, 1.72, -7.93], fov: 50 },
};

export type TransitionStyle = 'fly' | 'fade';

export interface TransitionDef {
  from: SceneState | '*';
  to: SceneState | '*';
  style: TransitionStyle;
  /** Waypoints the camera passes through before settling on the target shot. */
  via?: CameraShot[];
}

const doorway: CameraShot = { position: [0, 1.65, 0.6], target: [0, 1.6, -4], fov: 52 };
const doorwayOut: CameraShot = { position: [0, 1.65, -0.6], target: [0, 1.7, 6], fov: 52 };

// First match wins.
export const TRANSITIONS: TransitionDef[] = [
  { from: 'daily', to: '*', style: 'fade' },
  { from: '*', to: 'daily', style: 'fade' },
  { from: 'exterior', to: 'interior', style: 'fly', via: [doorway] },
  { from: 'interior', to: 'exterior', style: 'fly', via: [doorwayOut] },
  { from: 'exterior', to: '*', style: 'fade' },
  { from: '*', to: 'exterior', style: 'fade' },
  { from: '*', to: '*', style: 'fly' },
];

export function findTransition(from: SceneState, to: SceneState): TransitionDef {
  return (
    TRANSITIONS.find((t) => (t.from === '*' || t.from === from) && (t.to === '*' || t.to === to)) ?? {
      from,
      to,
      style: 'fly',
    }
  );
}

/** Where the capture camera sits relative to a bouquet's binding point. */
export const CAPTURE_FRAMING = { offset: [0, 0.14, 0.62] as Vec3, lookOffset: [0, 0.1, 0] as Vec3, fov: 38 };
