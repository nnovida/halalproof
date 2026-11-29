// Drives the demo the way the screens do, against the real contract.
import { describe, expect, it } from 'vitest';
import { buildCatalog, createDemo, randomNonce, supplierCommitted } from './demo';
import { createSpec } from './lib/product';
import { pureCircuits } from '@contract/managed/halalproof/contract/index.js';
import { pathFor } from '@contract/manifest';
import { hex } from '@contract/witnesses';

describe('demo', () => {
  it('starts from a ledger with three products, one certified and one revoked', async () => {
    const d = await createDemo();
    const l = d.sim.ledger();
    expect(l.registeredProducts).toBe(3n);
    expect(l.attestations).toBe(1n);
    expect(l.revocations).toBe(1n);
    expect((await d.sim.checkCertification(d.products[0].id))[0]).toBe(true);
    expect((await d.sim.checkCertification(d.products[1].id))[0]).toBe(false);
    expect((await d.sim.checkCertification(d.products[2].id))[0]).toBe(false);
  });

  it('answers a supplier challenge for the certified product and refuses it for the revoked one', async () => {
    const d = await createDemo();
    const p = d.products[0];
    const s = p.suppliers[0];
    const path = pathFor(p.tree, s.leafIndex);
    d.sim.patchPrivateState('factory', {
      manifest: { entries: [s.id], suppliers: new Map([[hex(s.id), s.approved]]) },
      querySupplier: s.id,
      supplierPath: path.siblings,
      supplierIndex: path.index,
    });
    const nonce = new Uint8Array(32).fill(5);
    await d.sim.answerSupplierQuery(p.id, nonce, s.id);
    expect(await d.sim.verifyAnswer(p.id, nonce, s.id)).toBe(s.approved);

    const revoked = d.products[2];
    await expect(d.sim.answerSupplierQuery(revoked.id, nonce, revoked.suppliers[0].id)).rejects.toThrow(
      /not certified/,
    );
  });

  it('runs the screens through the registry: attest, commit, check, revoke', async () => {
    const d = await createDemo();
    const r = d.registry;
    const p = d.products[1];
    expect((await r.checkCertification(p.id))[0]).toBe(false);

    const expiry = BigInt(Math.floor(Date.now() / 1000)) + 86400n;
    expect(await r.attest(p, expiry)).toBeNull();
    expect(await r.checkCertification(p.id)).toEqual([true, expiry]);

    for (const s of p.suppliers) {
      const { approved, tx } = await r.checkSupplier(p, s, new Uint8Array(32).fill(6));
      expect(approved).toBe(s.approved);
      expect(tx).toBeNull();
    }

    await r.revoke(p.id);
    expect((await r.checkCertification(p.id))[0]).toBe(false);
    expect((await r.refresh()).revocations).toBe(2n);
  });

  it('builds the same catalogue roots whatever the salt; only the commitments move', () => {
    const a = buildCatalog(pureCircuits, new Uint8Array(32).fill(1));
    const b = buildCatalog(pureCircuits, new Uint8Array(32).fill(2));
    expect(a.map((p) => hex(p.tree.root))).toEqual(b.map((p) => hex(p.tree.root)));
    expect(hex(a[0].commitment)).not.toBe(hex(b[0].commitment));
  });

  it('sees its own supplier slots, which a device without the salt cannot find', async () => {
    const d = await createDemo();
    const p = d.products[0];
    const l = d.sim.ledger();
    for (const s of p.suppliers) {
      expect(d.registry.isSupplierCommitted(p, s)).toBe(true);
      expect(supplierCommitted(l, pureCircuits, p, s, new Uint8Array(32))).toBe(false);
    }
  });

  it('keeps the manifest off the ledger', async () => {
    const d = await createDemo();
    const l = d.sim.ledger();
    const record = l.products.lookup(d.products[0].id);
    // The public record holds a root and a commitment, never a supplier id.
    const published = hex(record.manifestRoot) + hex(record.manifestCommitment);
    for (const s of d.products[0].suppliers) {
      expect(published).not.toContain(hex(s.id).slice(0, 8));
    }
  });

  it('registers a product added from the console and runs it through the whole contract', async () => {
    const d = await createDemo();
    const spec = await createSpec({
      name: 'Rendang Daging',
      maker: 'Dapur Ibu',
      suppliers: [
        { label: 'Pasar Sapi Sejahtera', approved: true },
        { label: 'Santan Murni', approved: false },
      ],
      recipe: ['Beef 60%', 'Coconut milk'],
    });
    const { product, tx } = await d.registry.addProduct(spec);
    expect(tx).toBeNull();
    expect(d.sim.ledger().registeredProducts).toBe(4n);
    expect((await d.registry.addedProducts()).map((p) => hex(p.id))).toEqual([spec.id]);

    for (const s of product.suppliers) await d.registry.commitSupplier(product, s);
    expect(product.suppliers.every((s) => d.registry.isSupplierCommitted(product, s))).toBe(true);
    await d.registry.attest(product, BigInt(Math.floor(Date.now() / 1000)) + 86_400n);
    expect((await d.registry.checkCertification(product.id))[0]).toBe(true);
    for (const s of product.suppliers) {
      expect((await d.registry.checkSupplier(product, s, randomNonce())).approved).toBe(s.approved);
    }

    // The same name and maker cannot be registered twice.
    await expect(d.registry.addProduct(spec)).rejects.toThrow(/already registered/);
  });
});
