// Lazy GLB loading with reference counting. A model loads the first time a
// component needs it and is disposed (GPU buffers, textures, loader cache) a
// short while after the last user unmounts, so moving between scenes back
// and forth does not thrash the loader.

import { Component, useEffect, type ReactNode } from 'react';
import { createElement, Fragment } from 'react';
import { useGLTF } from '@react-three/drei';
import { Mesh, type Material, type Object3D, type Texture } from 'three';

type GLTFLike = { scene: Object3D };

const refs = new Map<string, { count: number; gltf: GLTFLike; timer?: ReturnType<typeof setTimeout> }>();
const RELEASE_DELAY_MS = 20_000;

export function useManagedGLTF(path: string): GLTFLike {
  const gltf = useGLTF(path) as unknown as GLTFLike;
  useEffect(() => {
    const entry = refs.get(path) ?? { count: 0, gltf };
    if (entry.timer) clearTimeout(entry.timer);
    entry.timer = undefined;
    entry.count += 1;
    refs.set(path, entry);
    return () => {
      entry.count -= 1;
      if (entry.count > 0) return;
      entry.timer = setTimeout(() => {
        if (entry.count > 0) return;
        disposeObject(entry.gltf.scene);
        useGLTF.clear(path);
        refs.delete(path);
      }, RELEASE_DELAY_MS);
    };
  }, [path, gltf]);
  return gltf;
}

export function disposeObject(root: Object3D) {
  root.traverse((o) => {
    if (!(o instanceof Mesh)) return;
    o.geometry?.dispose();
    const mats: Material[] = Array.isArray(o.material) ? o.material : [o.material];
    for (const m of mats) {
      for (const value of Object.values(m)) {
        if (value && typeof value === 'object' && (value as Texture).isTexture) (value as Texture).dispose();
      }
      m.dispose();
    }
  });
}

/** Number of GLBs currently held, for the debug overlay. */
export function loadedAssetCount() {
  return refs.size;
}

const warned = new Set<string>();

interface BoundaryProps {
  fallback: ReactNode;
  children: ReactNode;
}

/** Falls back to a placeholder when a model file is missing or broken. */
export class AssetErrorBoundary extends Component<BoundaryProps, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    if (warned.has(msg)) return;
    warned.add(msg);
    console.warn('Model failed to load, using placeholder:', msg);
  }
  render() {
    return createElement(Fragment, null, this.state.failed ? this.props.fallback : this.props.children);
  }
}
