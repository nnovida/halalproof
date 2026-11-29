import { describe, expect, it } from 'vitest';
import { pureCircuits } from '@contract/managed/halalproof/contract/index.js';
import { pathFor, rootFromPath } from '@contract/manifest';
import { hex } from '@contract/witnesses';
import {
  type ProductDraft,
  createSpec,
  draftProblem,
  labelMatches,
  normalizeLabel,
  parseSpecs,
  productFromSpec,
  productIdFor,
  supplierIdFor,
} from './product';

const DRAFT: ProductDraft = {
  name: '  Rendang   Daging ',
  maker: 'Dapur Ibu',
  suppliers: [
    { label: 'Pasar Sapi Sejahtera', approved: true },
    { label: 'Santan Murni', approved: false },
  ],
  recipe: ['Beef 60%', '', 'Coconut milk', '  '],
};
const fixed = (n: number) => new Uint8Array(n).fill(9);
const SALT = new Uint8Array(32).fill(4);

describe('added products', () => {
  it('names a product by its name and maker, ignoring case and spacing', async () => {
    expect(normalizeLabel('  Kopi \n Susu ')).toBe('Kopi Susu');
    const a = await productIdFor('Rendang Daging', 'Dapur Ibu');
    expect(hex(await productIdFor('  rendang   DAGING', 'dapur ibu '))).toBe(hex(a));
    expect(hex(await productIdFor('Rendang Daging', 'Dapur Ayah'))).not.toBe(hex(a));
    expect(hex(await supplierIdFor('Santan Murni'))).toBe(hex(await supplierIdFor('santan  murni')));
  });

  it('accepts a label only for the id it was derived from', async () => {
    const id = await productIdFor('Rendang Daging', 'Dapur Ibu');
    expect(await labelMatches(id, 'RENDANG DAGING', 'Dapur Ibu')).toBe(true);
    expect(await labelMatches(id, 'Rendang Ayam', 'Dapur Ibu')).toBe(false);
  });

  it('explains the first problem with a draft', () => {
    expect(draftProblem(DRAFT)).toBeNull();
    expect(draftProblem({ ...DRAFT, name: ' ' })).toMatch(/product name/);
    expect(draftProblem({ ...DRAFT, maker: '' })).toMatch(/maker/);
    expect(draftProblem({ ...DRAFT, suppliers: [] })).toMatch(/at least one supplier/);
    expect(draftProblem({ ...DRAFT, suppliers: [{ label: '', approved: true }] })).toMatch(/Name supplier 1/);
    expect(
      draftProblem({
        ...DRAFT,
        suppliers: [
          { label: 'Santan Murni', approved: true },
          { label: 'santan murni', approved: false },
        ],
      }),
    ).toMatch(/listed twice/);
    expect(draftProblem({ ...DRAFT, recipe: ['x'.repeat(201)] })).toMatch(/recipe line/);
  });

  it('builds a manifest whose supplier paths open to the root, with blinded recipe entries', async () => {
    const spec = await createSpec(DRAFT, fixed);
    expect(spec.name).toBe('Rendang Daging');
    expect(spec.recipe).toEqual(['Beef 60%', 'Coconut milk']);
    expect(spec.recipeEntries).toHaveLength(2);
    expect(spec.blinding).toBe('09'.repeat(32));

    const p = productFromSpec(spec, pureCircuits, SALT);
    expect(hex(p.id)).toBe(spec.id);
    expect(p.added).toBe(true);
    expect(p.entryCount).toBe(4);
    for (const s of p.suppliers) {
      const path = pathFor(p.tree, s.leafIndex);
      const leaf = pureCircuits.supplierLeaf(s.id, s.approved);
      expect(hex(rootFromPath(leaf, path.siblings, path.index, (l, r) => pureCircuits.nodeHash(l, r)))).toBe(
        hex(p.tree.root),
      );
    }
    // The same spec rebuilds the same product: the device can reopen it later.
    expect(hex(productFromSpec(spec, pureCircuits, SALT).tree.root)).toBe(hex(p.tree.root));
  });

  it('gives the same draft a different root under a different blinding value', async () => {
    const a = productFromSpec(await createSpec(DRAFT, fixed), pureCircuits, SALT);
    const b = productFromSpec(await createSpec(DRAFT), pureCircuits, SALT);
    expect(hex(a.id)).toBe(hex(b.id));
    expect(hex(a.tree.root)).not.toBe(hex(b.tree.root));
    expect(hex(a.digest)).not.toBe(hex(b.digest));
  });

  it('drops malformed stored manifests', async () => {
    const good = await createSpec(DRAFT, fixed);
    expect(parseSpecs([good, { ...good, id: 'nope' }, null, 'x', { ...good, v: 2 }])).toEqual([good]);
    expect(parseSpecs(undefined)).toEqual([]);
  });
});
