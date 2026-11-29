// The 1AM wallet, reached through the Midnight DApp Connector API (v4).
//
// 1AM injects itself into window.midnight. The key it uses is its own
// business, so the app looks it up by rdns and only falls back to the
// documented fixed key '1am'. Proving, balancing and submitting all go through
// the connected API; nothing here holds a wallet key.
import type { ConnectedAPI, InitialAPI } from '@midnightntwrk/dapp-connector-api';

export const ONEAM_RDNS = 'com.midnight.1am';
export const ONEAM_KEY = '1am';
export const ONEAM_INSTALL_URL = 'https://chromewebstore.google.com/detail/1am/bphnkdkcnfhompoegfpgnkidcjfbojjp';

// The network this build deploys to. Preview has a public indexer and a
// faucet, and needs no API token.
export const NETWORK_ID = 'preview';
export const FAUCET_URL = 'https://faucet.preview.midnight.network/';

type Connectors = Record<string, InitialAPI> | undefined;

function version(v: string): [number, number, number] | null {
  const m = /^(\d+)\.(\d+)\.(\d+)/.exec(v);
  return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : null;
}

function newer(a: InitialAPI, b: InitialAPI): boolean {
  const va = version(a.apiVersion)!;
  const vb = version(b.apiVersion)!;
  for (let i = 0; i < 3; i++) if (va[i] !== vb[i]) return va[i] > vb[i];
  return false;
}

/** The 1AM connector that speaks API v4, or null. */
export function findOneAm(connectors: Connectors = globalThis.midnight): InitialAPI | null {
  if (!connectors) return null;
  let best: InitialAPI | null = null;
  for (const [key, c] of Object.entries(connectors)) {
    if (!c || typeof c.connect !== 'function') continue;
    const isOneAm = c.rdns === ONEAM_RDNS || (!c.rdns && key === ONEAM_KEY);
    if (!isOneAm || version(c.apiVersion)?.[0] !== 4) continue;
    if (!best || newer(c, best)) best = c;
  }
  return best;
}

/**
 * Extensions inject after the page starts, so look for a short while before
 * deciding the wallet is not installed.
 */
export async function waitForOneAm(timeoutMs = 2500): Promise<InitialAPI | null> {
  const started = Date.now();
  for (;;) {
    const found = findOneAm();
    if (found || Date.now() - started >= timeoutMs) return found;
    await new Promise((r) => setTimeout(r, 150));
  }
}

export type Dust = { readonly balance: bigint; readonly cap: bigint };

export type WalletSession = {
  readonly api: ConnectedAPI;
  readonly name: string;
  readonly icon: string;
  readonly networkId: string;
  readonly unshieldedAddress: string;
  readonly shieldedAddress: string;
  readonly dust: Dust | null;
};

export function isDustReady(dust: Dust | null): boolean {
  return !!dust && dust.balance > 0n;
}

async function readDust(api: ConnectedAPI): Promise<Dust | null> {
  try {
    return await api.getDustBalance();
  } catch {
    return null;
  }
}

/**
 * Finishes a connection that `wallet.connect(NETWORK_ID)` started. The connect
 * call itself has to run inside the click handler, before any await, or a
 * wallet pop-up can be blocked; that is why it is the caller's job.
 */
export async function openSession(wallet: InitialAPI, pending: Promise<ConnectedAPI>): Promise<WalletSession> {
  const api = await pending;
  const status = await api.getConnectionStatus();
  if (status.status !== 'connected') throw new Error('1AM reports the connection as closed. Connect again.');
  if (status.networkId !== NETWORK_ID) {
    throw new Error(`1AM is on the ${status.networkId} network. Switch it to ${NETWORK_ID} and connect again.`);
  }
  const [{ unshieldedAddress }, { shieldedAddress }, dust] = await Promise.all([
    api.getUnshieldedAddress(),
    api.getShieldedAddresses(),
    readDust(api),
  ]);
  return {
    api,
    name: wallet.name || '1AM',
    icon: wallet.icon,
    networkId: status.networkId,
    unshieldedAddress,
    shieldedAddress,
    dust,
  };
}

export async function refreshDust(session: WalletSession): Promise<WalletSession> {
  return { ...session, dust: await readDust(session.api) };
}

export function shortWalletAddress(address: string): string {
  const sep = address.lastIndexOf('1');
  const head = sep > 0 ? address.slice(0, sep + 1) : address.slice(0, 6);
  return `${head}${address.slice(sep + 1, sep + 5)}…${address.slice(-4)}`;
}
