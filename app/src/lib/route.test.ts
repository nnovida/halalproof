import { describe, expect, it } from 'vitest';
import { parseRoute, sectionHash, verifyHash } from './route';

const ID = '70726f647563742d30' + '00'.repeat(23);
const CONTRACT = 'c0ffee'.repeat(11).slice(0, 64);

describe('route', () => {
  it('sends anything but a verify link to the console, on its overview unless a section is named', () => {
    expect(parseRoute('')).toEqual({ kind: 'console', section: 'overview' });
    expect(parseRoute('#/')).toEqual({ kind: 'console', section: 'overview' });
    expect(parseRoute('#product')).toEqual({ kind: 'console', section: 'overview' });
    expect(parseRoute('#/products')).toEqual({ kind: 'console', section: 'products' });
    expect(parseRoute('#/checks')).toEqual({ kind: 'console', section: 'checks' });
    expect(parseRoute('#/activity')).toEqual({ kind: 'console', section: 'activity' });
    expect(parseRoute('#/nowhere')).toEqual({ kind: 'console', section: 'overview' });
  });

  it('round-trips the console sections', () => {
    for (const section of ['overview', 'products', 'checks', 'activity'] as const) {
      expect(parseRoute(sectionHash(section))).toEqual({ kind: 'console', section });
    }
  });

  it('reads the product and, when present, a well-formed contract address', () => {
    const r = parseRoute(`#/verify/${ID}?contract=${CONTRACT}`);
    expect(r.kind).toBe('verify');
    if (r.kind !== 'verify') return;
    expect(r.productId?.length).toBe(32);
    expect(r.contract).toBe(CONTRACT);

    const sim = parseRoute(`#/verify/${ID}`);
    expect(sim.kind === 'verify' && sim.contract).toBeNull();
  });

  it('treats a malformed product id or contract as a broken link, never as the simulator', () => {
    const broken = { kind: 'verify', productId: null, contract: null, label: null };
    expect(parseRoute('#/verify/not-a-product')).toEqual(broken);
    expect(parseRoute('#/verify')).toEqual(broken);
    // A valid product with a damaged contract address must not read the in-tab simulator.
    expect(parseRoute(`#/verify/${ID}?contract=<script>`)).toEqual(broken);
    expect(parseRoute(`#/verify/${ID}?contract=${CONTRACT.slice(1)}`)).toEqual(broken);
    expect(parseRoute(`#/verify/${ID}?contract=`)).toEqual(broken);
  });

  it('round-trips through verifyHash', () => {
    const r = parseRoute(`#/verify/${ID}?contract=${CONTRACT}`);
    if (r.kind !== 'verify' || !r.productId) throw new Error('expected a verify route');
    expect(verifyHash(r.productId, r.contract)).toBe(`#/verify/${ID}?contract=${CONTRACT}`);
    expect(verifyHash(r.productId, null)).toBe(`#/verify/${ID}`);
  });

  it('carries the name and maker a label prints, encoded, and drops a partial or oversized one', () => {
    const id = new Uint8Array(32).fill(1);
    const hash = verifyHash(id, CONTRACT, { name: 'Rendang & Co “Pedas”', maker: 'Dapur Ibu' });
    const r = parseRoute(hash);
    expect(r.kind === 'verify' && r.label).toEqual({ name: 'Rendang & Co “Pedas”', maker: 'Dapur Ibu' });
    expect(r.kind === 'verify' && r.contract).toBe(CONTRACT);

    const partial = parseRoute(`#/verify/${ID}?contract=${CONTRACT}&n=Only%20a%20name`);
    expect(partial.kind === 'verify' && partial.label).toBeNull();
    const long = parseRoute(`#/verify/${ID}?n=${'x'.repeat(121)}&m=y`);
    expect(long.kind === 'verify' && long.label).toBeNull();
  });
});
