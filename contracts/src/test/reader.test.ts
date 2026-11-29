// The reader runs the read-only circuits against a ledger snapshot that
// arrived as bytes, the way a deployed contract's state comes back from the
// indexer. Its answers must match the simulator that produced the snapshot.
import { describe, expect, it } from 'vitest';
import { HalalProofSimulator } from './halalproof-simulator.js';
import { HalalProofReader } from '../reader.js';
import { buildManifest, bytes32, pathFor } from '../manifest.js';
import { hex } from '../witnesses.js';
import { MANIFEST_SALT as SALT, SECRETS } from './fixtures.js';
const CERTIFIED = bytes32('reader-certified');
const PENDING = bytes32('reader-pending');

async function snapshotWithOneCertified() {
  const probe = await HalalProofSimulator.deploy(SECRETS, new Uint8Array(32));
  const pure = probe.pure();
  const auditorKey = pure.deriveKey(SECRETS.auditor);
  const manufacturerKey = pure.deriveKey(SECRETS.factory);
  const sim = await HalalProofSimulator.deploy(SECRETS, pure.deriveKey(SECRETS.authority));

  const supplier = bytes32('reader-supplier');
  const tree = buildManifest([pure.supplierLeaf(supplier, true), bytes32('line')], (l, r) => pure.nodeHash(l, r));
  const digest = bytes32('reader-digest');
  const commitment = pure.manifestCommitment(digest, SALT);

  await sim.registerProduct(CERTIFIED, tree.root, commitment, auditorKey, manufacturerKey);
  await sim.registerProduct(PENDING, tree.root, commitment, auditorKey, manufacturerKey);
  await sim.commitSupplier('factory', CERTIFIED, supplier, true);

  const expiry = BigInt(Math.floor(Date.now() / 1000)) + 86400n;
  sim.patchPrivateState('auditor', { manifestSalt: SALT, manifestDigest: digest });
  await sim.attest('auditor', CERTIFIED, expiry);

  const path = pathFor(tree, 0);
  sim.patchPrivateState('factory', {
    manifest: { entries: [supplier], suppliers: new Map([[hex(supplier), true]]) },
    querySupplier: supplier,
    supplierPath: path.siblings,
    supplierIndex: path.index,
  });
  const nonce = new Uint8Array(32).fill(4);
  await sim.answerSupplierQuery(CERTIFIED, nonce, supplier);

  return { sim, supplier, nonce, expiry };
}

describe('HalalProofReader', () => {
  it('reads the ledger and certification out of serialized state bytes', async () => {
    const { sim, expiry } = await snapshotWithOneCertified();
    const reader = HalalProofReader.fromBytes(sim.contractAddress, sim.serializedState());

    expect(reader.ledger().registeredProducts).toBe(2n);
    expect(reader.ledger().attestations).toBe(1n);
    expect(await reader.checkCertification(CERTIFIED)).toEqual([true, expiry]);
    expect(await reader.checkCertification(PENDING)).toEqual([false, 0n]);
    expect(await reader.checkCertification(CERTIFIED)).toEqual(await sim.checkCertification(CERTIFIED));
  });

  it('reads back a published supplier answer and refuses an unknown challenge', async () => {
    const { sim, supplier, nonce } = await snapshotWithOneCertified();
    const reader = HalalProofReader.fromBytes(sim.contractAddress, sim.serializedState());

    expect(await reader.verifyAnswer(CERTIFIED, nonce, supplier)).toBe(true);
    await expect(reader.verifyAnswer(CERTIFIED, new Uint8Array(32).fill(8), supplier)).rejects.toThrow(
      /No published answer/,
    );
  });

  it('reads an id the registry does not know as not certified', async () => {
    const { sim } = await snapshotWithOneCertified();
    const reader = HalalProofReader.fromBytes(sim.contractAddress, sim.serializedState());
    expect(await reader.checkCertification(bytes32('counterfeit'))).toEqual([false, 0n]);
  });

  it('treats a certificate whose expiry has passed as not valid', async () => {
    const { sim, expiry } = await snapshotWithOneCertified();
    const reader = HalalProofReader.fromBytes(sim.contractAddress, sim.serializedState());
    const later = Number(expiry) + 60;
    expect(await reader.checkCertification(CERTIFIED, later)).toEqual([false, expiry]);
  });
});
