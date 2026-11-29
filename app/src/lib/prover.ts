// Where the app's proofs are made.
//
// A proof's witnesses include the role secret keys, the manifest salt and the
// supplier flags, so whoever proves sees them. By default 1AM proves on its
// own server. That server also caps the decompressed payload, which carries
// the circuit's proving key: on 29 Nov 2026 it refused answerSupplierQuery
// (172 MB key) with "Decompressed payload exceeds size limit", while
// commitSupplier (43 MB) and the 11 MB circuits went through. A proof server
// the user runs has no such cap
// and keeps the witnesses on their machine; 1AM then only balances, signs and
// submits, and its own fee proof carries none of this app's witnesses.
const KEY = 'halalproof:prover';

/** The image that matches ledger v9 and compactc 0.36.1. */
export const PROOF_SERVER_IMAGE = 'midnightntwrk/proof-server:9.0.2';
export const DEFAULT_PROOF_SERVER = 'http://localhost:6300';

/** A proof server URL: http(s), no trailing slash. */
export function proofServerUrl(input: string): string {
  const s = input.trim().replace(/\/+$/, '');
  const url = URL.canParse(s) ? new URL(s) : null;
  if (!url || !['http:', 'https:'].includes(url.protocol) || !url.hostname) {
    throw new Error(`Enter the proof server's URL, like ${DEFAULT_PROOF_SERVER}.`);
  }
  return s;
}

/** The proof server this browser proves on, or null for 1AM's prover. */
export function savedProofServer(): string | null {
  try {
    const v = window.localStorage.getItem(KEY);
    return v ? proofServerUrl(v) : null;
  } catch {
    return null;
  }
}

export function saveProofServer(url: string | null): void {
  try {
    if (url) window.localStorage.setItem(KEY, proofServerUrl(url));
    else window.localStorage.removeItem(KEY);
  } catch {
    // Private mode: the choice lasts for this visit.
  }
}

/** Proof servers whose major version matches ledger v9, which this contract is compiled for. */
export function provesLedgerV9(version: string): boolean {
  return /^9\.\d+/.test(version.trim());
}

/** Checks the server answers, and proves for ledger v9, before any proof is sent to it. */
export async function checkProofServer(url: string): Promise<void> {
  let version: string | null = null;
  try {
    const res = await fetch(`${url}/version`, { signal: AbortSignal.timeout(5_000) });
    version = res.ok ? (await res.text()).trim() : null;
  } catch {
    version = null;
  }
  if (version === null) {
    throw new Error(
      `No proof server answers at ${url}. Start one with docker run -p 6300:6300 ${PROOF_SERVER_IMAGE}, or keep 1AM's prover.`,
    );
  }
  if (!provesLedgerV9(version)) {
    throw new Error(
      `The proof server at ${url} is version ${version.slice(0, 20)}; this contract needs 9.x (${PROOF_SERVER_IMAGE}).`,
    );
  }
}

/** 1AM's prover refused the payload as too large: the circuit's proving key is over its cap. */
export function isProverSizeLimit(e: unknown): boolean {
  const text = e instanceof Error ? `${e.message} ${String((e as { cause?: unknown }).cause ?? '')}` : String(e);
  return /exceeds size limit|payload too large|\b413\b/i.test(text);
}
