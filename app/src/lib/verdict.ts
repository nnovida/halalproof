// What a scan of a product returns, in words. The console and the public
// verification page both use these, so they always say the same thing.
import { AttestationStatus } from '@contract/simulator';
import type { ProductRecord } from '@contract/managed/halalproof/contract/index.js';
import { nowSeconds } from './format';

export type Reading = {
  readonly registered: boolean;
  readonly status: AttestationStatus;
  /** checkCertification's answer: certified and unexpired right now. */
  readonly valid: boolean;
  /** Unix seconds; 0 when never attested. */
  readonly expiresAt: bigint;
};

/** The five things a label can be, each with its own colour in the design. */
export type CertState = 'certified' | 'pending' | 'expired' | 'revoked' | 'unknown';

export const STATE_LABEL: Record<CertState, string> = {
  certified: 'Certified',
  pending: 'Awaiting attestation',
  expired: 'Expired',
  revoked: 'Revoked',
  unknown: 'Not registered',
};

export function certState(r: Reading): CertState {
  if (!r.registered) return 'unknown';
  if (r.valid) return 'certified';
  if (r.status === AttestationStatus.REVOKED) return 'revoked';
  if (r.status === AttestationStatus.CERTIFIED) return 'expired';
  return 'pending';
}

/**
 * A product's reading straight from its ledger record, for lists. The console
 * replaces `valid` with the circuit's own answer for the product on screen.
 */
export function recordReading(record: ProductRecord | null, now = nowSeconds()): Reading {
  if (!record) return { registered: false, status: AttestationStatus.NONE, valid: false, expiresAt: 0n };
  return {
    registered: true,
    status: record.status,
    valid: record.status === AttestationStatus.CERTIFIED && record.expiresAt > BigInt(now),
    expiresAt: record.expiresAt,
  };
}

export type Verdict = { readonly state: CertState; readonly title: string; readonly body: string };

export function verdictCopy(r: Reading): Verdict {
  const state = certState(r);
  switch (state) {
    case 'unknown':
      return {
        state,
        title: 'Not in the registry',
        body: 'No product with this id was ever registered. Treat the label as unverified.',
      };
    case 'certified':
      return {
        state,
        title: 'Certified halal',
        body: 'The assigned auditor attested this product and the certificate is in force. The recipe behind it was never published.',
      };
    case 'revoked':
      return {
        state,
        title: 'Certificate revoked',
        body: 'The certificate was withdrawn. Every scan has returned not valid since the moment it was revoked.',
      };
    case 'expired':
      return {
        state,
        title: 'Certificate expired',
        body: 'The attestation has passed its expiry date. Scans return not valid until the auditor attests again.',
      };
    case 'pending':
      return {
        state,
        title: 'Not certified',
        body: 'The product is registered, but no auditor has attested it yet. Scans return not valid until one does.',
      };
  }
}
