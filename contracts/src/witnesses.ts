// HalalProof private state and witnesses.
// Everything in here runs on the holder's device; none of it is sent to the
// network. The witness functions return [privateState, valueForTheCircuit].
import type { Witnesses } from './managed/halalproof/contract/index.js';

export const HalalProofPrivateStateId = 'halalProofPrivateState' as const;

export type Manifest = {
  // Opaque line items: ingredient + supplier + quantity band, hashed by the
  // caller. The contract never sees them in clear.
  readonly entries: Uint8Array[];
  // Supplier id (hex) -> approved flag.
  readonly suppliers: Map<string, boolean>;
};

export type HalalProofPrivateState = {
  /** The role's secret; the ledger only ever sees deriveKey(secretKey). */
  readonly secretKey: Uint8Array;
  readonly manifest: Manifest;
  /** Opens the manifest commitment together with `manifestDigest`. */
  readonly manifestSalt: Uint8Array;
  /** Digest of the manifest document the auditor reviewed. */
  readonly manifestDigest: Uint8Array;
  /** The supplier the current challenge is about. */
  readonly querySupplier: Uint8Array | null;
  /** Merkle path of the queried supplier inside the manifest tree. */
  readonly supplierPath: Uint8Array[];
  readonly supplierIndex: number;
};

const ZERO32 = new Uint8Array(32);

export function randomBytes32(): Uint8Array {
  return globalThis.crypto.getRandomValues(new Uint8Array(32));
}

/**
 * A fresh private state for one role. The manifest salt is drawn at random
 * unless the caller passes it: a salt anyone else knows would let them test
 * guesses against the commitment it protects. (The supplier salt is not here:
 * the contract derives it from the secret key, see `supplierSaltOf`.)
 */
export function createInitialPrivateState(
  secretKey: Uint8Array,
  salts: { readonly manifestSalt?: Uint8Array } = {},
): HalalProofPrivateState {
  return {
    secretKey,
    manifest: { entries: [], suppliers: new Map() },
    manifestSalt: salts.manifestSalt ?? randomBytes32(),
    manifestDigest: ZERO32,
    querySupplier: null,
    supplierPath: [],
    supplierIndex: 0,
  };
}

export const witnesses: Witnesses<HalalProofPrivateState> = {
  localSecretKey: ({ privateState }) => [privateState, privateState.secretKey],

  manifestDigest: ({ privateState }) => [privateState, privateState.manifestDigest],

  manifestSalt: ({ privateState }) => [privateState, privateState.manifestSalt],

  manifestSiblings: ({ privateState }) => {
    const siblings = Array.from({ length: 8 }, () => new Uint8Array(32));
    privateState.supplierPath.forEach((s, i) => {
      if (i < 8) siblings[i] = new Uint8Array(s);
    });
    return [privateState, siblings];
  },

  manifestBits: ({ privateState }) => {
    const bits = Array.from({ length: 8 }, (_, i) => ((privateState.supplierIndex >> i) & 1) === 1);
    return [privateState, bits];
  },

  supplierApproved: ({ privateState }) => {
    const supplier = privateState.querySupplier;
    const approved = supplier ? (privateState.manifest.suppliers.get(hex(supplier)) ?? false) : false;
    return [privateState, approved];
  },
};

export function hex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}
