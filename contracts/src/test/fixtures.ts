// Shared setup for the contract tests: three roles with fixed secrets, one
// product whose manifest holds two suppliers (one approved, one rejected) and
// three opaque recipe lines.
import { HalalProofSimulator } from './halalproof-simulator.js';
import { buildManifest, bytes32, pathFor, type ManifestTree } from '../manifest.js';
import { hex } from '../witnesses.js';

export const SECRETS = {
  authority: new Uint8Array(32).fill(1),
  auditor: new Uint8Array(32).fill(2),
  factory: new Uint8Array(32).fill(3),
};
export const MANIFEST_SALT = new Uint8Array(32).fill(7);
export const PRODUCT = bytes32('bakso-premium-01');
export const NOW = Math.floor(Date.now() / 1000);
export const EXPIRY = BigInt(NOW) + 86_400n;

export { hex };

export async function setup() {
  const probe = await HalalProofSimulator.deploy(SECRETS, new Uint8Array(32));
  const pure = probe.pure();
  const nodeHash = (l: Uint8Array, r: Uint8Array) => pure.nodeHash(l, r);
  const authorityKey = pure.deriveKey(SECRETS.authority);
  const auditorKey = pure.deriveKey(SECRETS.auditor);
  const manufacturerKey = pure.deriveKey(SECRETS.factory);
  const sim = await HalalProofSimulator.deploy(SECRETS, authorityKey);

  const supplierA = bytes32('supplier-2');
  const supplierB = bytes32('supplier-5');
  const leaves = [
    pure.supplierLeaf(supplierA, true),
    pure.supplierLeaf(supplierB, false),
    bytes32('spice-line'),
    bytes32('milk-line'),
    bytes32('emulsifier-line'),
  ];
  const tree = buildManifest(leaves, nodeHash);
  const digest = bytes32('manifest-digest');
  const commitment = pure.manifestCommitment(digest, MANIFEST_SALT);

  return {
    sim,
    pure,
    tree,
    nodeHash,
    leaves,
    authorityKey,
    auditorKey,
    manufacturerKey,
    supplierA,
    supplierB,
    digest,
    commitment,
  };
}

export type Fixture = Awaited<ReturnType<typeof setup>>;

export async function registered(): Promise<Fixture> {
  const f = await setup();
  await f.sim.registerProduct(PRODUCT, f.tree.root, f.commitment, f.auditorKey, f.manufacturerKey);
  // The auditor reviewed the manifest document and was handed its digest and salt.
  f.sim.patchPrivateState('auditor', { manifestSalt: MANIFEST_SALT, manifestDigest: f.digest });
  return f;
}

/** Registered, both suppliers committed by the manufacturer, attested until EXPIRY. */
export async function certified(): Promise<Fixture> {
  const f = await registered();
  await f.sim.commitSupplier('factory', PRODUCT, f.supplierA, true);
  await f.sim.commitSupplier('factory', PRODUCT, f.supplierB, false);
  await f.sim.attest('auditor', PRODUCT, EXPIRY);
  return f;
}

/** Points the manufacturer's device at one supplier leaf of `tree`. */
export function prepareAnswer(
  f: Fixture,
  supplier: Uint8Array,
  claimed: boolean,
  leafIndex: number,
  tree: ManifestTree = f.tree,
): void {
  const path = pathFor(tree, leafIndex);
  f.sim.patchPrivateState('factory', {
    manifest: { entries: [supplier], suppliers: new Map([[hex(supplier), claimed]]) },
    querySupplier: supplier,
    supplierPath: path.siblings,
    supplierIndex: path.index,
  });
}
