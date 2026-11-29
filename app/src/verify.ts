// Public verification on the Preview testnet, with no wallet and no secret.
//
// A buyer scans the QR code on a label and lands here. The page fetches the
// contract's public state from the Preview indexer and runs the compiled
// checkCertification circuit on it locally: no transaction, no fee, no account.
import { ContractState } from '@midnight-ntwrk/compact-runtime';
import { indexerPublicDataProvider } from '@midnight-ntwrk/midnight-js-indexer-public-data-provider';
import type { PublicDataProvider } from '@midnight-ntwrk/midnight-js-types';
import { networks } from '@midnight-ntwrk/midnight-js-utils';
import { HalalProofReader } from '@contract/reader';
import { AttestationStatus } from '@contract/simulator';

export class ContractNotFoundError extends Error {
  constructor(address: string) {
    super(`The Preview indexer does not know contract ${address}.`);
    this.name = 'ContractNotFoundError';
  }
}

let publicData: PublicDataProvider | null = null;

/** The Preview indexer client; Midnight.js ships its public address. */
export function previewIndexer(): PublicDataProvider {
  publicData ??= indexerPublicDataProvider(networks.preview().indexer);
  return publicData;
}

/** The contract's current public state, ready for the read-only circuits. */
export async function readContract(
  address: string,
  pdp: PublicDataProvider = previewIndexer(),
): Promise<HalalProofReader> {
  const read = await pdp.queryContractState(address);
  if (!read) throw new ContractNotFoundError(address);
  try {
    const reader = new HalalProofReader(address, read.contractState.deserialize({ v9: ContractState }));
    reader.ledger(); // a contract of another shape fails here
    return reader;
  } catch {
    // Some contract lives there, but not a HalalProof registry.
    throw new ContractNotFoundError(address);
  }
}

export type Certification = {
  /** The registry authority's public key: who issued this certificate. */
  readonly issuer: Uint8Array;
  /** Registered on this contract at all. */
  readonly registered: boolean;
  /** What a scan returns: certified and unexpired right now. */
  readonly valid: boolean;
  readonly status: AttestationStatus;
  /** Unix seconds; 0 when never attested. */
  readonly expiresAt: bigint;
};

/** Everything the public verification page shows, read from one ledger snapshot. */
export async function certificationFrom(
  reader: Pick<HalalProofReader, 'ledger' | 'checkCertification'>,
  productId: Uint8Array,
): Promise<Certification> {
  const ledger = reader.ledger();
  const registered = ledger.products.member(productId);
  const [valid, expiresAt] = await reader.checkCertification(productId);
  const record = registered ? ledger.products.lookup(productId) : null;
  return {
    issuer: ledger.authority,
    registered,
    valid,
    status: record?.status ?? AttestationStatus.NONE,
    // A lapsed certificate still names its expiry, so the page can say when.
    expiresAt: valid ? expiresAt : (record?.expiresAt ?? 0n),
  };
}
