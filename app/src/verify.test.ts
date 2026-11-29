// The public page's reading, against the real contract in the simulator.
import { describe, expect, it } from 'vitest';
import { AttestationStatus } from '@contract/simulator';
import { catalogEntry, createDemo } from './demo';
import { certificationFrom } from './verify';
import { qrModules } from './components/QrCode';
import { verifyHash } from './lib/route';
import { issuerStanding, parseIssuers } from './lib/issuers';

describe('public verification', () => {
  it('reads certified, never attested, revoked and unknown products', async () => {
    const d = await createDemo();
    const [certified, pending, revoked] = d.products;

    const ok = await certificationFrom(d.registry, certified.id);
    expect(ok).toMatchObject({ registered: true, valid: true, status: AttestationStatus.CERTIFIED });
    expect(ok.expiresAt > 0n).toBe(true);

    expect(await certificationFrom(d.registry, pending.id)).toMatchObject({
      registered: true,
      valid: false,
      status: AttestationStatus.NONE,
      expiresAt: 0n,
    });
    expect(await certificationFrom(d.registry, revoked.id)).toMatchObject({
      registered: true,
      valid: false,
      status: AttestationStatus.REVOKED,
    });
    expect(await certificationFrom(d.registry, new Uint8Array(32).fill(0xab))).toMatchObject({
      registered: false,
      valid: false,
      status: AttestationStatus.NONE,
      expiresAt: 0n,
    });
  });

  it('reports a lapsed certificate as expired, with its expiry date', async () => {
    const d = await createDemo();
    const p = d.products[0];
    const expiry = (await certificationFrom(d.registry, p.id)).expiresAt;
    d.sim.setTime(Number(expiry) + 1);
    expect(await certificationFrom(d.registry, p.id)).toMatchObject({
      registered: true,
      valid: false,
      status: AttestationStatus.CERTIFIED,
      expiresAt: expiry,
    });
  });

  it('names the registry authority that issued the reading', async () => {
    const d = await createDemo();
    const reading = await certificationFrom(d.registry, d.products[0].id);
    expect(reading.issuer).toEqual(d.sim.ledger().authority);
  });

  it('recognises only the issuers a build pins', () => {
    const key = 'ab'.repeat(32);
    const list = parseIssuers(` ${key.toUpperCase()}=LPPOM = Halal ; nonsense=Nope; ${'cd'.repeat(31)}=Short `);
    expect([...list]).toEqual([[key, 'LPPOM = Halal']]);
    expect(issuerStanding(new Uint8Array(32).fill(0xab), list)).toEqual({ kind: 'trusted', name: 'LPPOM = Halal' });
    expect(issuerStanding(new Uint8Array(32).fill(0x01), list)).toEqual({ kind: 'unrecognised' });
    expect(issuerStanding(new Uint8Array(32).fill(0x01), new Map())).toEqual({ kind: 'unpinned' });
  });

  it('names the sample products, and nothing else', async () => {
    const d = await createDemo();
    expect(catalogEntry(d.products[0].id)?.name).toBe(d.products[0].name);
    expect(catalogEntry(new Uint8Array(32))).toBeNull();
  });

  it('fits a Preview verification link in a QR code a phone can read', () => {
    const contract = 'ab'.repeat(34);
    const link = `https://halalproof.example${verifyHash(new Uint8Array(32).fill(1), contract)}`;
    const grid = qrModules(link);
    // Version 10 (57 modules) is the largest that still prints legibly at 2 cm.
    expect(grid.length).toBeLessThanOrEqual(57);
    expect(grid.every((row) => row.length === grid.length)).toBe(true);
  });
});
