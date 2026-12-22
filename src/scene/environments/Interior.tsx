// Placeholder shop interior: displays along the left wall, workbench at the
// back, register and florist by the front right, memory calendar on the
// right wall. All interactive pieces highlight on hover.

import { useMemo } from 'react';
import { SURFACES } from '../../assets/materials';
import { LIGHTING } from '../../assets/lighting';
import { BOUQUET_ANCHORS, ENVIRONMENT_MODELS } from '../../assets/environments';
import { CAPTURE_FRAMING } from '../../assets/cameras';
import { useAppStore } from '../../state/store';
import { Interactable } from '../Interactable';
import { Lighting } from '../Lighting';
import { BouquetView } from '../bouquet/BouquetView';
import { useCaptureFraming } from '../useCaptureFraming';
import { Box, Cylinder } from './Box';
import { FlowerDisplays } from './FlowerDisplays';
import { ModelSlot } from '../ModelSlot';

const W = 8;
const D = 8;
const H = 3.6;

export default function Interior() {
  const scene = useAppStore((s) => s.scene);
  const dispatch = useAppStore((s) => s.dispatch);
  const setGreeting = useAppStore((s) => s.setGreeting);
  const inShop = scene === 'interior';

  return (
    <group name="interior">
      <Lighting preset={LIGHTING.interior} />
      <ModelSlot id="interiorShell">
        <Shell />
      </ModelSlot>
      <FlowerDisplays />
      <WorkbenchArea />

      {/* Register counter and florist. */}
      <ModelSlot id="register">
      <group position={ENVIRONMENT_MODELS.register.position} rotation={ENVIRONMENT_MODELS.register.rotation}>
        <Box size={[1.8, 1.0, 0.6]} position={[0, 0.5, 0]} mat={SURFACES.darkWood} />
        <Box size={[1.9, 0.05, 0.7]} position={[0, 1.02, 0]} mat={SURFACES.wood} />
        <Box size={[0.4, 0.25, 0.3]} position={[0.5, 1.17, 0]} mat={SURFACES.brass} />
        <Box size={[0.3, 0.12, 0.02]} position={[0.5, 1.32, -0.12]} rotation={[-0.4, 0, 0]} mat={{ color: '#2a2a2a', roughness: 0.4 }} />
      </group>
      </ModelSlot>
      <Interactable
        name="florist"
        enabled={inShop}
        label="Say hello"
        labelOffset={[0, 1.95, 0]}
        position={ENVIRONMENT_MODELS.florist.position}
        onActivate={() => setGreeting('Welcome in! The buckets are fresh this morning. Pick whatever you like and bring it to the workbench.')}
      >
        <ModelSlot id="florist" local>
        <mesh position={[0, 0.95, 0]}>
          <capsuleGeometry args={[0.22, 0.8, 6, 12]} />
          <meshStandardMaterial color="#7d8f6a" roughness={0.85} />
        </mesh>
        <mesh position={[0, 1.62, 0]}>
          <sphereGeometry args={[0.16, 16, 12]} />
          <meshStandardMaterial color="#e3c0a0" roughness={0.8} />
        </mesh>
        <Box size={[0.36, 0.5, 0.05]} position={[-0.21, 1.0, 0]} rotation={[0, Math.PI / 2, 0]} mat={{ color: '#efe3cf', roughness: 0.9 }} />
        </ModelSlot>
      </Interactable>

      {/* Memory calendar on the right wall. */}
      <Interactable
        name="calendar"
        enabled={inShop}
        label="Memory calendar"
        labelOffset={[0, 0.7, 0]}
        position={ENVIRONMENT_MODELS.calendarBoard.position}
        rotation={ENVIRONMENT_MODELS.calendarBoard.rotation}
        onActivate={() => dispatch('GO_CALENDAR')}
      >
        <ModelSlot id="calendarBoard" local>
          <CalendarBoard />
        </ModelSlot>
      </Interactable>

      {/* Front door from the inside. */}
      <Interactable name="door-inside" enabled={inShop} label="Leave the shop" labelOffset={[0, 2.9, 0]} position={[0, 0, -0.06]} onActivate={() => dispatch('EXIT')}>
        <Box size={[1.2, 2.6, 0.06]} position={[0, 1.3, 0]} mat={{ color: '#3c5a46', roughness: 0.6 }} />
        <Box size={[0.85, 1.4, 0.07]} position={[0, 1.65, 0]} mat={SURFACES.glass} transparent opacity={0.5} />
      </Interactable>
    </group>
  );
}

function Shell() {
  return (
    <group name="interior-shell">
      <Box size={[W, 0.1, D]} position={[0, -0.05, -D / 2]} mat={SURFACES.floor} />
      <Box size={[W, 0.1, D]} position={[0, H + 0.05, -D / 2]} mat={SURFACES.plaster} />
      <Box size={[W, H, 0.1]} position={[0, H / 2, -D - 0.05]} mat={SURFACES.wallpaper} />
      <Box size={[0.1, H, D]} position={[-W / 2 - 0.05, H / 2, -D / 2]} mat={SURFACES.wallpaper} />
      <Box size={[0.1, H, D]} position={[W / 2 + 0.05, H / 2, -D / 2]} mat={SURFACES.wallpaper} />
      {/* Wainscoting. */}
      <Box size={[0.04, 0.9, D]} position={[-W / 2 + 0.02, 0.45, -D / 2]} mat={SURFACES.wood} />
      <Box size={[0.04, 0.9, D]} position={[W / 2 - 0.02, 0.45, -D / 2]} mat={SURFACES.wood} />
      <Box size={[W, 0.9, 0.04]} position={[0, 0.45, -D + 0.02]} mat={SURFACES.wood} />
      {/* Front wall (z = 0) with door and window openings. */}
      <Box size={[W, 0.8, 0.15]} position={[0, H - 0.4, -0.075]} mat={SURFACES.plaster} />
      <Box size={[0.4, H, 0.15]} position={[-W / 2 + 0.2, H / 2, -0.075]} mat={SURFACES.plaster} />
      <Box size={[0.4, H, 0.15]} position={[W / 2 - 0.2, H / 2, -0.075]} mat={SURFACES.plaster} />
      <Box size={[0.2, H, 0.15]} position={[-0.7, H / 2, -0.075]} mat={SURFACES.plaster} />
      <Box size={[0.2, H, 0.15]} position={[0.7, H / 2, -0.075]} mat={SURFACES.plaster} />
      <Box size={[2.9, 0.7, 0.15]} position={[-2.2, 0.35, -0.075]} mat={SURFACES.plaster} />
      <Box size={[2.9, 0.7, 0.15]} position={[2.2, 0.35, -0.075]} mat={SURFACES.plaster} />
      <Box size={[1.2, 0.2, 0.15]} position={[0, 2.7, -0.075]} mat={SURFACES.plaster} />
      {/* Pendant lamps. */}
      {[-2.5, -6].map((z) => (
        <group key={z} position={[0, H, z]}>
          <Cylinder args={[0.008, 0.008, 0.5, 4]} position={[0, -0.25, 0]} mat={{ color: '#222', roughness: 0.5 }} />
          <mesh position={[0, -0.55, 0]}>
            <coneGeometry args={[0.22, 0.18, 16, 1, true]} />
            <meshStandardMaterial color="#e9dcc4" emissive="#ffd39b" emissiveIntensity={0.6} side={2} />
          </mesh>
        </group>
      ))}
      {/* Hanging greenery along the back wall. */}
      {Array.from({ length: 7 }, (_, i) => (
        <mesh key={i} position={[-3 + i, H - 0.25 - (i % 2) * 0.12, -D + 0.25]}>
          <sphereGeometry args={[0.2, 8, 6]} />
          <meshStandardMaterial color="#6f8a57" roughness={0.9} />
        </mesh>
      ))}
    </group>
  );
}

function WorkbenchArea() {
  const scene = useAppStore((s) => s.scene);
  const dispatch = useAppStore((s) => s.dispatch);
  const workbench = useAppStore((s) => s.workbench);
  const records = useAppStore((s) => s.records);
  const viewerRecordId = useAppStore((s) => s.viewerRecordId);
  const { selectStem, updateStem, setSpin } = useAppStore.getState();
  const [ax, ay, az] = BOUQUET_ANCHORS.workbench;
  const editing = scene === 'workbench';
  const viewing = scene === 'viewer';
  useCaptureFraming(BOUQUET_ANCHORS.workbench, CAPTURE_FRAMING, editing);

  const viewed = useMemo(() => records.find((r) => r.id === viewerRecordId), [records, viewerRecordId]);
  const arrangement = viewing ? viewed?.arrangement : workbench.arrangement;

  return (
    <group name="workbench">
      <Interactable
        enabled={scene === 'interior' || scene === 'selection'}
        label="Workbench"
        labelOffset={[0, 1.3, 0]}
        position={ENVIRONMENT_MODELS.workbench.position}
        onActivate={() => dispatch('GO_WORKBENCH')}
      >
        <ModelSlot id="workbench" local>
        <Box size={[2.2, 0.06, 0.9]} position={[0, 0.9, 0]} mat={SURFACES.wood} />
        {[-1, 1].flatMap((x) =>
          [-1, 1].map((z) => <Box key={`${x}${z}`} size={[0.08, 0.9, 0.08]} position={[x * 1.0, 0.45, z * 0.38]} mat={SURFACES.darkWood} />),
        )}
        <Box size={[2.0, 0.04, 0.7]} position={[0, 0.25, 0]} mat={SURFACES.darkWood} />
        {/* Paper roll and twine. */}
        <Cylinder args={[0.06, 0.06, 0.7, 14]} position={[-0.75, 0.99, -0.2]} rotation={[0, 0, Math.PI / 2]} mat={{ color: '#c49a6c', roughness: 0.95 }} />
        <Cylinder args={[0.05, 0.05, 0.05, 14]} position={[0.75, 0.955, -0.25]} mat={{ color: '#b9a27f', roughness: 0.9 }} />
        </ModelSlot>
        {/* Bouquet holder. */}
        <Cylinder args={[0.06, 0.08, 0.1, 16]} position={[ax, 0.98, az - ENVIRONMENT_MODELS.workbench.position[2]]} mat={SURFACES.zinc} />
      </Interactable>
      {arrangement && (
        <group position={[ax, ay, az]}>
          <BouquetView
            arrangement={arrangement}
            spin={workbench.spin}
            interactive={editing || viewing}
            selectedStemId={editing ? workbench.selectedStemId : null}
            onSelectStem={editing ? selectStem : undefined}
            onMoveStem={editing ? (id, position) => updateStem(id, { position }) : undefined}
            onSpin={setSpin}
          />
        </group>
      )}
    </group>
  );
}

function CalendarBoard() {
  const records = useAppStore((s) => s.records);
  const today = useAppStore((s) => s.today);
  const monthPrefix = today.slice(0, 8);
  const marked = new Set(records.filter((r) => r.saved && r.dateKey.startsWith(monthPrefix)).map((r) => Number(r.dateKey.slice(8))));
  return (
    <group>
      <Box size={[1.3, 1.0, 0.04]} mat={SURFACES.darkWood} />
      <Box size={[1.2, 0.9, 0.02]} position={[0, 0, 0.025]} mat={SURFACES.paper} />
      <Box size={[1.2, 0.14, 0.022]} position={[0, 0.38, 0.03]} mat={{ color: '#c45a4a', roughness: 0.8 }} />
      {Array.from({ length: 35 }, (_, i) => {
        const day = i + 1;
        const x = -0.5 + (i % 7) * (1 / 6);
        const y = 0.22 - Math.floor(i / 7) * 0.14;
        return (
          <Box
            key={i}
            size={[0.13, 0.1, 0.01]}
            position={[x, y, 0.04]}
            mat={{ color: marked.has(day) ? '#e8a0b0' : '#efe7d8', roughness: 0.9 }}
          />
        );
      })}
    </group>
  );
}
