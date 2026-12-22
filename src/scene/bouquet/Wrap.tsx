// Placeholder wrapping paper cone and ribbon. Swap for a GLB or textured
// version by changing this component only; it receives ids, not colors.

import { getPaper, getRibbon } from '../../assets/materials';
import type { WrapStyle } from '../../core/types';
import { doubleSide, getMaterial } from '../materialCache';

export function Wrap({ wrap, spread }: { wrap: WrapStyle; spread: number }) {
  const paper = getPaper(wrap.paperId);
  const ribbon = getRibbon(wrap.ribbonId);
  const top = Math.min(0.2, Math.max(0.09, spread * 0.7 + 0.045));
  return (
    <group>
      {/* Open cone, wide at the top. */}
      <mesh
        position={[0, -0.035, 0]}
        material={getMaterial(paper.color, { roughness: paper.roughness, side: doubleSide })}
        dispose={null}
      >
        <cylinderGeometry args={[top, 0.028, 0.21, 14, 1, true]} />
      </mesh>
      {/* A second, rotated sheet so the paper reads as folded layers. */}
      <mesh
        position={[0, -0.045, 0]}
        rotation={[0, Math.PI / 7, 0.05]}
        material={getMaterial(paper.color, { roughness: paper.roughness, side: doubleSide })}
        dispose={null}
      >
        <cylinderGeometry args={[top * 1.05, 0.032, 0.17, 7, 1, true, 0, Math.PI * 1.1]} />
      </mesh>
      <mesh position={[0, -0.115, 0]} rotation={[Math.PI / 2, 0, 0]} material={getMaterial(ribbon.color, { roughness: ribbon.roughness })} dispose={null}>
        <torusGeometry args={[0.04, 0.008, 8, 24]} />
      </mesh>
      {/* Bow loops and tails. */}
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 0.025, -0.115, 0.04]} rotation={[0, 0, side * 0.6]}>
          <mesh material={getMaterial(ribbon.color, { roughness: ribbon.roughness })} dispose={null}>
            <torusGeometry args={[0.018, 0.005, 6, 16]} />
          </mesh>
          <mesh position={[side * 0.006, -0.04, 0]} rotation={[0, 0, side * -0.5]} material={getMaterial(ribbon.color, { roughness: ribbon.roughness, side: doubleSide })} dispose={null}>
            <planeGeometry args={[0.014, 0.07]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
