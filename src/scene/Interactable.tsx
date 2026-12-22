// Wraps clickable scene objects: hover highlight (emissive glow on cloned
// materials, so shared materials stay untouched), pointer cursor, optional
// label, and a click handler.

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Html } from '@react-three/drei';
import { Color, Mesh, type Group, type Material, type MeshStandardMaterial } from 'three';
import { ANIMATION } from '../assets/animations';
import { playSound } from '../state/sound';
import type { Vec3 } from '../core/types';

interface Props {
  children: ReactNode;
  onActivate?: () => void;
  label?: string;
  labelOffset?: Vec3;
  enabled?: boolean;
  position?: Vec3;
  rotation?: Vec3;
  name?: string;
}

export function Interactable({ children, onActivate, label, labelOffset = [0, 0.4, 0], enabled = true, position, rotation, name }: Props) {
  const ref = useRef<Group>(null);
  const [hovered, setHovered] = useState(false);
  const active = hovered && enabled;

  useEffect(() => {
    const root = ref.current;
    if (!root || !active) return;
    const swapped: Array<{ mesh: Mesh; original: Material | Material[] }> = [];
    const glow = new Color(ANIMATION.hover.emissive);
    root.traverse((o) => {
      if (!(o instanceof Mesh) || o.layers.mask === 2) return;
      const original = o.material as Material | Material[];
      const highlight = (m: Material) => {
        if (!('emissive' in m)) return m;
        const c = (m as MeshStandardMaterial).clone();
        c.emissive = glow;
        c.emissiveIntensity = ANIMATION.hover.intensity;
        return c;
      };
      o.material = Array.isArray(original) ? original.map(highlight) : highlight(original);
      swapped.push({ mesh: o, original });
    });
    return () => {
      for (const { mesh, original } of swapped) {
        const current = mesh.material as Material | Material[];
        (Array.isArray(current) ? current : [current]).forEach((m) => {
          const originals = Array.isArray(original) ? original : [original];
          if (!originals.includes(m)) m.dispose();
        });
        mesh.material = original;
      }
    };
  }, [active]);

  useEffect(() => {
    if (!active) return;
    document.body.style.cursor = 'pointer';
    return () => {
      document.body.style.cursor = '';
    };
  }, [active]);

  return (
    <group
      ref={ref}
      name={name}
      position={position}
      rotation={rotation}
      onPointerOver={(e) => {
        if (!enabled) return;
        e.stopPropagation();
        setHovered(true);
        playSound('hover');
      }}
      onPointerOut={() => setHovered(false)}
      onClick={(e) => {
        if (!enabled) return;
        e.stopPropagation();
        playSound('click');
        setHovered(false);
        onActivate?.();
      }}
    >
      {children}
      {active && label && (
        <Html position={labelOffset} center style={{ pointerEvents: 'none' }} zIndexRange={[20, 0]}>
          <div className="scene-label">{label}</div>
        </Html>
      )}
    </group>
  );
}
