// Shared data models. Pure types: no React, three.js or storage imports.

export type Vec3 = [number, number, number];

/** Calendar day in local time, formatted YYYY-MM-DD. */
export type DateKey = string;

export type Role = 'recipient' | 'sender';

// ---------------------------------------------------------------------------
// Flower registry
// ---------------------------------------------------------------------------

export interface ColorVariant {
  /** Stable ID, stored in saved bouquets. Never rename. */
  id: string;
  name: string;
  hex: string;
  /** Palette-matching tags, e.g. 'pink', 'white', 'warm', 'pastel'. */
  tags: string[];
}

/** Built-in procedural shapes used until a GLB model is supplied. */
export type PlaceholderKind =
  | 'peony'
  | 'rose'
  | 'tulip'
  | 'ranunculus'
  | 'hydrangea'
  | 'babys-breath'
  | 'generic';

/** Where a flower sits in an arrangement: focal blooms in the middle, filler at the edges. */
export type FlowerRole = 'focal' | 'secondary' | 'filler';
export type ArrangementRing = 'center' | 'middle' | 'outer';

export interface FlowerDefinition {
  /** Stable ID, stored in saved bouquets. Never rename. */
  id: string;
  displayName: string;
  species: string;
  description: string;
  role: FlowerRole;
  colors: ColorVariant[];
  model: {
    /** Optional GLB/GLTF path under public/. Placeholder is used when absent or on load failure. */
    path?: string;
    placeholder: PlaceholderKind;
    /** Uniform scale applied to the GLB so it matches bloom dimensions. */
    scale: number;
    /**
     * Name of the mesh/material in the GLB whose color is replaced by the
     * chosen color variant. When absent all non-stem materials are tinted.
     */
    tintTarget?: string;
  };
  /** Stem dimensions in meters. */
  stem: { defaultLength: number; minLength: number; maxLength: number; radius: number };
  /** Bloom dimensions in meters. */
  bloom: { radius: number; height: number };
  /** Local-space anchors: stem base at origin, bloom center at top of stem. */
  anchors: { stemBase: Vec3; bloomCenter: Vec3 };
  arrangement: { ring: ArrangementRing; weight: number };
}

// ---------------------------------------------------------------------------
// Bouquets
// ---------------------------------------------------------------------------

export interface StemPlacement {
  id: string;
  flowerId: string;
  colorId: string;
  /**
   * Bloom offset from the bouquet binding point, in meters. x/z spread
   * sideways, y raises or lowers the bloom independent of stem length.
   */
  position: Vec3;
  /** Euler rotation in radians (x/z tilt outward, y spins the bloom). */
  rotation: Vec3;
  stemLength: number;
}

export interface WrapStyle {
  paperId: string;
  ribbonId: string;
}

export const ARRANGEMENT_SCHEMA_VERSION = 1;

export interface Arrangement {
  schemaVersion: number;
  stems: StemPlacement[];
  wrap: WrapStyle;
}

export type BouquetKind = 'daily' | 'created';
export type BouquetAuthor = 'system' | 'sender' | 'recipient';

export interface BouquetRecord {
  id: string;
  kind: BouquetKind;
  dateKey: DateKey;
  author: BouquetAuthor;
  arrangement: Arrangement;
  message?: string;
  title?: string;
  favorite: boolean;
  /** Daily bouquets appear in the calendar once the recipient saves them. Created bouquets are always saved. */
  saved: boolean;
  createdAt: string;
  updatedAt: string;
  /** True when a preview image is stored under the record's id. */
  hasPreview: boolean;
  /** Palette used by the generator, for display only. */
  paletteId?: string;
}

/** A flower picked at the selection stage, before it is placed on the workbench. */
export interface SelectionItem {
  flowerId: string;
  colorId: string;
  quantity: number;
}
