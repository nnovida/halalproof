import { describe, expect, it } from 'vitest';
import type { InitialAPI } from '@midnightntwrk/dapp-connector-api';
import { ONEAM_RDNS, findOneAm, isDustReady } from './wallet';

function connector(patch: Partial<InitialAPI>): InitialAPI {
  return {
    rdns: ONEAM_RDNS,
    name: '1AM',
    icon: '',
    apiVersion: '4.0.1',
    connect: async () => {
      throw new Error('not used');
    },
    ...patch,
  };
}

describe('findOneAm', () => {
  it('finds 1AM by rdns, whatever key it was injected under', () => {
    const oneAm = connector({});
    const lace = connector({ rdns: 'io.lace.wallet', name: 'Lace' });
    expect(findOneAm({ 'b2c1-uuid': lace, 'some-key': oneAm })).toBe(oneAm);
  });

  it('falls back to the fixed 1am key when the rdns is missing', () => {
    const oneAm = connector({ rdns: '' });
    expect(findOneAm({ '1am': oneAm })).toBe(oneAm);
  });

  it('ignores a connector that does not speak API v4', () => {
    expect(findOneAm({ '1am': connector({ apiVersion: '3.2.0' }) })).toBeNull();
    expect(findOneAm({ '1am': connector({ apiVersion: 'garbage' }) })).toBeNull();
  });

  it('prefers the newest v4 entry when 1AM injects several', () => {
    const older = connector({ apiVersion: '4.0.1' });
    const newer = connector({ apiVersion: '4.1.0' });
    expect(findOneAm({ a: older, b: newer })).toBe(newer);
  });

  it('returns null when nothing is injected', () => {
    expect(findOneAm(undefined)).toBeNull();
    expect(findOneAm({})).toBeNull();
  });
});

describe('isDustReady', () => {
  it('is ready only with a positive balance', () => {
    expect(isDustReady({ balance: 1n, cap: 10n })).toBe(true);
    expect(isDustReady({ balance: 0n, cap: 10n })).toBe(false);
    expect(isDustReady(null)).toBe(false);
  });
});
