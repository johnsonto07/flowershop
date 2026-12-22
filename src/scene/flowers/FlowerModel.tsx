// Renders one bloom (no stem) for a flower id + color id. Uses the registry's
// GLB when configured, otherwise the procedural placeholder. Unknown flower
// ids (e.g. a retired flower in an old bouquet) render a neutral sphere.

import { Suspense, useMemo } from 'react';
import { Color, Mesh, type Material, type MeshStandardMaterial } from 'three';
import { flowerRegistry } from '../../assets/flowers';
import { getMaterial } from '../materialCache';
import { getPlaceholder } from './placeholders';
import { AssetErrorBoundary, useManagedGLTF } from '../assetLifecycle';
import type { PlaceholderKind } from '../../core/types';

interface Props {
  flowerId: string;
  colorId: string;
}

export function FlowerModel({ flowerId, colorId }: Props) {
  const def = flowerRegistry.get(flowerId);
  const color = flowerRegistry.resolveColor(flowerId, colorId);
  const hex = color?.hex ?? '#d9d4cc';
  const placeholder = <PlaceholderBloom kind={def?.model.placeholder ?? 'generic'} hex={hex} />;
  if (!def?.model.path) return placeholder;
  return (
    <AssetErrorBoundary fallback={placeholder}>
      <Suspense fallback={placeholder}>
        <GltfBloom path={def.model.path} scale={def.model.scale} hex={hex} tintTarget={def.model.tintTarget} />
      </Suspense>
    </AssetErrorBoundary>
  );
}

export function PlaceholderBloom({ kind, hex }: { kind: PlaceholderKind; hex: string }) {
  const parts = getPlaceholder(kind);
  return (
    <group>
      <mesh geometry={parts.petals} material={getMaterial(hex, { roughness: 0.75 })} dispose={null} />
      {parts.accent && (
        <mesh geometry={parts.accent} material={getMaterial(parts.accentColor ?? '#4f7a3a', { roughness: 0.8 })} dispose={null} />
      )}
    </group>
  );
}

function GltfBloom({ path, scale, hex, tintTarget }: { path: string; scale: number; hex: string; tintTarget?: string }) {
  const gltf = useManagedGLTF(path);
  // Clone per instance; tinted materials are per-instance clones as well.
  const object = useMemo(() => {
    const root = gltf.scene.clone(true);
    const tint = new Color(hex);
    root.traverse((o) => {
      if (!(o instanceof Mesh)) return;
      const mats: Material[] = Array.isArray(o.material) ? o.material : [o.material];
      const next = mats.map((m) => {
        const matches = tintTarget ? o.name === tintTarget || m.name === tintTarget : !/stem|leaf/i.test(m.name);
        if (!matches || !('color' in m)) return m;
        const c = (m as MeshStandardMaterial).clone();
        c.color = tint.clone();
        c.userData.instanceClone = true;
        return c;
      });
      o.material = Array.isArray(o.material) ? next : next[0];
    });
    return root;
  }, [gltf, hex, tintTarget]);

  return <primitive object={object} scale={scale} dispose={null} />;
}
