/// <reference types="node" />
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// The Corner Florist ships as static files in public/shop/. Vite copies them
// unprocessed, so nothing else would catch a missing or renamed asset.
const shopDir = join(__dirname, '..', 'public', 'shop');
const read = (name: string) => readFileSync(join(shopDir, name), 'utf8');

/** Relative file references in src="…" attributes and CSS url(…). */
function localRefs(source: string): string[] {
  const refs = [
    ...[...source.matchAll(/\bsrc="([^"]+)"/g)].map((m) => m[1]),
    ...[...source.matchAll(/url\(([^)]+)\)/g)].map((m) => m[1].replace(/^['"]|['"]$/g, '')),
  ];
  return refs.filter((r) => !/^(data:|https?:|#|\/\/)/.test(r) && !r.includes('+'));
}

describe('Corner Florist static app', () => {
  it.each(['index.html', 'bench.html'])('%s only references files that exist', (page) => {
    const refs = localRefs(read(page));
    expect(refs.length).toBeGreaterThan(0);
    for (const ref of refs) expect(existsSync(join(shopDir, ref)), ref).toBe(true);
  });

  it('includes the three illustrated backgrounds', () => {
    for (const art of ['outer.png', 'inner.png', 'bins.png']) {
      expect(existsSync(join(shopDir, art)), art).toBe(true);
    }
  });

  it('loads the mesh data before the workbench script', () => {
    const bench = read('bench.html');
    expect(bench.indexOf('src="meshes.js"')).toBeGreaterThan(-1);
    expect(bench.indexOf('src="meshes.js"')).toBeLessThan(bench.indexOf('src="workbench.js"'));
  });

  it('keeps the shop-to-bench handoff wired on both sides', () => {
    const shop = read('shop.js');
    const bench = read('workbench.js');
    expect(shop).toContain("frame.src='bench.html'");
    expect(shop).toContain('receiveBunch');
    expect(bench).toContain('function receiveBunch');
    expect(bench).toContain('parent.backToBuckets');
    expect(bench).toContain('parent.savePrint');
  });
});
