import { describe, expect, it } from 'vitest';
import { AttestationStatus } from '@contract/simulator';
import { bytesFromHex, daysLeft, errorText, fmtDate, middle, shortAddress, statusOf } from './format';

describe('format', () => {
  it('labels every ledger status, and treats an unknown one as not certified', () => {
    expect(statusOf(AttestationStatus.CERTIFIED)).toEqual({ label: 'Certified', tone: 'ok' });
    expect(statusOf(AttestationStatus.REVOKED)).toEqual({ label: 'Revoked', tone: 'bad' });
    expect(statusOf(undefined).label).toBe('Not certified');
    expect(statusOf(99).label).toBe('Not certified');
  });

  it('counts whole days left, rounding up and never below zero', () => {
    const now = 1_800_000_000;
    expect(daysLeft(BigInt(now + 86_400 * 90), now)).toBe(90);
    expect(daysLeft(BigInt(now + 1), now)).toBe(1);
    expect(daysLeft(BigInt(now - 86_400), now)).toBe(0);
  });

  it('formats dates in UTC with a fallback for zero', () => {
    expect(fmtDate(1_800_000_000)).toBe('15 Jan 2027');
    expect(fmtDate(0n)).toBe('not attested');
    expect(fmtDate(0, '—')).toBe('—');
  });

  it('shortens the middle of long values only', () => {
    expect(middle('abcde', 2, 2)).toBe('abcde');
    expect(middle('0123456789abcdef', 4, 3)).toBe('0123…def');
    expect(shortAddress('mn_contract_00112233445566778899')).toBe('mn_…5566778899');
  });

  it('turns contract refusals into the assert message', () => {
    expect(errorText(new Error('failed assert: Certificate has expired\n    at circuit'))).toBe(
      'Certificate has expired',
    );
    expect(errorText('Error: boom')).toBe('boom');
    expect(errorText(new Error(''))).toBe('Something went wrong.');
    expect(errorText(new Error('x'.repeat(300)), 10)).toBe(`${'x'.repeat(10)}…`);
  });

  it('parses only 32-byte hex', () => {
    const id = bytesFromHex('AB'.repeat(32));
    expect(id).toEqual(new Uint8Array(32).fill(0xab));
    expect(bytesFromHex('ab'.repeat(31))).toBeNull();
    expect(bytesFromHex('zz'.repeat(32))).toBeNull();
  });
});
