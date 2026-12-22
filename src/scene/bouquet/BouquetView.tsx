// Renders an Arrangement. The group origin is the binding point. In
// interactive mode stems can be selected and dragged sideways, and dragging
// empty space spins the bouquet like a turntable.

import { useMemo, useRef, type ReactNode } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import { CylinderGeometry, Group, Plane, Quaternion, Vector3, Euler } from 'three';
import { computeStemGeometry } from '../../core/bouquet/geometry';
import type { Arrangement, StemPlacement } from '../../core/types';
import { getMaterial } from '../materialCache';
import { SURFACES } from '../../assets/materials';
import { ANIMATION } from '../../assets/animations';
import { FlowerModel } from '../flowers/FlowerModel';
import { Wrap } from './Wrap';

const UP = new Vector3(0, 1, 0);
const stemGeometry = new CylinderGeometry(1, 1, 1, 6);
stemGeometry.translate(0, 0.5, 0);
/** Layer for editor-only helpers, hidden from preview captures. */
export const HELPER_LAYER = 1;

interface Props {
  arrangement: Arrangement;
  spin?: number;
  sway?: boolean;
  /** Render wrapping paper and ribbon (off for flowers standing in buckets). */
  showWrap?: boolean;
  interactive?: boolean;
  selectedStemId?: string | null;
  onSelectStem?: (id: string | null) => void;
  onMoveStem?: (id: string, position: [number, number, number]) => void;
  onSpin?: (spin: number) => void;
  children?: ReactNode;
}

export function BouquetView({
  arrangement,
  spin = 0,
  sway = false,
  showWrap = true,
  interactive = false,
  selectedStemId,
  onSelectStem,
  onMoveStem,
  onSpin,
}: Props) {
  const swayRef = useRef<Group>(null);
  const spinRef = useRef<Group>(null);
  const drag = useRef<
    | { kind: 'stem'; id: string; plane: Plane; offset: Vector3 }
    | { kind: 'spin'; startX: number; startSpin: number }
    | null
  >(null);

  useFrame(({ clock }) => {
    if (!sway || !swayRef.current) return;
    const t = clock.elapsedTime * ANIMATION.bloomSway.speed;
    swayRef.current.rotation.z = Math.sin(t) * ANIMATION.bloomSway.amplitude;
    swayRef.current.rotation.x = Math.cos(t * 0.7) * ANIMATION.bloomSway.amplitude * 0.6;
  });

  const maxSpread = useMemo(
    () => arrangement.stems.reduce((m, s) => Math.max(m, Math.hypot(s.position[0], s.position[2])), 0),
    [arrangement.stems],
  );

  const toLocal = (world: Vector3) => spinRef.current!.worldToLocal(world.clone());

  const onStemDown = (e: ThreeEvent<PointerEvent>, stem: StemPlacement) => {
    if (!interactive) return;
    e.stopPropagation();
    onSelectStem?.(stem.id);
    if (!onMoveStem || !spinRef.current) return;
    // Drag in a horizontal plane through the bloom.
    const bloomWorld = e.point.clone();
    const plane = new Plane(new Vector3(0, 1, 0), -bloomWorld.y);
    const local = toLocal(bloomWorld);
    const offset = new Vector3(stem.position[0] - local.x, 0, stem.position[2] - local.z);
    drag.current = { kind: 'stem', id: stem.id, plane, offset };
    (e.target as Element).setPointerCapture?.(e.pointerId);
  };

  const onMove = (e: ThreeEvent<PointerEvent>) => {
    const d = drag.current;
    if (!d) return;
    e.stopPropagation();
    if (d.kind === 'spin') {
      onSpin?.(d.startSpin + (e.nativeEvent.clientX - d.startX) * ANIMATION.turntable.dragSpeed);
      return;
    }
    const hit = new Vector3();
    if (!e.ray.intersectPlane(d.plane, hit)) return;
    const local = toLocal(hit).add(d.offset);
    const r = Math.hypot(local.x, local.z);
    const k = r > 0.25 ? 0.25 / r : 1;
    onMoveStem?.(d.id, [round(local.x * k), 0, round(local.z * k)]);
  };

  const onUp = (e: ThreeEvent<PointerEvent>) => {
    if (!drag.current) return;
    drag.current = null;
    (e.target as Element).releasePointerCapture?.(e.pointerId);
  };

  return (
    <group>
      {interactive && (
        // Invisible catcher behind and around the bouquet for turntable drags.
        <mesh
          position={[0, 0.15, -0.35]}
          onPointerDown={(e) => {
            e.stopPropagation();
            onSelectStem?.(null);
            drag.current = { kind: 'spin', startX: e.nativeEvent.clientX, startSpin: spin };
            (e.target as Element).setPointerCapture?.(e.pointerId);
          }}
          onPointerMove={onMove}
          onPointerUp={onUp}
        >
          <planeGeometry args={[3, 2]} />
          <meshBasicMaterial visible={false} />
        </mesh>
      )}
      <group ref={swayRef}>
        <group ref={spinRef} rotation={[0, spin, 0]}>
          {showWrap && <Wrap wrap={arrangement.wrap} spread={maxSpread} />}
          {arrangement.stems.map((stem) => (
            <Stem
              key={stem.id}
              stem={stem}
              selected={stem.id === selectedStemId}
              interactive={interactive}
              onDown={onStemDown}
              onMove={onMove}
              onUp={onUp}
            />
          ))}
        </group>
      </group>
    </group>
  );
}

function Stem({
  stem,
  selected,
  interactive,
  onDown,
  onMove,
  onUp,
}: {
  stem: StemPlacement;
  selected: boolean;
  interactive: boolean;
  onDown: (e: ThreeEvent<PointerEvent>, s: StemPlacement) => void;
  onMove: (e: ThreeEvent<PointerEvent>) => void;
  onUp: (e: ThreeEvent<PointerEvent>) => void;
}) {
  const g = useMemo(() => computeStemGeometry(stem), [stem]);
  const dir = new Vector3(...g.direction);
  const stemQuat = useMemo(() => new Quaternion().setFromUnitVectors(UP, dir), [g]); // eslint-disable-line react-hooks/exhaustive-deps
  const bloomQuat = useMemo(() => {
    const extra = new Quaternion().setFromEuler(new Euler(...stem.rotation));
    return stemQuat.clone().multiply(extra);
  }, [stemQuat, stem.rotation]);
  const total = g.aboveLength + Math.hypot(...g.stemEnd);

  return (
    <group>
      <mesh
        geometry={stemGeometry}
        material={getMaterial(SURFACES.stem.color, { roughness: 0.7 })}
        position={g.stemEnd}
        quaternion={stemQuat}
        scale={[0.0055, total, 0.0055]}
        dispose={null}
      />
      <group
        position={g.bloomCenter}
        quaternion={bloomQuat}
        onPointerDown={interactive ? (e) => onDown(e, stem) : undefined}
        onPointerMove={interactive ? onMove : undefined}
        onPointerUp={interactive ? onUp : undefined}
        onPointerOver={interactive ? () => (document.body.style.cursor = 'grab') : undefined}
        onPointerOut={interactive ? () => (document.body.style.cursor = '') : undefined}
      >
        <FlowerModel flowerId={stem.flowerId} colorId={stem.colorId} />
        {selected && (
          <mesh layers={HELPER_LAYER} renderOrder={10}>
            <torusGeometry args={[0.075, 0.003, 6, 32]} />
            <meshBasicMaterial color="#fff2b0" depthTest={false} transparent opacity={0.9} />
          </mesh>
        )}
      </group>
    </group>
  );
}

function round(v: number) {
  return Math.round(v * 10000) / 10000;
}
