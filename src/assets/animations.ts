// Animation and transition timing. All motion constants live here.

export const ANIMATION = {
  camera: {
    /** Exponential damping rate for position/target. Higher = snappier. */
    damping: 2.6,
    /** Distance (m) at which a waypoint counts as reached. */
    waypointTolerance: 0.25,
    /** Distance (m) at which the final shot counts as settled. */
    settleTolerance: 0.02,
    /** Parallax follow rate. */
    parallaxDamping: 3,
  },
  fade: { outMs: 350, inMs: 450 },
  bloomSway: { amplitude: 0.025, speed: 0.9 },
  hover: { emissive: '#ffcf8a', intensity: 0.45 },
  street: {
    carSpeed: 3.2,
    carInterval: 9,
    pedestrianSpeed: 0.9,
  },
  turntable: { dragSpeed: 0.012 },
};
