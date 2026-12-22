// Moves the camera between shots. Every frame the camera damps toward the
// current goal, so changing the goal mid-flight just redirects it: all
// transitions are interruptible. 'fade' transitions dip to a solid color,
// cut, and fade back in.

import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { PerspectiveCamera, Vector3 } from 'three';
import { ANIMATION } from '../assets/animations';
import { CAMERA_SHOTS, findTransition, type CameraShot } from '../assets/cameras';
import { SCENES } from '../core/navigation/machine';
import { useAppStore } from '../state/store';
import { fade } from '../state/fade';
import { HELPER_LAYER } from './bouquet/BouquetView';

type Phase = 'fly' | 'fadeOut' | 'fadeIn' | 'settled';

export function CameraRig() {
  const camera = useThree((s) => s.camera) as PerspectiveCamera;
  const scene = useAppStore((s) => s.scene);
  const transitionId = useAppStore((s) => s.transitionId);
  const look = useRef(new Vector3());
  const parallax = useRef(new Vector3());
  const goal = useRef<{ queue: CameraShot[]; final: CameraShot; phase: Phase; t: number }>({
    queue: [],
    final: CAMERA_SHOTS[SCENES[scene].shot],
    phase: 'settled',
    t: 0,
  });

  // Place the camera on the first shot without animating.
  useEffect(() => {
    const shot = CAMERA_SHOTS[SCENES[useAppStore.getState().scene].shot];
    camera.position.set(...shot.position);
    look.current.set(...shot.target);
    camera.fov = shot.fov;
    camera.updateProjectionMatrix();
    camera.lookAt(look.current);
    camera.layers.enable(HELPER_LAYER);
  }, [camera]);

  useEffect(() => {
    if (transitionId === 0) return;
    const { scene: to, previousScene } = useAppStore.getState();
    const final = CAMERA_SHOTS[SCENES[to].shot];
    const def = findTransition(previousScene ?? to, to);
    const current = fade.get();
    goal.current =
      def.style === 'fade'
        ? { queue: [], final, phase: 'fadeOut', t: current * (ANIMATION.fade.outMs / 1000) }
        : { queue: [...(def.via ?? [])], final, phase: current > 0 ? 'fadeIn' : 'fly', t: (1 - current) * (ANIMATION.fade.inMs / 1000) };
  }, [transitionId]);

  useFrame((state, rawDt) => {
    const dt = Math.min(rawDt, 0.1);
    const g = goal.current;
    const out = ANIMATION.fade.outMs / 1000;
    const inn = ANIMATION.fade.inMs / 1000;

    if (g.phase === 'fadeOut') {
      g.t += dt;
      fade.set(g.t / out);
      if (g.t >= out) {
        camera.position.set(...g.final.position);
        look.current.set(...g.final.target);
        camera.fov = g.final.fov;
        camera.updateProjectionMatrix();
        g.phase = 'fadeIn';
        g.t = 0;
      }
    } else if (g.phase === 'fadeIn') {
      g.t += dt;
      fade.set(1 - g.t / inn);
      if (g.t >= inn) {
        fade.set(0);
        g.phase = g.queue.length || !near(camera.position, g.final.position, ANIMATION.camera.settleTolerance) ? 'fly' : 'settled';
        if (g.phase === 'settled') finish();
      }
    }

    if (g.phase === 'fly') {
      const target = g.queue[0] ?? g.final;
      const k = 1 - Math.exp(-ANIMATION.camera.damping * dt);
      camera.position.lerp(tmp.set(...target.position), k);
      look.current.lerp(tmp.set(...target.target), k);
      camera.fov += (target.fov - camera.fov) * k;
      camera.updateProjectionMatrix();
      if (g.queue.length) {
        if (near(camera.position, target.position, ANIMATION.camera.waypointTolerance)) g.queue.shift();
      } else if (near(camera.position, g.final.position, ANIMATION.camera.settleTolerance * 5)) {
        g.phase = 'settled';
        finish();
      }
    } else if (g.phase === 'settled') {
      // Keep easing the last few centimeters.
      const k = 1 - Math.exp(-ANIMATION.camera.damping * dt);
      camera.position.lerp(tmp.set(...g.final.position), k);
      look.current.lerp(tmp.set(...g.final.target), k);
    }

    // Cursor parallax on the look target, only once settled.
    const allow = g.phase === 'settled' && SCENES[useAppStore.getState().scene].parallax && g.final.parallax;
    const [px, py] = allow ? g.final.parallax! : [0, 0];
    const kp = 1 - Math.exp(-ANIMATION.camera.parallaxDamping * dt);
    parallax.current.lerp(tmp.set(state.pointer.x * px, state.pointer.y * py, 0), kp);
    lookAt.copy(look.current);
    // Offset sideways relative to the view direction.
    camera.getWorldDirection(forward);
    right.crossVectors(forward, UP).normalize();
    lookAt.addScaledVector(right, parallax.current.x).addScaledVector(UP, parallax.current.y);
    camera.lookAt(lookAt);
  });

  function finish() {
    if (useAppStore.getState().transitioning) useAppStore.getState().completeTransition();
  }

  return null;
}

const tmp = new Vector3();
const lookAt = new Vector3();
const forward = new Vector3();
const right = new Vector3();
const UP = new Vector3(0, 1, 0);

function near(a: Vector3, b: readonly [number, number, number], tol: number) {
  return a.distanceTo(tmp.set(b[0], b[1], b[2])) < tol;
}
