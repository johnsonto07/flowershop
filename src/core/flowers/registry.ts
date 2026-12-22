import type { ColorVariant, FlowerDefinition, FlowerRole } from '../types';

/**
 * Lookup for flower definitions. The bouquet builder, generator and renderer
 * only talk to this class, so adding a flower means adding a definition,
 * nothing else.
 */
export class FlowerRegistry {
  private readonly byId = new Map<string, FlowerDefinition>();

  constructor(definitions: FlowerDefinition[] = []) {
    definitions.forEach((d) => this.register(d));
  }

  register(def: FlowerDefinition): void {
    const problems = validateFlowerDefinition(def);
    if (problems.length) throw new Error(`Invalid flower "${def.id}": ${problems.join('; ')}`);
    if (this.byId.has(def.id)) throw new Error(`Duplicate flower id "${def.id}"`);
    this.byId.set(def.id, def);
  }

  has(id: string): boolean {
    return this.byId.has(id);
  }

  get(id: string): FlowerDefinition | undefined {
    return this.byId.get(id);
  }

  require(id: string): FlowerDefinition {
    const def = this.byId.get(id);
    if (!def) throw new Error(`Unknown flower "${id}"`);
    return def;
  }

  list(): FlowerDefinition[] {
    return [...this.byId.values()];
  }

  byRole(role: FlowerRole): FlowerDefinition[] {
    return this.list().filter((d) => d.role === role);
  }

  /**
   * Color for a stored colorId. Falls back to the first variant so old
   * bouquets still render if a color is ever retired.
   */
  resolveColor(flowerId: string, colorId: string): ColorVariant | undefined {
    const def = this.byId.get(flowerId);
    if (!def) return undefined;
    return def.colors.find((c) => c.id === colorId) ?? def.colors[0];
  }

  clampStemLength(flowerId: string, length: number): number {
    const def = this.byId.get(flowerId);
    if (!def) return length;
    return Math.min(def.stem.maxLength, Math.max(def.stem.minLength, length));
  }
}

export function validateFlowerDefinition(def: FlowerDefinition): string[] {
  const problems: string[] = [];
  if (!def.id || !/^[a-z0-9-]+$/.test(def.id)) problems.push('id must be lowercase kebab-case');
  if (!def.displayName) problems.push('displayName required');
  if (!def.colors?.length) problems.push('at least one color required');
  const colorIds = new Set<string>();
  for (const c of def.colors ?? []) {
    if (colorIds.has(c.id)) problems.push(`duplicate color "${c.id}"`);
    colorIds.add(c.id);
    if (!/^#[0-9a-fA-F]{6}$/.test(c.hex)) problems.push(`color "${c.id}" hex must be #rrggbb`);
    if (!c.tags?.length) problems.push(`color "${c.id}" needs at least one tag`);
  }
  const s = def.stem;
  if (!s || !(s.minLength > 0 && s.minLength <= s.defaultLength && s.defaultLength <= s.maxLength)) {
    problems.push('stem lengths must satisfy 0 < min <= default <= max');
  }
  if (!(def.bloom?.radius > 0 && def.bloom?.height > 0)) problems.push('bloom dimensions must be positive');
  if (!(def.model?.scale > 0)) problems.push('model.scale must be positive');
  return problems;
}
