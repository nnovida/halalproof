// The certification bodies a build trusts, by registry authority key.
//
// Anyone can deploy a HalalProof contract and attest whatever ids they like,
// so a verdict is only as good as the registry that issued it. A production
// build pins the bodies it recognises:
//
//   VITE_TRUSTED_ISSUERS="<64-hex authority key>=LPPOM MUI;<key>=Another body"
//
// With the variable unset (the demo build) nothing is pinned, and the public
// page shows the issuer's key for the reader to compare.
import { hex } from '@contract/witnesses';

const KEY = /^[0-9a-f]{64}$/;

export function parseIssuers(raw: string | undefined): ReadonlyMap<string, string> {
  const out = new Map<string, string>();
  for (const part of (raw ?? '').split(';')) {
    const [key, ...name] = part.split('=');
    const k = key?.trim().toLowerCase() ?? '';
    const n = name.join('=').trim();
    if (KEY.test(k) && n) out.set(k, n);
  }
  return out;
}

export const TRUSTED_ISSUERS = parseIssuers(import.meta.env.VITE_TRUSTED_ISSUERS as string | undefined);

export type IssuerStanding =
  | { readonly kind: 'trusted'; readonly name: string }
  /** A pinned list exists and this issuer is not on it. */
  | { readonly kind: 'unrecognised' }
  /** Nothing is pinned in this build. */
  | { readonly kind: 'unpinned' };

export function issuerStanding(
  authority: Uint8Array,
  list: ReadonlyMap<string, string> = TRUSTED_ISSUERS,
): IssuerStanding {
  if (list.size === 0) return { kind: 'unpinned' };
  const name = list.get(hex(authority));
  return name ? { kind: 'trusted', name } : { kind: 'unrecognised' };
}
