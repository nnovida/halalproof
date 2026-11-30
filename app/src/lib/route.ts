// Hash routes, so the app works from any static host without rewrites.
//
//   #/                                   the registry console (overview)
//   #/products, #/checks, #/activity     the console's other sections
//   #/verify/<productIdHex>               public check against the in-tab simulator
//   #/verify/<productIdHex>?contract=<a>  public check against a Preview contract
//   …&n=<name>&m=<maker>                  the name on the label, for a product added after
//                                         setup; the page shows it only if it hashes to the id
import { useEffect, useState } from 'react';
import { bytesFromHex } from './format';
import { hex } from '@contract/witnesses';

/** The name and maker a label prints, as its link carries them. */
export type LabelName = { readonly name: string; readonly maker: string };

/** The console's sections, one per item in its navigation. */
export const SECTIONS = ['overview', 'products', 'checks', 'activity'] as const;
export type Section = (typeof SECTIONS)[number];

export type Route =
  | { readonly kind: 'console'; readonly section: Section }
  | {
      readonly kind: 'verify';
      readonly productId: Uint8Array | null;
      readonly contract: string | null;
      readonly label: LabelName | null;
    };

const LABEL_MAX = 120;

const CONTRACT = /^[0-9a-fA-F]{64,}$/;

export function parseRoute(hash: string): Route {
  const [path, query = ''] = hash.replace(/^#/, '').split('?');
  const parts = path.split('/').filter(Boolean);
  if (parts[0] !== 'verify') {
    const section = SECTIONS.find((s) => s === parts[0]) ?? 'overview';
    return { kind: 'console', section };
  }
  const params = new URLSearchParams(query);
  const contract = params.get('contract');
  // A damaged contract address must not quietly fall back to the in-tab
  // simulator: the page would then answer for a registry the label never named.
  if (contract !== null && !CONTRACT.test(contract)) {
    return { kind: 'verify', productId: null, contract: null, label: null };
  }
  const name = params.get('n')?.trim() ?? '';
  const maker = params.get('m')?.trim() ?? '';
  const label = name && maker && name.length <= LABEL_MAX && maker.length <= LABEL_MAX ? { name, maker } : null;
  return {
    kind: 'verify',
    productId: parts[1] ? bytesFromHex(parts[1]) : null,
    contract,
    label,
  };
}

/** The hash for a product's public verification page. */
export function verifyHash(productId: Uint8Array, contract: string | null, label: LabelName | null = null): string {
  const params = new URLSearchParams();
  if (contract) params.set('contract', contract);
  if (label) {
    params.set('n', label.name);
    params.set('m', label.maker);
  }
  const query = params.toString();
  return `#/verify/${hex(productId)}${query ? `?${query}` : ''}`;
}

/** The hash for a console section. */
export function sectionHash(section: Section): string {
  return section === 'overview' ? '#/' : `#/${section}`;
}

/** An absolute link to `hash` on this deployment, for a QR code or a share. */
export function absoluteLink(hash: string): string {
  const { origin, pathname } = window.location;
  return `${origin}${pathname}${hash}`;
}

export function useRoute(): Route {
  const [route, setRoute] = useState(() => parseRoute(window.location.hash));
  useEffect(() => {
    const onChange = () => {
      setRoute(parseRoute(window.location.hash));
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return route;
}
