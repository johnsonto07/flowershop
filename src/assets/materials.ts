// Material and texture definitions. Swap colors or add texture paths (under
// public/textures/) here; components look materials up by id.
// Wrap paper and ribbon IDs are stored in saved bouquets: never rename them.

export interface MaterialDef {
  id: string;
  name: string;
  color: string;
  roughness: number;
  metalness?: number;
  /** Optional color map path, e.g. 'textures/kraft.jpg'. */
  map?: string;
  /** Optional normal map path. */
  normalMap?: string;
}

export const WRAP_PAPERS: MaterialDef[] = [
  { id: 'kraft', name: 'Kraft', color: '#c49a6c', roughness: 0.95 },
  { id: 'cream', name: 'Cream', color: '#f1e6d2', roughness: 0.9 },
  { id: 'blush', name: 'Blush Tissue', color: '#efc9c9', roughness: 0.85 },
  { id: 'sage', name: 'Sage', color: '#a9b99b', roughness: 0.9 },
  { id: 'black', name: 'Matte Black', color: '#2b2a2a', roughness: 0.8 },
  { id: 'newsprint', name: 'Newsprint', color: '#dcd6c8', roughness: 0.95 },
];

export const RIBBONS: MaterialDef[] = [
  { id: 'ivory', name: 'Ivory Silk', color: '#f4ecdc', roughness: 0.4 },
  { id: 'dusty-rose', name: 'Dusty Rose', color: '#c98f94', roughness: 0.45 },
  { id: 'sage', name: 'Sage', color: '#8da084', roughness: 0.5 },
  { id: 'rust', name: 'Rust', color: '#a5532d', roughness: 0.5 },
  { id: 'lilac', name: 'Lilac', color: '#a993c6', roughness: 0.45 },
  { id: 'burgundy', name: 'Burgundy', color: '#6e1b2b', roughness: 0.45 },
  { id: 'butter', name: 'Butter', color: '#efd98c', roughness: 0.45 },
  { id: 'plum', name: 'Plum', color: '#5b2a4c', roughness: 0.45 },
  { id: 'navy', name: 'Navy', color: '#24365a', roughness: 0.45 },
];

/** Environment surfaces, referenced by placeholder environment components. */
export const SURFACES = {
  wood: { id: 'wood', name: 'Oak', color: '#8a5a3b', roughness: 0.8 },
  darkWood: { id: 'darkWood', name: 'Walnut', color: '#5a3a26', roughness: 0.75 },
  plaster: { id: 'plaster', name: 'Plaster', color: '#efe3cf', roughness: 0.95 },
  wallpaper: { id: 'wallpaper', name: 'Sage Wallpaper', color: '#b9c4a6', roughness: 0.95 },
  floor: { id: 'floor', name: 'Tile Floor', color: '#d8cbb6', roughness: 0.7 },
  brick: { id: 'brick', name: 'Brick', color: '#8f4a3a', roughness: 0.95 },
  sidewalk: { id: 'sidewalk', name: 'Sidewalk', color: '#9a9690', roughness: 0.95 },
  asphalt: { id: 'asphalt', name: 'Asphalt', color: '#3d3c3e', roughness: 0.95 },
  storefront: { id: 'storefront', name: 'Storefront Green', color: '#2f4a3a', roughness: 0.6 },
  awning: { id: 'awning', name: 'Awning', color: '#c45a4a', roughness: 0.85 },
  glass: { id: 'glass', name: 'Glass', color: '#bcd6e0', roughness: 0.1, metalness: 0.1 },
  zinc: { id: 'zinc', name: 'Zinc Bucket', color: '#a3a8ab', roughness: 0.4, metalness: 0.7 },
  brass: { id: 'brass', name: 'Brass', color: '#b58b3a', roughness: 0.35, metalness: 0.8 },
  stem: { id: 'stem', name: 'Stem', color: '#4f7a3a', roughness: 0.7 },
  paper: { id: 'paper', name: 'Paper', color: '#fbf7ee', roughness: 0.95 },
} satisfies Record<string, MaterialDef>;

export function getPaper(id: string): MaterialDef {
  return WRAP_PAPERS.find((p) => p.id === id) ?? WRAP_PAPERS[0];
}

export function getRibbon(id: string): MaterialDef {
  return RIBBONS.find((r) => r.id === id) ?? RIBBONS[0];
}
