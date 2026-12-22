// Buckets on a tiered stand along the left wall, one per registry flower.
// Generated from the registry, so new flowers get a bucket automatically.

import { Html } from '@react-three/drei';
import { useMemo } from 'react';
import { flowerRegistry } from '../../assets/flowers';
import { ENVIRONMENT_MODELS } from '../../assets/environments';
import { SURFACES } from '../../assets/materials';
import { createRng } from '../../core/rng';
import { useAppStore } from '../../state/store';
import { BouquetView } from '../bouquet/BouquetView';
import { Interactable } from '../Interactable';
import { Box, Cylinder } from './Box';
import { ModelSlot } from '../ModelSlot';
import type { Arrangement } from '../../core/types';

const SPACING = 0.52;

export function FlowerDisplays() {
  const scene = useAppStore((s) => s.scene);
  const inspected = useAppStore((s) => s.inspectedFlowerId);
  const goTo = useAppStore((s) => s.goTo);
  const inspectFlower = useAppStore((s) => s.inspectFlower);
  const flowers = flowerRegistry.list();
  const stand = ENVIRONMENT_MODELS.flowerStand;
  const width = flowers.length * SPACING + 0.3;

  return (
    <group position={stand.position} rotation={stand.rotation}>
      {/* Two-step stand: local x runs along the wall, -z toward the wall. */}
      <ModelSlot id="flowerStand" local>
        <Box size={[width, 0.4, 0.7]} position={[0, 0.2, 0]} mat={SURFACES.darkWood} />
        <Box size={[width, 0.75, 0.35]} position={[0, 0.375, -0.2]} mat={SURFACES.darkWood} />
      </ModelSlot>
      {flowers.map((def, i) => {
        const x = (i - (flowers.length - 1) / 2) * SPACING;
        const back = i % 2 === 1;
        const y = back ? 0.75 : 0.4;
        const z = back ? -0.2 : 0.12;
        return (
          <Interactable
            key={def.id}
            name={`bucket:${def.id}`}
            enabled={scene === 'interior' || scene === 'selection'}
            label={scene === 'selection' ? undefined : def.displayName}
            labelOffset={[0, 0.75, 0]}
            position={[x, y, z]}
            onActivate={() => {
              inspectFlower(def.id);
              if (scene !== 'selection') goTo('selection');
            }}
          >
            <ModelSlot id="bucket" local>
              <Cylinder args={[0.16, 0.13, 0.32, 18]} position={[0, 0.16, 0]} mat={SURFACES.zinc} />
            </ModelSlot>
            <BucketBunch flowerId={def.id} />
            {scene === 'selection' && (
              <Html position={[0, -0.02, 0.2]} center zIndexRange={[10, 0]} style={{ pointerEvents: 'none' }}>
                <div className={`bucket-tag ${inspected === def.id ? 'active' : ''}`}>{def.displayName}</div>
              </Html>
            )}
          </Interactable>
        );
      })}
    </group>
  );
}

/** A loose bunch showing every color variant of the flower. */
function BucketBunch({ flowerId }: { flowerId: string }) {
  const arrangement = useMemo<Arrangement>(() => {
    const def = flowerRegistry.require(flowerId);
    const rng = createRng(`bucket:${flowerId}`);
    const n = 7;
    return {
      schemaVersion: 1,
      wrap: { paperId: 'kraft', ribbonId: 'ivory' },
      stems: Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2 + rng.range(-0.3, 0.3);
        const r = i === 0 ? 0 : rng.range(0.05, 0.09);
        return {
          id: `${flowerId}-${i}`,
          flowerId,
          colorId: def.colors[i % def.colors.length].id,
          position: [r * Math.cos(a), 0, r * Math.sin(a)],
          rotation: [0, rng.range(0, 6), 0],
          stemLength: def.stem.defaultLength * rng.range(0.85, 1.0),
        };
      }),
    };
  }, [flowerId]);
  return (
    <group position={[0, 0.26, 0]}>
      <BouquetView arrangement={arrangement} showWrap={false} />
    </group>
  );
}
