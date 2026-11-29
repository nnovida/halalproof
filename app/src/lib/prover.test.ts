import { describe, expect, it } from 'vitest';
import { isProverSizeLimit, proofServerUrl, provesLedgerV9 } from './prover';

describe('prover', () => {
  it('accepts http(s) URLs and trims the trailing slash', () => {
    expect(proofServerUrl(' http://localhost:6300/ ')).toBe('http://localhost:6300');
    expect(proofServerUrl('https://prover.example')).toBe('https://prover.example');
  });

  it('refuses anything else', () => {
    for (const bad of ['', 'localhost:6300', 'ftp://x', 'javascript:alert(1)']) {
      expect(() => proofServerUrl(bad)).toThrow(/proof server's URL/);
    }
  });

  it('only takes a proof server built for ledger v9', () => {
    expect(provesLedgerV9('9.0.2')).toBe(true);
    expect(provesLedgerV9('9.1.0\n')).toBe(true);
    expect(provesLedgerV9('8.1.3')).toBe(false);
    expect(provesLedgerV9('<html>')).toBe(false);
  });

  it('recognises 1AM refusing a proving key that is too large', () => {
    expect(isProverSizeLimit(new Error('Proving failed: Decompressed payload exceeds size limit'))).toBe(true);
    expect(isProverSizeLimit(new Error('wrapped', { cause: 'Decompressed payload exceeds size limit' }))).toBe(true);
    expect(isProverSizeLimit(new Error('User rejected the transaction'))).toBe(false);
  });
});
