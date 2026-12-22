// The daily-bouquet vignette: a small table by a window with today's bouquet
// standing in a vase and a folded card.

import { SURFACES } from '../../assets/materials';
import { LIGHTING } from '../../assets/lighting';
import { BOUQUET_ANCHORS } from '../../assets/environments';
import { CAPTURE_FRAMING } from '../../assets/cameras';
import { useAppStore, selectDaily } from '../../state/store';
import { BouquetView } from '../bouquet/BouquetView';
import { Lighting } from '../Lighting';
import { Box, Cylinder } from './Box';
import { useCaptureFraming } from '../useCaptureFraming';
import { ModelSlot } from '../ModelSlot';

export default function DailyStage() {
  const daily = useAppStore(selectDaily);
  const [ax, ay, az] = BOUQUET_ANCHORS.daily;
  useCaptureFraming(BOUQUET_ANCHORS.daily, CAPTURE_FRAMING);

  return (
    <group>
      <Lighting preset={LIGHTING.daily} />
      {/* Back wall with a window of warm light. */}
      <Box size={[6, 4, 0.1]} position={[0, 2, az - 1.6]} mat={SURFACES.wallpaper} />
      <Box size={[1.6, 1.2, 0.02]} position={[0.9, 1.9, az - 1.54]} mat={{ color: '#ffe9c8', roughness: 1 }} emissive="#ffdcae" emissiveIntensity={0.8} />
      <Box size={[6, 0.1, 4]} position={[0, -0.05, az]} mat={SURFACES.floor} />
      <ModelSlot id="dailyTable">
      {/* Round table. */}
      <Cylinder args={[0.55, 0.55, 0.04, 40]} position={[0, 0.74, az]} mat={SURFACES.wood} />
      <Cylinder args={[0.05, 0.08, 0.72, 12]} position={[0, 0.36, az]} mat={SURFACES.darkWood} />
      {/* Vase. */}
      <Cylinder args={[0.07, 0.055, 0.22, 24]} position={[ax, 0.87, az]} mat={{ color: '#dfe7e4', roughness: 0.2, metalness: 0.1 }} />
      {/* Folded card. */}
      <group position={[0.28, 0.79, az + 0.18]} rotation={[0, -0.5, 0]}>
        <Box size={[0.12, 0.002, 0.085]} position={[0, 0, 0]} mat={SURFACES.paper} />
        <Box size={[0.12, 0.085, 0.002]} position={[0, 0.04, -0.04]} rotation={[-0.25, 0, 0]} mat={SURFACES.paper} />
      </group>
      </ModelSlot>
      {daily && (
        <group position={[ax, ay, az]}>
          <BouquetView arrangement={daily.arrangement} sway />
        </group>
      )}
    </group>
  );
}
