// Renders the GLB configured for an environment slot in
// assets/environments.ts, or the placeholder children when no path is set
// (or the file fails to load).

import { Suspense, useMemo, type ReactNode } from 'react';
import { ENVIRONMENT_MODELS, type EnvironmentModelId } from '../assets/environments';
import { AssetErrorBoundary, useManagedGLTF } from './assetLifecycle';

/**
 * `local`: the slot already sits inside a group placed at the slot's
 * position (e.g. an interactive wrapper), so only the scale is applied.
 */
export function ModelSlot({ id, local = false, children }: { id: EnvironmentModelId; local?: boolean; children: ReactNode }) {
  const def = ENVIRONMENT_MODELS[id] as { path?: string; position: [number, number, number]; rotation: [number, number, number]; scale: number };
  if (!def.path) return <>{children}</>;
  return (
    <AssetErrorBoundary fallback={children}>
      <Suspense fallback={children}>
        <group position={local ? undefined : def.position} rotation={local ? undefined : def.rotation} scale={def.scale}>
          <Gltf path={def.path} />
        </group>
      </Suspense>
    </AssetErrorBoundary>
  );
}

function Gltf({ path }: { path: string }) {
  const gltf = useManagedGLTF(path);
  const object = useMemo(() => gltf.scene.clone(true), [gltf]);
  return <primitive object={object} dispose={null} />;
}
