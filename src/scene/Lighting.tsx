import type { LightingPreset } from '../assets/lighting';

export function Lighting({ preset }: { preset: LightingPreset }) {
  return (
    <>
      <ambientLight color={preset.ambient.color} intensity={preset.ambient.intensity} />
      {preset.hemisphere && (
        <hemisphereLight args={[preset.hemisphere.sky, preset.hemisphere.ground, preset.hemisphere.intensity]} />
      )}
      {preset.directional?.map((d, i) => (
        <directionalLight key={i} color={d.color} intensity={d.intensity} position={d.position} />
      ))}
      {preset.points?.map((p, i) => (
        <pointLight key={i} color={p.color} intensity={p.intensity} position={p.position} distance={p.distance} decay={p.decay ?? 2} />
      ))}
    </>
  );
}
