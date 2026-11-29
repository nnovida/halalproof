// Formatting and small status helpers shared by every screen.
import { AttestationStatus } from '@contract/simulator';
import { hex } from '@contract/witnesses';

export type Tone = 'ok' | 'warn' | 'bad' | 'neutral';

export const DAY_SECONDS = 86_400;
/** How long an attestation made from this app stays valid. */
export const VALIDITY_DAYS = 90;

const STATUS: Record<number, { readonly label: string; readonly tone: Tone }> = {
  [AttestationStatus.NONE]: { label: 'Not certified', tone: 'warn' },
  [AttestationStatus.CERTIFIED]: { label: 'Certified', tone: 'ok' },
  [AttestationStatus.REVOKED]: { label: 'Revoked', tone: 'bad' },
};

/** Label and tone of a ledger status; an unregistered product reads as not certified. */
export function statusOf(status: number | undefined): { readonly label: string; readonly tone: Tone } {
  return STATUS[status ?? AttestationStatus.NONE] ?? STATUS[AttestationStatus.NONE];
}

export function nowSeconds(): number {
  return Math.floor(Date.now() / 1000);
}

/** Whole days left until `expiresAt` (Unix seconds), never negative. */
export function daysLeft(expiresAt: bigint, now = nowSeconds()): number {
  return Math.max(0, Math.ceil((Number(expiresAt) - now) / DAY_SECONDS));
}

/** "27 Feb 2027", in UTC; `fallback` for a zero timestamp. */
export function fmtDate(seconds: bigint | number, fallback = 'not attested'): string {
  const n = Number(seconds);
  if (!n) return fallback;
  return new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(
    new Date(n * 1000),
  );
}

/** "14:03:27", the UTC wall clock for log lines. */
export function clock(date = new Date()): string {
  return new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
    timeZone: 'UTC',
  }).format(date);
}

/** "ca865a5921…d5c2a1b0": enough of a hash to recognise it. */
export function shortHex(bytes: Uint8Array, head = 8, tail = 6): string {
  return middle(hex(bytes), head, tail);
}

export function middle(text: string, head: number, tail: number): string {
  return text.length > head + tail + 1 ? `${text.slice(0, head)}…${text.slice(-tail)}` : text;
}

export function shortAddress(address: string): string {
  const clean = address.replace(/^mn_contract_/, '');
  return `mn_…${clean.slice(-10)}`;
}

export function shortTx(tx: string): string {
  return middle(tx, 8, 6);
}

// The contract's refusals come back as "failed assert: <message>" plus a stack.
const REFUSAL = /^(?:Error:\s*)?(?:failed assert:\s*)?/i;

/** The first line of an error, without runtime prefixes, capped for display. */
export function errorText(e: unknown, max = 240): string {
  const raw = e instanceof Error ? e.message : String(e);
  const first = raw.split('\n')[0].replace(REFUSAL, '').trim();
  const text = first || 'Something went wrong.';
  return text.length > max ? `${text.slice(0, max)}…` : text;
}

export function bytesFromHex(value: string): Uint8Array | null {
  const clean = value.trim().toLowerCase();
  if (!/^[0-9a-f]{64}$/.test(clean)) return null;
  const out = new Uint8Array(32);
  for (let i = 0; i < 32; i++) out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  return out;
}
