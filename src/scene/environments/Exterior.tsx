// Placeholder storefront on a city street. Fixed camera; the door is the
// only interactive object. Empty slot groups mark where pedestrians,
// vehicles and street decorations will go.

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import { SURFACES } from '../../assets/materials';
import { LIGHTING } from '../../assets/lighting';
import { ANIMATION } from '../../assets/animations';
import { useAppStore } from '../../state/store';
import { Interactable } from '../Interactable';
import { Lighting } from '../Lighting';
import { Box, Cylinder } from './Box';
import { ModelSlot } from '../ModelSlot';

export default function Exterior() {
  const scene = useAppStore((s) => s.scene);
  const dispatch = useAppStore((s) => s.dispatch);

  return (
    <group name="exterior">
      <Lighting preset={LIGHTING.exterior} />
      <mesh position={[0, 30, -30]}>
        <sphereGeometry args={[80, 16, 8]} />
        <meshBasicMaterial color="#cfe0f0" side={1} />
      </mesh>

      {/* Building facade (z = 0..0.3) with a door gap at x -0.6..0.6 and two windows. */}
      <ModelSlot id="storefront">
      <group name="storefront">
        <Box size={[1.2, 9, 0.3]} position={[-4.4, 4.5, 0.15]} mat={SURFACES.brick} />
        <Box size={[1.2, 9, 0.3]} position={[4.4, 4.5, 0.15]} mat={SURFACES.brick} />
        <Box size={[10, 5.4, 0.3]} position={[0, 6.3, 0.15]} mat={SURFACES.brick} />
        {/* Shopfront frame. */}
        <Box size={[3.2, 0.7, 0.34]} position={[-2.2, 0.35, 0.17]} mat={SURFACES.storefront} />
        <Box size={[3.2, 0.7, 0.34]} position={[2.2, 0.35, 0.17]} mat={SURFACES.storefront} />
        <Box size={[0.2, 2.9, 0.34]} position={[-0.7, 2.05, 0.17]} mat={SURFACES.storefront} />
        <Box size={[0.2, 2.9, 0.34]} position={[0.7, 2.05, 0.17]} mat={SURFACES.storefront} />
        <Box size={[0.2, 2.9, 0.34]} position={[-3.7, 2.05, 0.17]} mat={SURFACES.storefront} />
        <Box size={[0.2, 2.9, 0.34]} position={[3.7, 2.05, 0.17]} mat={SURFACES.storefront} />
        <Box size={[7.6, 0.4, 0.34]} position={[0, 3.4, 0.17]} mat={SURFACES.storefront} />
        <Box size={[1.2, 0.6, 0.34]} position={[0, 3.0, 0.17]} mat={SURFACES.storefront} />
        {/* Windows glow warmly. */}
        <Box size={[2.9, 2.1, 0.05]} position={[-2.2, 1.75, 0.2]} mat={SURFACES.glass} emissive="#ffcf8f" emissiveIntensity={0.35} transparent opacity={0.55} />
        <Box size={[2.9, 2.1, 0.05]} position={[2.2, 1.75, 0.2]} mat={SURFACES.glass} emissive="#ffcf8f" emissiveIntensity={0.35} transparent opacity={0.55} />
        {/* Sign board. */}
        <Box size={[4.2, 0.6, 0.12]} position={[0, 3.95, 0.36]} mat={{ color: '#f2e6cf', roughness: 0.8 }} />
        {/* Awning. */}
        <Box size={[7.8, 0.08, 1.4]} position={[0, 3.45, 0.95]} rotation={[0.32, 0, 0]} mat={SURFACES.awning} />
        {/* Window boxes with flowers. */}
        {[-2.2, 2.2].map((x) => (
          <group key={x} position={[x, 0.78, 0.48]}>
            <Box size={[2.6, 0.2, 0.3]} mat={SURFACES.wood} />
            {Array.from({ length: 9 }, (_, i) => (
              <mesh key={i} position={[-1.1 + i * 0.275, 0.16, 0]}>
                <sphereGeometry args={[0.09, 8, 6]} />
                <meshStandardMaterial color={['#f2b8c6', '#f5d76e', '#f6f1ea'][i % 3]} roughness={0.8} />
              </mesh>
            ))}
          </group>
        ))}
      </group>
      </ModelSlot>

      {/* Door: click to enter. */}
      <Interactable
        name="door"
        enabled={scene === 'exterior'}
        onActivate={() => dispatch('ENTER')}
        label="Step inside"
        labelOffset={[0, 1.4, 0.3]}
        position={[0, 0, 0.12]}
      >
        <Box size={[1.2, 2.6, 0.08]} position={[0, 1.3, 0]} mat={{ color: '#3c5a46', roughness: 0.6 }} />
        <Box size={[0.85, 1.4, 0.09]} position={[0, 1.65, 0]} mat={SURFACES.glass} emissive="#ffcf8f" emissiveIntensity={0.4} transparent opacity={0.7} />
        <Cylinder args={[0.03, 0.03, 0.12, 8]} position={[0.45, 1.2, 0.08]} rotation={[Math.PI / 2, 0, 0]} mat={SURFACES.brass} />
      </Interactable>

      <ModelSlot id="street">
      {/* Sidewalk, curb, street, far side. */}
      <Box size={[30, 0.15, 4]} position={[0, -0.075, 2]} mat={SURFACES.sidewalk} />
      <Box size={[30, 0.18, 0.2]} position={[0, -0.06, 4.05]} mat={{ color: '#7d7a75', roughness: 0.9 }} />
      <Box size={[30, 0.1, 10]} position={[0, -0.2, 9.15]} mat={SURFACES.asphalt} />
      <Box size={[30, 0.15, 3]} position={[0, -0.075, 15.6]} mat={SURFACES.sidewalk} />
      {/* Neighbouring buildings. */}
      <Box size={[6, 10, 1]} position={[-8.1, 5, -0.4]} mat={{ color: '#a06b55', roughness: 0.95 }} />
      <Box size={[6, 12, 1]} position={[8.1, 6, -0.4]} mat={{ color: '#7f6a5d', roughness: 0.95 }} />
      {/* Street lamp. */}
      <group position={[-4.2, 0, 3.4]}>
        <Cylinder args={[0.06, 0.08, 3.6, 10]} position={[0, 1.8, 0]} mat={{ color: '#23292a', roughness: 0.5, metalness: 0.6 }} />
        <mesh position={[0, 3.7, 0]}>
          <sphereGeometry args={[0.18, 12, 8]} />
          <meshStandardMaterial color="#fff1d6" emissive="#ffd08a" emissiveIntensity={1.2} />
        </mesh>
      </group>
      </ModelSlot>

      {/* Slots for future life on the street. */}
      <group name="slot:decorations">
        <Planter position={[2.9, 0, 1.2]} />
        <Planter position={[-2.9, 0, 1.2]} />
      </group>
      <group name="slot:vehicles">
        <PassingCar />
      </group>
      <group name="slot:pedestrians" />
    </group>
  );
}

function Planter({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <Cylinder args={[0.3, 0.24, 0.5, 16]} position={[0, 0.25, 0]} mat={{ color: '#6b5b4b', roughness: 0.9 }} />
      <mesh position={[0, 0.7, 0]}>
        <sphereGeometry args={[0.38, 10, 8]} />
        <meshStandardMaterial color="#5f7d4a" roughness={0.9} />
      </mesh>
    </group>
  );
}

/** Example environmental animation: a placeholder car drives past now and then. */
function PassingCar() {
  const ref = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const { carSpeed, carInterval } = ANIMATION.street;
    const span = 40;
    const t = (clock.elapsedTime % (span / carSpeed + carInterval)) * carSpeed;
    ref.current.position.x = -20 + t;
    ref.current.visible = t < span;
  });
  return (
    <group ref={ref} position={[-20, 0, 7.5]}>
      <Box size={[3.6, 0.8, 1.6]} position={[0, 0.6, 0]} mat={{ color: '#d9b86c', roughness: 0.4, metalness: 0.3 }} />
      <Box size={[2, 0.6, 1.5]} position={[-0.2, 1.3, 0]} mat={{ color: '#d9b86c', roughness: 0.4, metalness: 0.3 }} />
      {[-1.2, 1.2].flatMap((x) =>
        [-0.8, 0.8].map((z) => (
          <Cylinder key={`${x}${z}`} args={[0.32, 0.32, 0.2, 12]} position={[x, 0.3, z]} rotation={[Math.PI / 2, 0, 0]} mat={{ color: '#1d1d1d', roughness: 0.9 }} />
        )),
      )}
    </group>
  );
}
