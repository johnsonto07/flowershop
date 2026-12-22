// Small turntable view of a single stem, used while inspecting a variety.
// It has its own lightweight canvas that unmounts with the panel.

import { Canvas, useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import type { Group } from 'three';
import { BouquetView } from '../scene/bouquet/BouquetView';
import { flowerRegistry } from '../assets/flowers';

export function FlowerInspector({ flowerId, colorId }: { flowerId: string; colorId: string }) {
  const def = flowerRegistry.get(flowerId);
  if (!def) return null;
  return (
    <div className="inspector">
      <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0.24, 0.42], fov: 35 }} frameloop="always">
        <ambientLight intensity={0.9} />
        <directionalLight position={[1, 2, 1.5]} intensity={2.2} />
        <Turntable>
          <BouquetView
            showWrap={false}
            arrangement={{
              schemaVersion: 1,
              wrap: { paperId: 'kraft', ribbonId: 'ivory' },
              stems: [{ id: 'inspect', flowerId, colorId, position: [0, 0, 0], rotation: [0.35, 0, 0], stemLength: def.stem.defaultLength * 0.8 }],
            }}
          />
        </Turntable>
      </Canvas>
    </div>
  );
}

function Turntable({ children }: { children: React.ReactNode }) {
  const ref = useRef<Group>(null);
  useFrame((_, dt) => {
    if (ref.current) ref.current.rotation.y += dt * 0.6;
  });
  return (
    <group ref={ref} position={[0, -0.1, 0]}>
      {children}
    </group>
  );
}
