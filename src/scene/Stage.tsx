// The single persistent WebGL canvas. Environments are lazy chunks mounted
// only while the current (or just-left) scene needs them; unmounting lets
// R3F dispose their geometry and materials.

import { Suspense, lazy, useEffect } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { PerspectiveCamera } from 'three';
import { SCENE_BACKGROUND } from '../assets/lighting';
import { environmentsFor, type EnvironmentId } from '../core/navigation/machine';
import { useAppStore } from '../state/store';
import { captureService } from '../state/captureService';
import { CameraRig } from './CameraRig';

const ENVIRONMENTS: Record<EnvironmentId, React.LazyExoticComponent<() => React.JSX.Element>> = {
  dailyStage: lazy(() => import('./environments/DailyStage')),
  exterior: lazy(() => import('./environments/Exterior')),
  interior: lazy(() => import('./environments/Interior')),
};

export function Stage() {
  const scene = useAppStore((s) => s.scene);
  const previous = useAppStore((s) => s.previousScene);
  const envs = previous ? environmentsFor(scene, previous) : environmentsFor(scene);

  return (
    <Canvas
      className="stage"
      dpr={[1, 1.75]}
      camera={{ fov: 45, near: 0.02, far: 200 }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      onPointerMissed={() => useAppStore.getState().selectStem(null)}
    >
      <color attach="background" args={[SCENE_BACKGROUND]} />
      <CameraRig />
      <CaptureBridge />
      {envs.map((id) => {
        const Env = ENVIRONMENTS[id];
        return (
          <Suspense key={id} fallback={null}>
            <Env />
          </Suspense>
        );
      })}
    </Canvas>
  );
}

/**
 * Renders the framed bouquet with a temporary camera straight into the
 * canvas and copies a centered square out. Called from a UI event; the next
 * animation frame redraws the normal view, so the user never sees it.
 */
function CaptureBridge() {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  useEffect(() => {
    captureService.registerRenderer((req) => {
      const canvas = gl.domElement;
      const cam = new PerspectiveCamera(req.fov, canvas.width / canvas.height, 0.01, 200);
      cam.position.set(...req.position);
      cam.lookAt(...req.target);
      cam.layers.set(0);
      gl.render(scene, cam);
      const size = req.size ?? 512;
      const side = Math.min(canvas.width, canvas.height);
      const out = document.createElement('canvas');
      out.width = size;
      out.height = size;
      out.getContext('2d')!.drawImage(canvas, (canvas.width - side) / 2, (canvas.height - side) / 2, side, side, 0, 0, size, size);
      return out.toDataURL('image/jpeg', 0.86);
    });
    return () => captureService.registerRenderer(null);
  }, [gl, scene]);
  return null;
}
