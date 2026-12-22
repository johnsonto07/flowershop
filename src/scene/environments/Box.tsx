// Tiny helpers for placeholder geometry with per-mesh materials (so hover
// highlighting and future replacement stay local).

import type { Vec3 } from '../../core/types';
import type { MaterialDef } from '../../assets/materials';

interface BoxProps {
  size: Vec3;
  position?: Vec3;
  rotation?: Vec3;
  mat: Pick<MaterialDef, 'color' | 'roughness' | 'metalness'>;
  emissive?: string;
  emissiveIntensity?: number;
  transparent?: boolean;
  opacity?: number;
}

export function Box({ size, position, rotation, mat, emissive, emissiveIntensity, transparent, opacity }: BoxProps) {
  return (
    <mesh position={position} rotation={rotation}>
      <boxGeometry args={size} />
      <meshStandardMaterial
        color={mat.color}
        roughness={mat.roughness}
        metalness={mat.metalness ?? 0}
        emissive={emissive ?? '#000000'}
        emissiveIntensity={emissiveIntensity ?? 1}
        transparent={transparent}
        opacity={opacity ?? 1}
      />
    </mesh>
  );
}

export function Cylinder({
  args,
  position,
  rotation,
  mat,
}: {
  args: [number, number, number, number?];
  position?: Vec3;
  rotation?: Vec3;
  mat: Pick<MaterialDef, 'color' | 'roughness' | 'metalness'>;
}) {
  return (
    <mesh position={position} rotation={rotation}>
      <cylinderGeometry args={[args[0], args[1], args[2], args[3] ?? 20]} />
      <meshStandardMaterial color={mat.color} roughness={mat.roughness} metalness={mat.metalness ?? 0} />
    </mesh>
  );
}
